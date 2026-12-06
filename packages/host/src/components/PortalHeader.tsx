import { NAV_ITEMS } from '../constants/host.constants';
import type { PrefetchStrategy, RouteKey } from '../types/host.types';

interface PortalHeaderProps {
  activeRoute: RouteKey;
  strategy: PrefetchStrategy;
  onNavigate: (path: string) => void;
}

export function PortalHeader({
  activeRoute,
  strategy,
  onNavigate,
}: PortalHeaderProps) {
  return (
    <header className='mb-10 flex flex-col w-full gap-5 border-b border-stone-400/70 pb-5 sm:flex-row sm:items-end sm:justify-between'>
      <div className='flex flex-col w-full gap-4 sm:flex-row sm:gap-10'>
        <a
          href='/'
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className='flex items-baseline gap-2 font-serif text-3xl font-bold tracking-[-0.06em] text-stone-950'
        >
          Новини
        </a>
        <nav aria-label='Основна навігація' className='flex items-center gap-6'>
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <a
                key={item.path}
                href={item.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className={`border-b-2 pb-1.5 text-sm transition-colors ${
                  isActive
                    ? 'border-red-800 font-semibold text-stone-950'
                    : 'border-transparent text-stone-500 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>

      <span className='inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.13em] text-stone-500'>
        <span className='h-1.5 w-1.5 rounded-full bg-red-800' />
        режим · {strategy}
      </span>
    </header>
  );
}
