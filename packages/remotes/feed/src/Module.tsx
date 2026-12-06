import type { MouseEvent } from 'react';
import axios from 'axios';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { Newspaper, ArrowRight } from 'lucide-react';

export interface RemoteProps {
  onNavigate?: (path: string) => void;
}

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  category: string;
}

const queryClient = new QueryClient();

function FeedContent({ onNavigate }: RemoteProps) {
  const { data = [], isLoading } = useQuery<NewsItem[]>({
    queryKey: ['news-feed'],
    queryFn: async () =>
      (await axios.get('http://localhost:4000/api/news')).data,
  });

  const go = (e: MouseEvent, path: string) => {
    e.preventDefault();
    if (onNavigate) onNavigate(path);
    else window.location.href = path;
  };

  if (isLoading) return <p>Завантаження стрічки новин...</p>;

  return (
    <section>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Newspaper size={22} /> Стрічка новин (MFE: Feed)
      </h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {data.map((item) => (
          <article
            key={item.id}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              padding: 16,
            }}
          >
            <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600 }}>
              {item.category}
            </span>
            <h3 style={{ margin: '6px 0' }}>{item.title}</h3>
            <p style={{ color: '#475569', margin: '0 0 12px' }}>
              {item.summary}
            </p>
            <a
              href={`/article/${item.id}`}
              onClick={(e) => go(e, `/article/${item.id}`)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: '#2563eb',
                textDecoration: 'none',
              }}
            >
              Читати статтю <ArrowRight size={16} />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function FeedModule(props: RemoteProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <FeedContent {...props} />
    </QueryClientProvider>
  );
}
