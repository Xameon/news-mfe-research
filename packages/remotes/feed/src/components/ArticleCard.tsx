import type { ArticleSummary } from '../types/feed.types';
import { formatArticleDate } from '../utils/feed.utils';

interface ArticleCardProps {
  article: ArticleSummary;
  onSelect: (id: number) => void;
  featured?: boolean;
  number: number;
}

export function ArticleCard({
  article,
  onSelect,
  featured = false,
  number,
}: ArticleCardProps) {
  const articleClass = featured
    ? 'relative mb-2 border-0 bg-stone-900 px-6 py-7 text-stone-50 shadow-[8px_8px_0_0_#dfd8cc] md:col-span-2 sm:px-9 sm:py-10'
    : 'min-h-56';
  const metaClass = featured ? 'text-stone-400' : 'text-stone-500';
  const titleClass = featured
    ? 'max-w-4xl text-3xl text-white sm:text-5xl'
    : 'text-2xl text-stone-950';
  const summaryClass = featured
    ? 'text-stone-300 sm:text-base'
    : 'text-stone-600';
  const linkClass = featured
    ? 'border-red-500 text-white hover:text-red-300'
    : 'border-stone-400 text-stone-800 hover:border-red-800 hover:text-red-900';

  return (
    <article
      className={`group flex flex-col border-t border-stone-300 py-5 ${articleClass}`}
    >
      <div
        className={`mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.15em] ${metaClass}`}
      >
        <span className='text-red-700'>{String(number).padStart(2, '0')}</span>
        <span>{article.category}</span>
        <span className='text-stone-400'>/</span>
        <span>{formatArticleDate(article.created_at)}</span>
      </div>
      <h2
        className={`font-serif font-semibold leading-[1.08] tracking-[-0.035em] ${titleClass}`}
      >
        {article.title}
      </h2>
      <p className={`mt-3 max-w-2xl text-sm leading-6 ${summaryClass}`}>
        {article.summary}
      </p>
      <button
        type='button'
        onClick={() => onSelect(article.id)}
        className={`mt-6 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors ${linkClass}`}
      >
        Читати статтю <span aria-hidden='true'>↗</span>
      </button>
    </article>
  );
}
