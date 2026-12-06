export interface SearchResultItem {
  id: number;
  title: string;
  summary: string;
  category: string;
}

export interface SearchModuleProps {
  onNavigate?: (path: string) => void;
}
