import { WORDS_PER_MINUTE } from '../constants/article.constants';

export function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function resolveNextArticleId(currentId: string): string {
  const numeric = Number(currentId);

  if (!Number.isFinite(numeric) || numeric < 1) {
    return '2';
  }

  return String((numeric % 10) + 1);
}
