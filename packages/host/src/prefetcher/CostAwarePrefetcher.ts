import axios from 'axios';
import {
  PREFETCH_GRAPH_ENDPOINT,
  PREFETCH_THRESHOLDS,
  REMOTE_ENTRY_URLS,
} from '../constants/host.constants';
import { getMetricsStore } from '../metrics/telemetry';
import { prefetchGraphSchema } from '../schemas/host.schemas';
import type {
  PrefetchGraph,
  PrefetchStrategy,
  RouteKey,
  UtilityCandidate,
} from '../types/host.types';
import { scheduleIdleTask } from '../utils/host.utils';

const injectedUrls = new Set<string>();

export function resetPrefetcherState(): void {
  injectedUrls.clear();
  document
    .querySelectorAll('link[rel="prefetch"][data-mfe-prefetch="true"]')
    .forEach((el) => el.remove());
}

export async function fetchPrefetchGraph(): Promise<PrefetchGraph> {
  const { data } = await axios.get<unknown>(PREFETCH_GRAPH_ENDPOINT);

  return prefetchGraphSchema.parse(data);
}

function injectPrefetchLink(route: RouteKey): void {
  const href = REMOTE_ENTRY_URLS[route];

  if (!href || injectedUrls.has(href)) {
    return;
  }

  injectedUrls.add(href);
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'script';
  link.crossOrigin = 'anonymous';
  link.dataset.mfePrefetch = 'true';
  link.dataset.mfeRoute = route;
  link.href = href;
  document.head.appendChild(link);

  const store = getMetricsStore();

  if (!store.prefetchedRoutes.includes(route)) {
    store.prefetchedRoutes.push(route);
  }
}

function selectPredictiveTargets(
  graph: PrefetchGraph,
  prevRoute: string,
  currentRoute: RouteKey,
): RouteKey[] {
  const bigramKey = `${prevRoute}->${currentRoute}`;
  const candidates =
    graph.bigrams[bigramKey] ?? graph.unigrams[currentRoute] ?? {};

  const scored: UtilityCandidate[] = [];
  for (const [key, probability] of Object.entries(candidates)) {
    if (!(key in REMOTE_ENTRY_URLS)) continue;
    const route = key as RouteKey;
    if (route === currentRoute) continue;

    const sizeBytes =
      graph.moduleSizes[route] ?? PREFETCH_THRESHOLDS.fallbackSizeBytes;
    const sizeKb = sizeBytes / 1024;
    const utilityScore = probability / Math.log10(sizeKb + 10);

    scored.push({ route, probability, sizeKb, utilityScore });
  }

  return scored
    .filter(({ probability, sizeKb }) => {
      const meetsProb = probability >= PREFETCH_THRESHOLDS.minProbability;
      const withinBudget =
        sizeKb <= PREFETCH_THRESHOLDS.maxStandardSizeKb ||
        probability >= PREFETCH_THRESHOLDS.highProbabilityBypassKb;
      return meetsProb && withinBudget;
    })
    .sort((a, b) => b.utilityScore - a.utilityScore)
    .map((item) => item.route);
}

function isConstrainedNetwork(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  return Boolean(
    nav.connection?.saveData || nav.connection?.effectiveType === '2g',
  );
}

export function runPrefetcher(
  strategy: PrefetchStrategy,
  graph: PrefetchGraph | undefined,
  prevRoute: string,
  currentRoute: RouteKey,
): void {
  if (strategy === 'none' || isConstrainedNetwork()) {
    return;
  }

  if (strategy === 'all') {
    scheduleIdleTask(
      () => {
        (Object.keys(REMOTE_ENTRY_URLS) as RouteKey[]).forEach((route) => {
          if (route !== currentRoute) injectPrefetchLink(route);
        });
      },
      PREFETCH_THRESHOLDS.idleTimeoutMs,
      PREFETCH_THRESHOLDS.fallbackDelayMs,
    );
    return;
  }

  if (!graph) return;

  const targets = selectPredictiveTargets(graph, prevRoute, currentRoute);
  scheduleIdleTask(
    () => {
      targets.forEach((route) => injectPrefetchLink(route));
    },
    PREFETCH_THRESHOLDS.idleTimeoutMs,
    PREFETCH_THRESHOLDS.fallbackDelayMs,
  );
}
