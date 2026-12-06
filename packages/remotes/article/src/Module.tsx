import type { MouseEvent } from 'react';
import axios from 'axios';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { BookOpen, ArrowLeft, ArrowRight } from 'lucide-react';

export interface RemoteProps {
  articleId?: string;
  onNavigate?: (path: string) => void;
}

interface ArticleDetail {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
}

const queryClient = new QueryClient();

function ArticleContent({ articleId, onNavigate }: RemoteProps) {
  const id = articleId || window.location.pathname.split('/').pop() || '1';
  const nextId = (Number(id) % 10) + 1;

  const { data, isLoading } = useQuery<ArticleDetail>({
    queryKey: ['article', id],
    queryFn: async () =>
      (await axios.get(`http://localhost:4000/api/news/${id}`)).data,
  });

  const go = (e: MouseEvent, path: string) => {
    e.preventDefault();
    if (onNavigate) onNavigate(path);
    else window.location.href = path;
  };

  if (isLoading || !data) return <p>Завантаження статті...</p>;

  return (
    <article
      style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 20 }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <a
          href='/feed'
          onClick={(e) => go(e, '/feed')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <ArrowLeft size={16} /> Назад до стрічки
        </a>
        <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600 }}>
          {data.category}
        </span>
      </div>

      <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <BookOpen size={22} /> {data.title}
      </h2>
      <p style={{ fontWeight: 500, color: '#334155' }}>{data.summary}</p>
      <p style={{ lineHeight: 1.6, color: '#1e293b' }}>{data.content}</p>

      <div
        style={{
          marginTop: 24,
          paddingTop: 16,
          borderTop: '1px solid #e2e8f0',
        }}
      >
        <a
          href={`/article/${nextId}`}
          onClick={(e) => go(e, `/article/${nextId}`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: '#2563eb',
            fontWeight: 500,
          }}
        >
          Наступна стаття #{nextId} <ArrowRight size={16} />
        </a>
      </div>
    </article>
  );
}

export default function ArticleModule(props: RemoteProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ArticleContent {...props} />
    </QueryClientProvider>
  );
}
