import React, { useEffect } from 'react';
import { getMetricsStore } from '../metrics/telemetry';
import type { RouteKey } from '../types/host.types';

interface MeasuredViewProps {
  routeKey: RouteKey;
  navStartRef: React.RefObject<number>;
  fromRouteRef: React.RefObject<string>;
  children: React.ReactNode;
}

export function MeasuredView({
  routeKey,
  navStartRef,
  fromRouteRef,
  children,
}: MeasuredViewProps) {
  useEffect(() => {
    const durationMs = Number(
      (performance.now() - navStartRef.current).toFixed(2),
    );

    const store = getMetricsStore();

    store.transitions.push({
      from: fromRouteRef.current,
      to: routeKey,
      durationMs,
      wasPrefetched: store.prefetchedRoutes.includes(routeKey),
    });
  }, [routeKey, navStartRef, fromRouteRef]);

  return children;
}
