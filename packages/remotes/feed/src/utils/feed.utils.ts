export function formatArticleDate(isoDate?: string): string {
  if (!isoDate) {
    return 'Сьогодні';
  }

  const parsed = new Date(isoDate);

  if (Number.isNaN(parsed.getTime())) {
    return 'Сьогодні';
  }

  return parsed.toLocaleDateString('uk-UA', { day: '2-digit', month: 'short' });
}
