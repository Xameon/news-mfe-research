import type { ArticleDetail } from '../types/article.types';
import { estimateReadingMinutes } from '../utils/article.utils';

interface ArticleReaderProps {
  article: ArticleDetail;
}

export function ArticleReader({ article }: ArticleReaderProps) {
  const bodyText = article.content || article.summary;
  const readTime = estimateReadingMinutes(bodyText);

  return (
    <article className='rounded-xl border border-slate-200 bg-white p-6 shadow-xs'>
      <div className='mb-3 flex items-center gap-3 text-xs text-slate-500'>
        <span className='rounded-full bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700'>
          {article.category}
        </span>
        <span>~{readTime} хв читання</span>
      </div>
      <h2 className='text-xl font-bold text-slate-900'>{article.title}</h2>
      <p className='mt-3 text-sm font-medium text-slate-700'>
        {article.summary}
      </p>
      <div className='mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-600'>
        <p>{bodyText}</p>
      </div>
    </article>
  );
}
