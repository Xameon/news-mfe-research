import {
  FALLBACK_MODULE_SIZES,
  REMOTE_ENTRY_URLS,
} from '../constants/prefetch.constants.js';
import type { RouteKey } from '../types/api.types.js';

export async function resolveModuleSizes(): Promise<Record<RouteKey, number>> {
  const sizes: Record<RouteKey, number> = { ...FALLBACK_MODULE_SIZES };

  await Promise.all(
    (Object.entries(REMOTE_ENTRY_URLS) as Array<[RouteKey, string]>).map(
      async ([route, url]) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          const contentLength = res.headers.get('content-length');

          if (res.ok && contentLength) {
            sizes[route] = Number(contentLength);
          }
        } catch (err) {
          sizes[route] = FALLBACK_MODULE_SIZES[route];
          console.warn(
            `Failed to fetch size for ${route} (${url}), using fallback:`,
            err,
          );
        }
      },
    ),
  );

  return sizes;
}
