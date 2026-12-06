export const API_BASE_URL = 'http://localhost:4000';

export const articleEndpoint = (id: string) =>
  `${API_BASE_URL}/api/news/${encodeURIComponent(id)}`;

export const FALLBACK_ARTICLE_ID = '1';

export const WORDS_PER_MINUTE = 200;
