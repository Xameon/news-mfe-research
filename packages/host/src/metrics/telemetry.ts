import { onINP, onLCP, type Metric } from 'web-vitals';
import { STORAGE_KEYS, TELEMETRY_ENDPOINT } from '../constants/host.constants';
import type { BenchmarkMetrics, RouteKey } from '../types/host.types';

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

export function initWebVitals(): void {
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

export function getSessionId(): string {
  const existingSessionId = sessionStorage.getItem(STORAGE_KEYS.sessionId);

  if (existingSessionId) {
    return existingSessionId;
  }

  const createdSessionId = crypto.randomUUID();

  sessionStorage.setItem(STORAGE_KEYS.sessionId, createdSessionId);

  return createdSessionId;
}

export function sendNavigationTelemetry(
  prevRoute: string,
  currentRoute: RouteKey,
  nextRoute: RouteKey,
): void {
  const payload = JSON.stringify({
    sessionId: getSessionId(),
    prevRoute,
    currentRoute,
    nextRoute,
  });

  navigator.sendBeacon(TELEMETRY_ENDPOINT, payload);
}
