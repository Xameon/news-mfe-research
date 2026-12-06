import type { RouteKey } from '../types/api.types.js';

export const SERVER_PORT = 4000;
export const SERVER_HOST = '0.0.0.0';
export const DEFAULT_START_ROUTE = 'START';

export const REMOTE_ENTRY_URLS: Record<RouteKey, string> = {
  feed: 'http://localhost:5001/remoteEntry.js',
  article: 'http://localhost:5002/remoteEntry.js',
  search: 'http://localhost:5003/remoteEntry.js',
  profile: 'http://localhost:5004/remoteEntry.js',
};

export const FALLBACK_MODULE_SIZES: Record<RouteKey, number> = {
  feed: 45_000,
  article: 140_000,
  search: 60_000,
  profile: 380_000,
};
