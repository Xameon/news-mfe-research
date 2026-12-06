import axios from 'axios';
import { getMetricsStore, type RouteKey } from '../metrics/telemetry';

export type PrefetchStrategy = 'none' | 'all' | 'predictive';

export interface PrefetchGraph {
  bigrams: Record<string, Record<string, number>>;
  unigrams: Record<string, Record<string, number>>;
  moduleSizes: Record<RouteKey, number>;
}

const REMOTE_ENTRIES: Record<RouteKey, string> = {
  feed: 'http://localhost:5001/remoteEntry.js',
  article: 'http://localhost:5002/remoteEntry.js',
  search: 'http://localhost:5003/remoteEntry.js',
  profile: 'http://localhost:5004/remoteEntry.js',
};

const injectedUrls = new Set<string>();

export function resetPrefetcherState() {
  injectedUrls.clear();
  document
    .querySelectorAll('link[rel="prefetch"][data-mfe-prefetch="true"]')
    .forEach((el) => el.remove());
}

export function resolveStrategy(
  searchParams: URLSearchParams,
): PrefetchStrategy {
  const fromUrl = searchParams.get('strategy') as PrefetchStrategy | null;

  if (fromUrl === 'none' || fromUrl === 'all' || fromUrl === 'predictive') {
    sessionStorage.setItem('mfe_prefetch_strategy', fromUrl);

    return fromUrl;
  }

  const saved = sessionStorage.getItem(
    'mfe_prefetch_strategy',
  ) as PrefetchStrategy | null;

  return saved || 'predictive';
}

export async function fetchPrefetchGraph(): Promise<PrefetchGraph> {
  const { data } = await axios.get<PrefetchGraph>(
    'http://localhost:4000/api/prefetch-graph',
  );

  return data;
}

function injectPrefetchLink(route: RouteKey) {
  const href = REMOTE_ENTRIES[route];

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

function scheduleIdle(task: () => void) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(task, { timeout: 300 });
  } else {
    setTimeout(task, 30);
  }
}

export function runPrefetcher(
  strategy: PrefetchStrategy,
  graph: PrefetchGraph | undefined,
  prevRoute: string,
  currentRoute: RouteKey,
) {
  if (strategy === 'none') return;

  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;

  if (conn?.saveData || conn?.effectiveType === '2g') {
    return;
  }

  if (strategy === 'all') {
    scheduleIdle(() => {
      (Object.keys(REMOTE_ENTRIES) as RouteKey[]).forEach((route) => {
        if (route !== currentRoute) injectPrefetchLink(route);
      });
    });
    return;
  }

  if (!graph) {
    return;
  }

  const bigramKey = `${prevRoute}->${currentRoute}`;
  const candidates =
    graph.bigrams[bigramKey] || graph.unigrams[currentRoute] || {};

  const selectedRoutes = (
    Object.entries(candidates) as Array<[RouteKey, number]>
  )
    .filter(([route]) => route !== currentRoute && route in REMOTE_ENTRIES)
    .map(([route, probability]) => {
      const sizeBytes = graph.moduleSizes[route] ?? 100_000;
      const sizeKb = sizeBytes / 1024;
      const utilityScore = probability / Math.log10(sizeKb + 10);

      return { route, probability, sizeKb, utilityScore };
    })
    .filter(({ probability, sizeKb }) => {
      const passesProbability = probability >= 0.25;
      const passesCostBudget = sizeKb <= 300 || probability >= 0.75;

      return passesProbability && passesCostBudget;
    })
    .sort((a, b) => b.utilityScore - a.utilityScore);

  scheduleIdle(() => {
    selectedRoutes.forEach(({ route }) => injectPrefetchLink(route));
  });
}
