import {
  FALLBACK_MODULE_SIZES,
  REMOTE_ENTRY_URLS,
} from '../constants/prefetch.constants.js';
import type {
  NavigationEventRow,
  ProbabilityMap,
  RouteKey,
} from '../types/api.types.js';

export class NGramModel {
  private bigramCounts: Record<string, Record<string, number>> = {};
  private unigramCounts: Record<string, Record<string, number>> = {};

  constructor(rows: NavigationEventRow[] = []) {
    for (const row of rows) {
      this.addTransition(
        row.prev_route,
        row.current_route,
        row.next_route,
        row.hits,
      );
    }
  }

  public addTransition(
    prevRoute: string,
    currentRoute: string,
    nextRoute: string,
    hits = 1,
  ): void {
    const bigramKey = `${prevRoute}->${currentRoute}`;
    const bigramTargets = this.bigramCounts[bigramKey] ?? {};
    bigramTargets[nextRoute] = (bigramTargets[nextRoute] ?? 0) + hits;
    this.bigramCounts[bigramKey] = bigramTargets;

    const unigramTargets = this.unigramCounts[currentRoute] ?? {};
    unigramTargets[nextRoute] = (unigramTargets[nextRoute] ?? 0) + hits;
    this.unigramCounts[currentRoute] = unigramTargets;
  }

  public getProbabilityMaps(): {
    bigrams: ProbabilityMap;
    unigrams: ProbabilityMap;
  } {
    return {
      bigrams: this.normalize(this.bigramCounts),
      unigrams: this.normalize(this.unigramCounts),
    };
  }

  private normalize(
    countsByState: Record<string, Record<string, number>>,
  ): ProbabilityMap {
    const normalized: ProbabilityMap = {};

    for (const [state, targets] of Object.entries(countsByState)) {
      const total = Object.values(targets).reduce(
        (sum, count) => sum + count,
        0,
      );
      const stateProbs: Record<string, number> = {};

      for (const [target, count] of Object.entries(targets)) {
        stateProbs[target] = total > 0 ? Number((count / total).toFixed(3)) : 0;
      }

      normalized[state] = stateProbs;
    }

    return normalized;
  }
}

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
