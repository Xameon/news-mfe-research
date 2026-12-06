import './index.css';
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
    <section className='space-y-6'>
      <nav
        aria-label='Дії зі статтею'
        className='flex flex-wrap items-center justify-between gap-4'
      >
        <button
          type='button'
          onClick={() => go('/feed')}
          className='pb-1 text-sm text-stone-600 transition-colors hover:text-red-900'
        >
          Назад до стрічки
        </button>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => go(`/article/${nextId}`)}
            className='border-b border-red-800 pb-1 text-sm font-medium text-red-900 transition-colors hover:text-red-700'
          >
            Наступна стаття (#{nextId})
          </button>
          <button
            type='button'
            onClick={() => go('/search')}
            className='pb-1 text-sm text-stone-600 transition-colors hover:text-red-900'
          >
            Пошук
          </button>
        </div>
      </nav>

      {loading && (
        <div
          role='status'
          className='border-y border-stone-300 py-10 text-center font-serif text-lg italic text-stone-500'
        >
          Завантаження статті...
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
      {!loading && !error && article && <ArticleReader article={article} />}
    </section>
  );
}
