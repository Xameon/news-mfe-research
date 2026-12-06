export interface ArticleDetail {
  id: number;
  title: string;
  summary: string;
  content?: string;
  category: string;
  created_at?: string;
}

export interface ArticleModuleProps {
  articleId?: string;
  onNavigate?: (path: string) => void;
}
