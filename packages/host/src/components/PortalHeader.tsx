import { Activity } from 'lucide-react';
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
    <header className='mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4'>
      <nav className='flex items-center gap-2'>
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.route;
          return (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      <span className='inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200'>
        <Activity className='h-3.5 w-3.5' />
        Strategy: {strategy}
      </span>
    </header>
  );
}
