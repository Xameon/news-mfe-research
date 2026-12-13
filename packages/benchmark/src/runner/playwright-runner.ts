import fs from 'node:fs/promises';
import path from 'node:path';
import type { Browser } from 'playwright';
import {
  BENCHMARK_JOURNEY_STEPS,
  HOST_BASE_URL,
  OUTPUT_DIR,
  PORT_TO_ROUTE,
  RAW_RESULTS_FILE,
  SLOW_4G_CONDITIONS,
  START_WAIT_MS,
  STEP_WAIT_MS,
  SUMMARY_CSV_FILE,
} from '../constants/benchmark.constants.js';
import type {
  JourneyResult,
  PageBenchmarkSnapshot,
  RouteKey,
  Strategy,
  SummaryRow,
} from '../types/benchmark.types.js';
import { generateJourney } from '../utils/journey.utils.js';
import { calculateMean, formatSummaryCsv } from '../utils/metrics.utils.js';

function buildTargetUrl(route: RouteKey, stepIndex: number): string {
  if (route === 'article') {
    return `${HOST_BASE_URL}/article/${(stepIndex % 10) + 1}`;
  }

  if (route === 'search') {
    return `${HOST_BASE_URL}/search`;
  }

  if (route === 'profile') {
    return `${HOST_BASE_URL}/profile`;
  }

  return `${HOST_BASE_URL}/feed`;
}

function resolveRouteByRequestUrl(url: string): RouteKey | undefined {
  for (const [port, route] of Object.entries(PORT_TO_ROUTE)) {
    if (url.includes(`:${port}`)) return route;
  }
  return undefined;
}

export async function runJourneySession(
  browser: Browser,
  strategy: Strategy,
  journeyIndex: number,
  onProgress: (detail: string) => void,
): Promise<JourneyResult> {
  const context = await browser.newContext();
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await cdp.send('Network.emulateNetworkConditions', SLOW_4G_CONDITIONS);

  let totalTransferredBytes = 0;
  const bytesByRoute: Partial<Record<RouteKey, number>> = {};
  const requestRouteMap = new Map<string, RouteKey>();

  cdp.on('Network.responseReceived', (event) => {
    const route = resolveRouteByRequestUrl(event.response.url);
    if (route) {
      requestRouteMap.set(event.requestId, route);
    }
  });

  cdp.on('Network.loadingFinished', (event) => {
    const bytes = event.encodedDataLength || 0;
    totalTransferredBytes += bytes;

    const route = requestRouteMap.get(event.requestId);
    if (route && bytes > 0) {
      bytesByRoute[route] = (bytesByRoute[route] ?? 0) + bytes;
    }
  });

  const journey = generateJourney(BENCHMARK_JOURNEY_STEPS);

  onProgress(`сесія #${journeyIndex + 1}: старт`);

  await page.goto(`${HOST_BASE_URL}/?strategy=${strategy}`, {
    waitUntil: 'networkidle',
  });

  await page.waitForTimeout(START_WAIT_MS);

  for (let step = 1; step < journey.length; step++) {
    const targetRoute = journey[step];
    const targetUrl = buildTargetUrl(targetRoute, step);
    onProgress(
      `сесія #${journeyIndex + 1}: крок ${step}/${journey.length - 1} -> ${targetRoute}`,
    );

    await page.evaluate((nextHref) => {
      const targetPathname = new URL(nextHref).pathname;
      const anchor = Array.from(document.querySelectorAll('a')).find(
        (el) => el.getAttribute('href') === targetPathname,
      );
      if (anchor) {
        anchor.click();
      } else {
        window.history.pushState({}, '', targetPathname);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }, targetUrl);

    await page.waitForTimeout(STEP_WAIT_MS);
  }

  const snapshot = await page.evaluate(() => {
    const win = window as unknown as {
      __BENCHMARK_METRICS__?: PageBenchmarkSnapshot;
    };
    return {
      metrics: win.__BENCHMARK_METRICS__ ?? {
        vitals: [],
        transitions: [],
        prefetchedRoutes: [],
      },
      prefetchLinksCount: document.querySelectorAll('link[rel="prefetch"]')
        .length,
    };
  });

  const { metrics, prefetchLinksCount } = snapshot;

  const navTransitions = metrics.transitions.filter((t) => t.from !== 'START');
  const avgTransitionMs = calculateMean(
    navTransitions.map((t) => t.durationMs),
  );

  const hitCount = navTransitions.filter((t) => t.wasPrefetched).length;
  const hitRatePct = navTransitions.length
    ? Number(((hitCount / navTransitions.length) * 100).toFixed(1))
    : 0;

  const visitedRoutes = new Set<string>(journey);
  const wastedPrefetchBytes = (metrics.prefetchedRoutes || [])
    .filter((r) => !visitedRoutes.has(r))
    .reduce((sum, r) => sum + (bytesByRoute[r as RouteKey] ?? 0), 0);

  const lcpValues = metrics.vitals
    .filter((v) => v.name === 'LCP')
    .map((v) => v.value);
  const inpValues = metrics.vitals
    .filter((v) => v.name === 'INP')
    .map((v) => v.value);

  await cdp.send('Network.clearBrowserCache');
  await context.close();

  return {
    strategy,
    journeyIndex,
    avgTransitionMs,
    lcpMs: lcpValues.length ? calculateMean(lcpValues) : null,
    inpMs: inpValues.length ? calculateMean(inpValues) : null,
    totalTransferredBytes,
    wastedPrefetchBytes,
    hitRatePct,
    prefetchLinksCount,
  };
}

export async function persistBenchmarkOutputs(
  rawResults: JourneyResult[],
  summaryRows: SummaryRow[],
): Promise<void> {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  await fs.writeFile(
    path.join(OUTPUT_DIR, RAW_RESULTS_FILE),
    JSON.stringify(rawResults, null, 2),
  );

  await fs.writeFile(
    path.join(OUTPUT_DIR, SUMMARY_CSV_FILE),
    formatSummaryCsv(summaryRows),
  );
}
