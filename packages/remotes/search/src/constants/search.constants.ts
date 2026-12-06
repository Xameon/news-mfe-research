export const API_BASE_URL = 'http://localhost:4000';

export const SEARCH_DEBOUNCE_MS = 250;
export const QUICK_TAGS = [
  'технології',
  'наука',
  'економіка',
  'архітектура',
] as const;

export function buildSearchUrl(query: string): string {
  const trimmed = query.trim();

  if (!trimmed) {
    return `${API_BASE_URL}/api/news`;
  }

  return `${API_BASE_URL}/api/news?q=${encodeURIComponent(trimmed)}`;
}
