import {
  DEFAULT_STRATEGY,
  STORAGE_KEYS,
  VALID_STRATEGIES,
} from '../constants/host.constants';
import type { PrefetchStrategy, RouteKey } from '../types/host.types';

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

export function isPrefetchStrategy(
  value: string | null,
): value is PrefetchStrategy {
  return (
    value !== null && (VALID_STRATEGIES as readonly string[]).includes(value)
  );
}

export function resolveStrategy(
  searchParams: URLSearchParams,
): PrefetchStrategy {
  const fromUrl = searchParams.get('strategy');

  if (isPrefetchStrategy(fromUrl)) {
    sessionStorage.setItem(STORAGE_KEYS.strategy, fromUrl);
    return fromUrl;
  }

  const saved = sessionStorage.getItem(STORAGE_KEYS.strategy);
  return isPrefetchStrategy(saved) ? saved : DEFAULT_STRATEGY;
}

export function scheduleIdleTask(
  task: () => void,
  timeoutMs: number,
  fallbackMs: number,
): void {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(task, { timeout: timeoutMs });
    return;
  }

  setTimeout(task, fallbackMs);
}
