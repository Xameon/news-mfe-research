import React, { Suspense, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import {
  getMetricsStore,
  getRouteKey,
  initWebVitals,
  sendNavigationTelemetry,
  type RouteKey,
} from './metrics/telemetry';
import {
  fetchPrefetchGraph,
  resolveStrategy,
  runPrefetcher,
} from './prefetcher/CostAwarePrefetcher';

const FeedModule = React.lazy(() => import('remote_feed/Module'));
const ArticleModule = React.lazy(() => import('remote_article/Module'));
const SearchModule = React.lazy(() => import('remote_search/Module'));
const ProfileModule = React.lazy(() => import('remote_profile/Module'));

const queryClient = new QueryClient();

function MeasuredView({
  routeKey,
  navStartRef,
  fromRouteRef,
  children,
}: {
  routeKey: RouteKey;
  navStartRef: React.RefObject<number>;
  fromRouteRef: React.RefObject<string>;
  children: React.ReactNode;
}) {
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

  return <>{children}</>;
}

function ArticleWrapper({
  onNavigate,
  navStartRef,
  fromRouteRef,
}: {
  onNavigate: (path: string) => void;
  navStartRef: React.RefObject<number>;
  fromRouteRef: React.RefObject<string>;
}) {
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

  const prevRouteRef = useRef<string>('START');
  const currentRouteRef = useRef<RouteKey>(getRouteKey(location.pathname));
  const navStartRef = useRef<number>(performance.now());

  const { data: graph } = useQuery({
    queryKey: ['prefetch-graph'],
    queryFn: fetchPrefetchGraph,
    staleTime: 60_000,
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

  return (
    <div
      style={{
        maxWidth: 860,
        margin: '0 auto',
        padding: '20px 16px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 16,
          marginBottom: 24,
          borderBottom: '2px solid #e2e8f0',
        }}
      >
        <nav style={{ display: 'flex', gap: 16 }}>
          <a
            href='/feed'
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('/feed');
            }}
          >
            Стрічка
          </a>
          <a
            href='/search'
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('/search');
            }}
          >
            Пошук
          </a>
          <a
            href='/profile'
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('/profile');
            }}
          >
            Профіль
          </a>
        </nav>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            background: '#eff6ff',
            color: '#1d4ed8',
            padding: '4px 10px',
            borderRadius: 999,
            fontWeight: 600,
          }}
        >
          <Activity size={14} /> Strategy: {strategy}
        </span>
      </header>

      <main>
        <Suspense fallback={<p>Завантаження мікрофронтенду...</p>}>
          <Routes>
            <Route
              path='/'
              element={
                <MeasuredView
                  routeKey='feed'
                  navStartRef={navStartRef}
                  fromRouteRef={prevRouteRef}
                >
                  <FeedModule onNavigate={handleNavigate} />
                </MeasuredView>
              }
            />
            <Route
              path='/feed'
              element={
                <MeasuredView
                  routeKey='feed'
                  navStartRef={navStartRef}
                  fromRouteRef={prevRouteRef}
                >
                  <FeedModule onNavigate={handleNavigate} />
                </MeasuredView>
              }
            />
            <Route
              path='/article/:id'
              element={
                <ArticleWrapper
                  onNavigate={handleNavigate}
                  navStartRef={navStartRef}
                  fromRouteRef={prevRouteRef}
                />
              }
            />
            <Route
              path='/search'
              element={
                <MeasuredView
                  routeKey='search'
                  navStartRef={navStartRef}
                  fromRouteRef={prevRouteRef}
                >
                  <SearchModule onNavigate={handleNavigate} />
                </MeasuredView>
              }
            />
            <Route
              path='/profile'
              element={
                <MeasuredView
                  routeKey='profile'
                  navStartRef={navStartRef}
                  fromRouteRef={prevRouteRef}
                >
                  <ProfileModule onNavigate={handleNavigate} />
                </MeasuredView>
              }
            />
          </Routes>
        </Suspense>
      </main>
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
