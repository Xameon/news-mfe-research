export type RouteKey = 'feed' | 'article' | 'search' | 'profile';

export interface NewsQuery {
  q?: string;
}

export interface NewsIdParams {
  id: string;
}

export interface TelemetryPayload {
  sessionId: string;
  prevRoute?: string;
  currentRoute: string;
  nextRoute: string;
}

export interface NavigationEventRow {
  prev_route: string;
  current_route: string;
  next_route: string;
  hits: number;
}

export type ProbabilityMap = Record<string, Record<string, number>>;

export interface PrefetchGraphResponse {
  bigrams: ProbabilityMap;
  unigrams: ProbabilityMap;
  moduleSizes: Record<RouteKey, number>;
}
