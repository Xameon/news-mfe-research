export const API_BASE_URL = 'http://localhost:4000';
export const NEWS_ENDPOINT = `${API_BASE_URL}/api/news`;
export const DEFAULT_ARTICLE_ID = '1';

export const FEED_ROUTES = {
  article: (id: string | number) => `/article/${id}`,
  search: '/search',
  profile: '/profile',
} as const;
