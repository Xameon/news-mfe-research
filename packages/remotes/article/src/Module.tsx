import { useEffect, useState } from 'react';
import { ArticleReader } from './components/ArticleReader';
import {
  articleEndpoint,
  FALLBACK_ARTICLE_ID,
} from './constants/article.constants';
import { articleDetailSchema } from './schemas/article.schemas';
import type { ArticleDetail, ArticleModuleProps } from './types/article.types';
import { resolveNextArticleId } from './utils/article.utils';

export default function ArticleModule({
  articleId,
  onNavigate,
}: ArticleModuleProps) {
  const currentId = articleId || FALLBACK_ARTICLE_ID;
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(articleEndpoint(currentId))
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((raw) => {
        const parsed = articleDetailSchema.safeParse(raw);
        if (!parsed.success) throw new Error('Некоректні дані статті');
        if (active) {
          setArticle(parsed.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active)
          setError(
            err instanceof Error ? err.message : 'Помилка завантаження статті',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentId]);

  const go = (path: string) => {
    if (onNavigate) onNavigate(path);
    else window.location.assign(path);
  };

  const nextId = resolveNextArticleId(currentId);

  return (
    <section className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <button
          type='button'
          onClick={() => go('/feed')}
          className='rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100'
        >
          Назад до стрічки
        </button>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => go(`/article/${nextId}`)}
            className='rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700'
          >
            Наступна стаття (#{nextId})
          </button>
          <button
            type='button'
            onClick={() => go('/search')}
            className='rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100'
          >
            Пошук
          </button>
        </div>
      </div>

      {loading && (
        <div className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500'>
          Завантаження статті...
        </div>
      )}
      {error && (
        <div className='rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700'>
          {error}
        </div>
      )}
      {!loading && !error && article && <ArticleReader article={article} />}
    </section>
  );
}
