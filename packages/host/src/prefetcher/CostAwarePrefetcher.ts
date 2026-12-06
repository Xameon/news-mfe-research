import axios from 'axios';
import {
  CostAwarePrefetcher,
  type PrefetchGraph,
  type PrefetchStrategy,
} from 'cost-aware-mfe-prefetcher';
import {
  PREFETCH_GRAPH_ENDPOINT,
  PREFETCH_THRESHOLDS,
  REMOTE_ENTRY_URLS,
} from '../constants/host.constants';
import { getMetricsStore } from '../metrics/telemetry';
import { prefetchGraphSchema } from '../schemas/host.schemas';
import type { RouteKey } from '../types/host.types';

const prefetcher = new CostAwarePrefetcher({
  remoteEntryUrls: REMOTE_ENTRY_URLS,
  minProbability: PREFETCH_THRESHOLDS.minProbability,
  highProbabilityBypass: PREFETCH_THRESHOLDS.highProbabilityBypassKb,
  maxStandardSizeKb: PREFETCH_THRESHOLDS.maxStandardSizeKb,
  fallbackSizeBytes: PREFETCH_THRESHOLDS.fallbackSizeBytes,
  idleTimeoutMs: PREFETCH_THRESHOLDS.idleTimeoutMs,
  fallbackDelayMs: PREFETCH_THRESHOLDS.fallbackDelayMs,
  onPrefetch: (route) => {
    const store = getMetricsStore();
    const routeKey = route as RouteKey;
    if (!store.prefetchedRoutes.includes(routeKey)) {
      store.prefetchedRoutes.push(routeKey);
    }
  },
});

export function resetPrefetcherState(): void {
  prefetcher.reset();
}

export async function fetchPrefetchGraph(): Promise<PrefetchGraph> {
  const { data } = await axios.get<unknown>(PREFETCH_GRAPH_ENDPOINT);
  return prefetchGraphSchema.parse(data);
}

export function runPrefetcher(
  strategy: PrefetchStrategy,
  graph: PrefetchGraph | undefined,
  prevRoute: string,
  currentRoute: RouteKey,
): void {
  prefetcher.prefetch(strategy, graph, prevRoute, currentRoute);
}
