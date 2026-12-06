export type RouteKey = 'feed' | 'article' | 'search' | 'profile';

export type PrefetchStrategy = 'none' | 'all' | 'predictive';

export interface VitalMetric {
  name: string;
  value: number;
  rating: string;
}

export interface TransitionRecord {
  from: string;
  to: RouteKey;
  durationMs: number;
  wasPrefetched: boolean;
}

export interface BenchmarkMetrics {
  vitals: VitalMetric[];
  transitions: TransitionRecord[];
  prefetchedRoutes: RouteKey[];
}

export interface PrefetchGraph {
  bigrams: Record<string, Record<string, number>>;
  unigrams: Record<string, Record<string, number>>;
  moduleSizes: Record<RouteKey, number>;
}

export interface UtilityCandidate {
  route: RouteKey;
  probability: number;
  sizeKb: number;
  utilityScore: number;
}
