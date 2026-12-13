export type RouteKey = 'feed' | 'article' | 'search' | 'profile';
export type Strategy = 'none' | 'all' | 'predictive';

export interface WeightedOption<T extends string> {
  value: T;
  weight: number;
}

export interface VitalEntry {
  name: string;
  value: number;
  rating: string;
}

export interface TransitionEntry {
  from: string;
  to: string;
  durationMs: number;
  wasPrefetched: boolean;
}

export interface PageBenchmarkSnapshot {
  vitals: VitalEntry[];
  transitions: TransitionEntry[];
  prefetchedRoutes: string[];
}

export interface JourneyResult {
  strategy: Strategy;
  journeyIndex: number;
  avgTransitionMs: number;
  lcpMs: number | null;
  inpMs: number | null;
  totalTransferredBytes: number;
  wastedPrefetchBytes: number;
  hitRatePct: number;
  prefetchLinksCount: number;
}

export interface SummaryRow {
  strategy: Strategy;
  avgTransitionMs: number;
  avgTrafficBytes: number;
  avgWastedPrefetchBytes: number;
  avgHitRatePct: number;
  avgPrefetchLinks: number;
}
