export interface ArticleSummary {
  id: number;
  title: string;
  summary: string;
  category: string;
  created_at?: string;
}

export interface FeedModuleProps {
  onNavigate?: (path: string) => void;
}
