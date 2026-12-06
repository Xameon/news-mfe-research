import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { generateJourney, RouteKey } from './seed-sessions.js';

type Strategy = 'none' | 'all' | 'predictive';

interface JourneyResult {
  strategy: Strategy;
  journeyIndex: number;
  avgTransitionMs: number;
  lcpMs: number | null;
  inpMs: number | null;
  totalTransferredBytes: number;
  wastedPrefetchBytes: number;
  hitRatePct: number;
  prefetchLinksCount: number;
}

const STRATEGIES: Strategy[] = ['none', 'all', 'predictive'];
const JOURNEYS_PER_STRATEGY = 30;
const BASE_URL = 'http://localhost:5000';

function renderProgress(
  current: number,
  total: number,
  strategy: Strategy,
  stepInfo: string,
) {
  const cols = process.stdout.columns || 90;
  const barWidth = 20;
  const ratio = Math.min(1, current / total);
  const filled = Math.round(ratio * barWidth);
  const bar = '█'.repeat(filled) + '░'.repeat(barWidth - filled);
  const pct = `${Math.round(ratio * 100)}%`.padStart(4, ' ');
  const prefix = `[${bar}] ${pct} (${current}/${total}) | ${strategy} | `;
  const maxInfoLen = Math.max(10, cols - prefix.length - 1);
  const trimmedInfo = stepInfo.slice(0, maxInfoLen);

  process.stdout.write(`\r\x1b[2K${prefix}${trimmedInfo}`);
}

function routeToUrl(route: string, idx: number): string {
  if (route === 'article') {
    return `${BASE_URL}/article/${(idx % 10) + 1}`;
  }

  if (route === 'search') {
    return `${BASE_URL}/search`;
  }

  if (route === 'profile') {
    return `${BASE_URL}/profile`;
  }

  return `${BASE_URL}/feed`;
}

function getRemotePortByUrl(url: string): string | null {
  if (url.includes(':5001')) {
    return '5001';
  }

  if (url.includes(':5002')) {
    return '5002';
  }

  if (url.includes(':5003')) {
    return '5003';
  }

  if (url.includes(':5004')) {
    return '5004';
  }

  return null;
}

const PORT_TO_ROUTE: Record<string, string> = {
  '5001': 'feed',
  '5002': 'article',
  '5003': 'search',
  '5004': 'profile',
};

function mean(values: number[]): number {
  if (!values.length) {
    return 0;
  }

  return Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2));
}

async function runSingleJourney(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  strategy: Strategy,
  idx: number,
  onStep: (info: string) => void,
): Promise<JourneyResult> {
  const context = await browser.newContext();
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });

  let totalTransferredBytes = 0;
  const bytesByRoute: Record<string, number> = {};

  cdp.on('Network.loadingFinished', (event) => {
    totalTransferredBytes += event.encodedDataLength || 0;
  });

  cdp.on('Network.responseReceived', (event) => {
    const port = getRemotePortByUrl(event.response.url);
    const len = Number(
      event.response.headers['content-length'] ||
        event.response.headers['Content-Length'] ||
        0,
    );
    if (port && len > 0) {
      const route = PORT_TO_ROUTE[port];
      bytesByRoute[route] = (bytesByRoute[route] || 0) + len;
    }
  });

  const journey = generateJourney(4);
  onStep(`сесія #${idx + 1}: старт`);
  await page.goto(`${BASE_URL}/?strategy=${strategy}`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(800);

  for (let step = 1; step < journey.length; step++) {
    const targetRoute = journey[step];
    const targetUrl = routeToUrl(targetRoute, step);
    onStep(
      `сесія #${idx + 1}: крок ${step}/${journey.length - 1} -> ${targetRoute}`,
    );

    await page.evaluate((nextHref) => {
      const link = Array.from(document.querySelectorAll('a')).find(
        (a) => a.getAttribute('href') === new URL(nextHref).pathname,
      );
      if (link) {
        link.click();
      } else {
        window.history.pushState({}, '', new URL(nextHref).pathname);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }, targetUrl);

    await page.waitForTimeout(900);
  }

  const collected = await page.evaluate(() => {
    const win = window as unknown as {
      __BENCHMARK_METRICS__?: {
        vitals: Array<{ name: string; value: number; rating: string }>;
        transitions: Array<{
          from: string;
          to: string;
          durationMs: number;
          wasPrefetched: boolean;
        }>;
        prefetchedRoutes: string[];
      };
    };
    const prefetchLinksCount = document.querySelectorAll(
      'link[rel="prefetch"]',
    ).length;
    return {
      metrics: win.__BENCHMARK_METRICS__ || {
        vitals: [],
        transitions: [],
        prefetchedRoutes: [],
      },
      prefetchLinksCount,
    };
  });

  const { metrics, prefetchLinksCount } = collected;
  const navTransitions = metrics.transitions.filter((t) => t.from !== 'START');
  const avgTransitionMs = mean(navTransitions.map((t) => t.durationMs));
  const hitCount = navTransitions.filter((t) => t.wasPrefetched).length;
  const hitRatePct = navTransitions.length
    ? Number(((hitCount / navTransitions.length) * 100).toFixed(1))
    : 0;

  const visitedSet = new Set(journey);
  const wastedPrefetchBytes = (metrics.prefetchedRoutes || [])
    .filter((r) => !visitedSet.has(r as RouteKey))
    .reduce((sum, r) => sum + (bytesByRoute[r] || 0), 0);

  const lcpList = metrics.vitals
    .filter((v) => v.name === 'LCP')
    .map((v) => v.value);
  const inpList = metrics.vitals
    .filter((v) => v.name === 'INP')
    .map((v) => v.value);

  await cdp.send('Network.clearBrowserCache');
  await context.close();

  return {
    strategy,
    journeyIndex: idx,
    avgTransitionMs,
    lcpMs: lcpList.length ? mean(lcpList) : null,
    inpMs: inpList.length ? mean(inpList) : null,
    totalTransferredBytes,
    wastedPrefetchBytes,
    hitRatePct,
    prefetchLinksCount,
  };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const allResults: JourneyResult[] = [];
  const totalRuns = STRATEGIES.length * JOURNEYS_PER_STRATEGY;
  let completed = 0;

  try {
    for (const strategy of STRATEGIES) {
      for (let i = 0; i < JOURNEYS_PER_STRATEGY; i++) {
        const res = await runSingleJourney(browser, strategy, i, (info) => {
          renderProgress(completed, totalRuns, strategy, info);
        });
        allResults.push(res);
        completed++;
        renderProgress(completed, totalRuns, strategy, `готово #${i + 1}`);
      }
    }
  } finally {
    await browser.close();
  }

  console.log('\n');

  const outDir = path.resolve(import.meta.dirname, '../output');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(
    path.join(outDir, 'raw-results.json'),
    JSON.stringify(allResults, null, 2),
  );

  const summaryRows = STRATEGIES.map((strategy) => {
    const rows = allResults.filter((r) => r.strategy === strategy);
    return {
      strategy,
      avgTransitionMs: mean(rows.map((r) => r.avgTransitionMs)),
      avgTrafficKB: Number(
        (mean(rows.map((r) => r.totalTransferredBytes)) / 1024).toFixed(1),
      ),
      avgWastedPrefetchKB: Number(
        (mean(rows.map((r) => r.wastedPrefetchBytes)) / 1024).toFixed(1),
      ),
      avgHitRatePct: mean(rows.map((r) => r.hitRatePct)),
      avgPrefetchLinks: mean(rows.map((r) => r.prefetchLinksCount)),
    };
  });

  const csvHeader =
    'strategy,avgTransitionMs,avgTrafficKB,avgWastedPrefetchKB,avgHitRatePct,avgPrefetchLinks\n';
  const csvBody = summaryRows
    .map(
      (r) =>
        `${r.strategy},${r.avgTransitionMs},${r.avgTrafficKB},${r.avgWastedPrefetchKB},${r.avgHitRatePct},${r.avgPrefetchLinks}`,
    )
    .join('\n');

  await fs.writeFile(
    path.join(outDir, 'summary.csv'),
    csvHeader + csvBody + '\n',
  );
  console.table(summaryRows);
}

main().catch((err) => {
  console.error('\n', err);
  process.exit(1);
});
