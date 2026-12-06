import React, { Suspense, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { MeasuredView } from './components/MeasuredView';
import { PortalHeader } from './components/PortalHeader';
import {
  DEFAULT_START_ROUTE,
  PREFETCH_THRESHOLDS,
} from './constants/host.constants';
import { initWebVitals, sendNavigationTelemetry } from './metrics/telemetry';
import {
  fetchPrefetchGraph,
  runPrefetcher,
} from './prefetcher/CostAwarePrefetcher';
import type { RouteKey } from './types/host.types';
import { getRouteKey, resolveStrategy } from './utils/host.utils';

const FeedModule = React.lazy(() => import('remote_feed/Module'));
const ArticleModule = React.lazy(() => import('remote_article/Module'));
const SearchModule = React.lazy(() => import('remote_search/Module'));
const ProfileModule = React.lazy(() => import('remote_profile/Module'));

const queryClient = new QueryClient();

interface RouteNavigationContext {
  onNavigate: (path: string) => void;
  navStartRef: React.MutableRefObject<number>;
  fromRouteRef: React.MutableRefObject<string>;
}

function ArticleRouteView({
  onNavigate,
  navStartRef,
  fromRouteRef,
}: RouteNavigationContext) {
  const { id } = useParams();
  return (
    <MeasuredView
      routeKey='article'
      navStartRef={navStartRef}
      fromRouteRef={fromRouteRef}
    >
      <ArticleModule articleId={id} onNavigate={onNavigate} />
    </MeasuredView>
  );
}

function PortalShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const strategy = resolveStrategy(searchParams);

  const prevRouteRef = useRef<string>(DEFAULT_START_ROUTE);
  const currentRouteRef = useRef<RouteKey>(getRouteKey(location.pathname));
  const navStartRef = useRef<number>(performance.now());

  const { data: graph } = useQuery({
    queryKey: ['prefetch-graph'],
    queryFn: fetchPrefetchGraph,
    staleTime: PREFETCH_THRESHOLDS.graphStaleTimeMs,
  });

  useEffect(() => {
    initWebVitals();
  }, []);

  useEffect(() => {
    const activeRoute = getRouteKey(location.pathname);
    runPrefetcher(strategy, graph, prevRouteRef.current, activeRoute);
  }, [location.pathname, strategy, graph]);

  const handleNavigate = (path: string) => {
    const currentRoute = currentRouteRef.current;
    const nextRoute = getRouteKey(path);

    sendNavigationTelemetry(prevRouteRef.current, currentRoute, nextRoute);

    prevRouteRef.current = currentRoute;
    currentRouteRef.current = nextRoute;
    navStartRef.current = performance.now();

    navigate(path);
  };

  const activeRoute = getRouteKey(location.pathname);
  const navCtx: RouteNavigationContext = {
    onNavigate: handleNavigate,
    navStartRef,
    fromRouteRef: prevRouteRef,
  };

  const renderRemote = (routeKey: RouteKey, element: React.ReactNode) => (
    <MeasuredView
      routeKey={routeKey}
      navStartRef={navStartRef}
      fromRouteRef={prevRouteRef}
    >
      {element}
    </MeasuredView>
  );

  return (
    <div className='min-h-screen text-slate-900'>
      <div className='mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-9'>
        <PortalHeader
          activeRoute={activeRoute}
          strategy={strategy}
          onNavigate={handleNavigate}
        />

        <main>
          <Suspense
            fallback={
              <div className='border-y border-stone-300 py-12 text-center font-serif text-lg italic text-stone-500'>
                Завантаження мікрофронтенду...
              </div>
            }
          >
            <Routes>
              <Route
                path='/'
                element={renderRemote(
                  'feed',
                  <FeedModule onNavigate={handleNavigate} />,
                )}
              />
              <Route
                path='/feed'
                element={renderRemote(
                  'feed',
                  <FeedModule onNavigate={handleNavigate} />,
                )}
              />
              <Route
                path='/article/:id'
                element={<ArticleRouteView {...navCtx} />}
              />
              <Route
                path='/search'
                element={renderRemote(
                  'search',
                  <SearchModule onNavigate={handleNavigate} />,
                )}
              />
              <Route
                path='/profile'
                element={renderRemote(
                  'profile',
                  <ProfileModule onNavigate={handleNavigate} />,
                )}
              />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <PortalShell />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
