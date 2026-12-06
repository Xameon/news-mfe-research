import './index.css';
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
    <section
      aria-labelledby='search-title'
      className='mx-auto max-w-4xl space-y-8'
    >
      <header className='flex flex-wrap items-end justify-between gap-5 border-b border-stone-300 pb-6'>
        <div>
          <p className='mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-red-800'>
            Архів
          </p>
          <h1
            id='search-title'
            className='font-serif text-4xl font-semibold tracking-[-0.045em] text-stone-950'
          >
            Пошук матеріалів
          </h1>
        </div>
        <button
          type='button'
          onClick={() => go('/feed')}
          className='pb-1 text-sm text-stone-600 transition-colors hover:text-red-900'
        >
          До стрічки
        </button>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        onClear={() => setQuery('')}
      />

      {loading && (
        <p
          role='status'
          className='border-t border-stone-300 py-4 font-serif text-base italic text-stone-500'
        >
          Шукаємо...
        </p>
      )}

      {!loading && results.length === 0 && (
        <div className='border-y border-stone-300 py-10 text-center font-serif text-lg italic text-stone-500'>
          За вашим запитом нічого не знайдено.
        </div>
      )}

      <ul className='divide-y divide-stone-300 border-y border-stone-300'>
        {results.map((item) => (
          <li
            key={item.id}
            className='flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center'
          >
            <div>
              <span className='font-mono text-[10px] uppercase tracking-[0.14em] text-red-800'>
                {item.category}
              </span>
              <h2 className='mt-1 font-serif text-xl font-semibold tracking-tight text-stone-950'>
                {item.title}
              </h2>
              <p className='mt-1 max-w-2xl text-sm leading-6 text-stone-600'>
                {item.summary}
              </p>
            </div>
            <button
              type='button'
              onClick={() => go(`/article/${item.id}`)}
              className='shrink-0 self-start border-b border-stone-400 pb-1 text-sm font-medium text-stone-700 transition-colors hover:border-red-800 hover:text-red-900 sm:self-auto'
            >
              Відкрити
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
