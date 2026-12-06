import { useState, type MouseEvent } from 'react';
import axios from 'axios';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { Search } from 'lucide-react';

export interface RemoteProps {
  onNavigate?: (path: string) => void;
}

interface NewsItem {
  id: number;
  title: string;
  summary: string;
}

const queryClient = new QueryClient();

function SearchContent({ onNavigate }: RemoteProps) {
  const [query, setQuery] = useState('');

  const { data = [], isFetching } = useQuery<NewsItem[]>({
    queryKey: ['news-search', query],
    queryFn: async () =>
      (
        await axios.get('http://localhost:4000/api/news', {
          params: { q: query },
        })
      ).data,
  });

  const go = (e: MouseEvent, path: string) => {
    e.preventDefault();
    if (onNavigate) onNavigate(path);
    else window.location.href = path;
  };

  return (
    <section>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Search size={22} /> Пошук по порталу (MFE: Search)
      </h2>
      <input
        type='search'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Введіть ключове слово (наприклад, Vite, Fastify, API)...'
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: 6,
          border: '1px solid #cbd5e1',
          marginBottom: 16,
        }}
      />
      {isFetching && <p>Пошук...</p>}
      <div style={{ display: 'grid', gap: 10 }}>
        {data.map((item) => (
          <div
            key={item.id}
            style={{
              padding: 12,
              border: '1px solid #e2e8f0',
              borderRadius: 6,
            }}
          >
            <a
              href={`/article/${item.id}`}
              onClick={(e) => go(e, `/article/${item.id}`)}
              style={{ fontWeight: 600 }}
            >
              {item.title}
            </a>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: '#475569' }}>
              {item.summary}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function SearchModule(props: RemoteProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <SearchContent {...props} />
    </QueryClientProvider>
  );
}
