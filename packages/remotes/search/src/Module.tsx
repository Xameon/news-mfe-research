import { useEffect, useState } from 'react';
import { SearchBar } from './components/SearchBar';
import {
  buildSearchUrl,
  SEARCH_DEBOUNCE_MS,
} from './constants/search.constants';
import { searchResultsSchema } from './schemas/search.schemas';
import type { SearchModuleProps, SearchResultItem } from './types/search.types';
import { normalizeSearchTerm } from './utils/search.utils';

export default function SearchModule({ onNavigate }: SearchModuleProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const normalized = normalizeSearchTerm(query);
    let active = true;
    setLoading(true);

    const timer = setTimeout(() => {
      fetch(buildSearchUrl(normalized))
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((raw) => {
          const parsed = searchResultsSchema.safeParse(raw);
          if (active && parsed.success) setResults(parsed.data);
        })
        .catch(() => {
          if (active) setResults([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const go = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.assign(path);
  };

  return (
    <section className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-bold text-slate-900'>Пошук матеріалів</h2>
        <button
          type='button'
          onClick={() => go('/feed')}
          className='rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100'
        >
          До стрічки
        </button>
      </div>

      <SearchBar
        value={query}
        onChange={setQuery}
        onClear={() => setQuery('')}
      />

      {loading && <p className='text-sm text-slate-500'>Пошук...</p>}

      {!loading && results.length === 0 && (
        <div className='rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500'>
          За вашим запитом нічого не знайдено.
        </div>
      )}

      <div className='space-y-2.5'>
        {results.map((item) => (
          <div
            key={item.id}
            className='flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs'
          >
            <div>
              <span className='text-xs font-medium text-blue-600'>
                {item.category}
              </span>
              <h3 className='text-sm font-semibold text-slate-900'>
                {item.title}
              </h3>
              <p className='mt-0.5 text-xs text-slate-600'>{item.summary}</p>
            </div>
            <button
              type='button'
              onClick={() => go(`/article/${item.id}`)}
              className='shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600'
            >
              Відкрити
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
