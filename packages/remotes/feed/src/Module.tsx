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
    <section className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4'>
        <div>
          <h2 className='text-lg font-bold text-slate-900'>Стрічка новин</h2>
          <p className='text-xs text-slate-500'>
            Мікрофронтенд Feed · прогнозування наступного переходу
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => go(FEED_ROUTES.article(DEFAULT_ARTICLE_ID))}
            className='rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700'
          >
            Перша стаття
          </button>
          <button
            type='button'
            onClick={() => go(FEED_ROUTES.search)}
            className='rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100'
          >
            Пошук
          </button>
        </div>
      </div>

      {loading && (
        <div className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500'>
          Завантаження стрічки...
        </div>
      )}
      {error && (
        <div className='rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700'>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className='grid gap-3 sm:grid-cols-2'>
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onSelect={(id) => go(FEED_ROUTES.article(id))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
