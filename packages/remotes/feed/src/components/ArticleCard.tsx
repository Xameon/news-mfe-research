import type { ArticleSummary } from '../types/feed.types';
import { formatArticleDate } from '../utils/feed.utils';

interface ArticleCardProps {
  article: ArticleSummary;
  onSelect: (id: number) => void;
}

export function ArticleCard({ article, onSelect }: ArticleCardProps) {
  return (
    <article className='rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:shadow-sm'>
      <div className='mb-2 flex items-center justify-between gap-2 text-xs text-slate-500'>
        <span className='rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700'>
          {article.category}
        </span>
        <span>{formatArticleDate(article.created_at)}</span>
      </div>
      <h3 className='text-base font-semibold text-slate-900'>
        {article.title}
      </h3>
      <p className='mt-1.5 line-clamp-2 text-sm text-slate-600'>
        {article.summary}
      </p>
      <button
        type='button'
        onClick={() => onSelect(article.id)}
        className='mt-3 inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-600'
      >
        Читати статтю
      </button>
    </article>
  );
}
