import type { MouseEvent } from 'react';
import { User } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export interface RemoteProps {
  onNavigate?: (path: string) => void;
}

const READING_STATS = [
  { category: 'Architecture', read: 14 },
  { category: 'Performance', read: 22 },
  { category: 'Web API', read: 9 },
  { category: 'Algorithms', read: 17 },
  { category: 'Backend', read: 11 },
];

export default function ProfileModule({ onNavigate }: RemoteProps) {
  const go = (e: MouseEvent, path: string) => {
    e.preventDefault();
    if (onNavigate) onNavigate(path);
    else window.location.href = path;
  };

  return (
    <section
      style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 20 }}
    >
      <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <User size={22} /> Профіль та статистика читання (MFE: Profile — Heavy
        Chunk)
      </h2>
      <p style={{ color: '#475569' }}>
        Модуль містить бібліотеку візуалізації <code>recharts</code> і має
        підвищену мережеву вагу для перевірки порогу Cost-Aware Prefetch.
      </p>

      <div style={{ margin: '20px 0' }}>
        <BarChart width={520} height={220} data={READING_STATS}>
          <XAxis dataKey='category' />
          <YAxis />
          <Tooltip />
          <Bar dataKey='read' fill='#2563eb' radius={[4, 4, 0, 0]} />
        </BarChart>
      </div>

      <a
        href='/feed'
        onClick={(e) => go(e, '/feed')}
        style={{ color: '#2563eb' }}
      >
        Повернутися до стрічки новин
      </a>
    </section>
  );
}
