import { onLCP, onINP, type Metric } from 'web-vitals';

export type RouteKey = 'feed' | 'article' | 'search' | 'profile';

export interface TransitionRecord {
  from: string;
  to: RouteKey;
  durationMs: number;
  wasPrefetched: boolean;
}

export interface BenchmarkMetrics {
  vitals: Array<{ name: string; value: number; rating: string }>;
  transitions: TransitionRecord[];
  prefetchedRoutes: RouteKey[];
}

declare global {
  interface Window {
    __BENCHMARK_METRICS__?: BenchmarkMetrics;
  }
}

export function getMetricsStore(): BenchmarkMetrics {
  if (!window.__BENCHMARK_METRICS__) {
    window.__BENCHMARK_METRICS__ = {
      vitals: [],
      transitions: [],
      prefetchedRoutes: [],
    };
  }

  return window.__BENCHMARK_METRICS__;
}

export function initWebVitals() {
  const store = getMetricsStore();

  const record = (metric: Metric) => {
    store.vitals.push({
      name: metric.name,
      value: Number(metric.value.toFixed(2)),
      rating: metric.rating,
    });
  };

  onLCP(record);
  onINP(record);
}

export function getRouteKey(pathname: string): RouteKey {
  if (pathname.startsWith('/article')) {
    return 'article';
  }

  if (pathname.startsWith('/search')) {
    return 'search';
  }

  if (pathname.startsWith('/profile')) {
    return 'profile';
  }

  return 'feed';
}

export function getSessionId(): string {
  let id = sessionStorage.getItem('mfe_session_id');

  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('mfe_session_id', id);
  }

  return id;
}

export function sendNavigationTelemetry(
  prevRoute: string,
  currentRoute: RouteKey,
  nextRoute: RouteKey,
) {
  const payload = JSON.stringify({
    sessionId: getSessionId(),
    prevRoute,
    currentRoute,
    nextRoute,
  });

  navigator.sendBeacon('http://localhost:4000/api/telemetry', payload);
}
