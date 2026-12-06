import type { PrefetchStrategy, RouteKey } from '../types/host.types';

export const API_BASE_URL = 'http://localhost:4000';
export const TELEMETRY_ENDPOINT = `${API_BASE_URL}/api/telemetry`;
export const PREFETCH_GRAPH_ENDPOINT = `${API_BASE_URL}/api/prefetch-graph`;

export const DEFAULT_START_ROUTE = 'START';
export const DEFAULT_STRATEGY: PrefetchStrategy = 'predictive';
export const VALID_STRATEGIES: readonly PrefetchStrategy[] = [
  'none',
  'all',
  'predictive',
];

export const STORAGE_KEYS = {
  sessionId: 'mfe_session_id',
  strategy: 'mfe_prefetch_strategy',
} as const;

export const REMOTE_ENTRY_URLS: Record<RouteKey, string> = {
  feed: 'http://localhost:5001/remoteEntry.js',
  article: 'http://localhost:5002/remoteEntry.js',
  search: 'http://localhost:5003/remoteEntry.js',
  profile: 'http://localhost:5004/remoteEntry.js',
};

export const PREFETCH_THRESHOLDS = {
  minProbability: 0.25,
  highProbabilityBypassKb: 0.75,
  maxStandardSizeKb: 300,
  fallbackSizeBytes: 100_000,
  idleTimeoutMs: 300,
  fallbackDelayMs: 30,
  graphStaleTimeMs: 60_000,
} as const;

export const NAV_ITEMS: ReadonlyArray<{
  label: string;
  path: string;
  route: RouteKey;
}> = [
  { label: 'Стрічка', path: '/feed', route: 'feed' },
  { label: 'Пошук', path: '/search', route: 'search' },
  { label: 'Профіль', path: '/profile', route: 'profile' },
];
