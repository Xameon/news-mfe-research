import './index.css';
import { useEffect, useState } from 'react';
import { ArticleCard } from './components/ArticleCard';
import {
  DEFAULT_ARTICLE_ID,
  FEED_ROUTES,
  NEWS_ENDPOINT,
} from './constants/feed.constants';
import { feedResponseSchema } from './schemas/feed.schemas';
import type { ArticleSummary, FeedModuleProps } from './types/feed.types';

export default function FeedModule({ onNavigate }: FeedModuleProps) {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(NEWS_ENDPOINT)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((raw) => {
        const parsed = feedResponseSchema.safeParse(raw);
        if (!parsed.success) throw new Error('Некоректний формат списку новин');
        if (active) {
          setArticles(parsed.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active)
          setError(err instanceof Error ? err.message : 'Помилка завантаження');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const go = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.assign(path);
  };

  return (
    <section aria-labelledby='feed-title' className='space-y-8'>
      <header className='flex flex-wrap items-end justify-between gap-5 border-b border-stone-300 pb-6'>
        <div>
          <p className='mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-red-800'>
            Технології · ідеї · люди
          </p>
          <h1
            id='feed-title'
            className='font-serif text-4xl font-semibold leading-none tracking-[-0.045em] text-stone-950 sm:text-5xl'
          >
            Стрічка новин
          </h1>
          <p className='mt-3 max-w-xl text-sm leading-6 text-stone-500'>
            Добірка матеріалів про те, що змінює цифровий світ.
          </p>
        </div>
        <div className='flex items-center gap-4 pb-1'>
          <button
            type='button'
            onClick={() => go(FEED_ROUTES.article(DEFAULT_ARTICLE_ID))}
            className='border-b border-red-800 pb-1 text-sm font-semibold text-red-900 transition-colors hover:text-red-700'
          >
            Перша стаття
          </button>
          <button
            type='button'
            onClick={() => go(FEED_ROUTES.search)}
            className='pb-1 text-sm text-stone-600 transition-colors hover:text-stone-950'
          >
            Пошук
          </button>
        </div>
      </header>

      {loading && (
        <div className='border-y border-stone-300 py-10 text-center font-serif text-lg italic text-stone-500'>
          Завантаження стрічки...
        </div>
      )}
      {error && (
        <div
          role='alert'
          className='border-l-2 border-red-800 bg-red-50 px-5 py-4 text-sm text-red-900'
        >
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className='grid grid-cols-1 gap-x-10 md:grid-cols-2'>
          {articles.map((article, index) => (
            <ArticleCard
              key={article.id}
              article={article}
              onSelect={(id) => go(FEED_ROUTES.article(id))}
              featured={index === 0}
              number={index + 1}
            />
          ))}
        </div>
      )}
    </section>
  );
}
