import type { ArticleDetail } from '../types/article.types';
import { estimateReadingMinutes } from '../utils/article.utils';

interface ArticleReaderProps {
  article: ArticleDetail;
}

export function ArticleReader({ article }: ArticleReaderProps) {
  const bodyText = article.content || article.summary;
  const readTime = estimateReadingMinutes(bodyText);

  return (
    <article className='mx-auto max-w-3xl border-t-2 border-stone-900 pt-6 sm:pt-9'>
      <div className='mb-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-500'>
        <span className='text-red-800'>{article.category}</span>
        <span>~{readTime} хв читання</span>
      </div>
      <h1 className='font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-stone-950 sm:text-5xl'>
        {article.title}
      </h1>
      <p className='mt-6 font-serif text-xl leading-8 text-stone-700'>
        {article.summary}
      </p>
      <div className='mt-8 border-t border-stone-300 pt-7 font-serif text-lg leading-8 text-stone-700'>
        <p>{bodyText}</p>
      </div>
    </article>
  );
}
