import pg from 'pg';

export const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgres://postgres:postgres@localhost:5432/mfe_research',
});

const SEED_NEWS = [
  {
    title: 'Мікрофронтенди у 2026: Vite та Module Federation',
    category: 'Architecture',
    summary: 'Розділення моноліту на незалежні модулі без втрати швидкодії.',
    content:
      'Детальний розбір налаштування @module-federation/vite, спільних залежностей та ізоляції стану.',
  },
  {
    title: 'Оптимізація Core Web Vitals для медіапорталів',
    category: 'Performance',
    summary: 'Зменшення INP та LCP за рахунок розумного префетчингу.',
    content:
      'Аналіз впливу мережевих затримок на сприйняття інтерфейсу при переходах між статтями.',
  },
  {
    title: 'Speculation Rules API у сучасних браузерах',
    category: 'Web API',
    summary: 'Нативний механізм попереднього завантаження сторінок.',
    content:
      'Порівняння класичного link rel="prefetch" та правил спекулятивного завантаження в Chromium.',
  },
  {
    title: 'Стохастичні N-грамні моделі в аналізі навігації',
    category: 'Algorithms',
    summary: 'Прогнозування наступного кроку користувача за O(1).',
    content:
      'Використання біграм для побудови матриці переходів без залучення важких нейромереж.',
  },
  {
    title: 'React 19 та асинхронний рендеринг компонентів',
    category: 'Frontend',
    summary: 'Можливості Suspense та оптимізація завантаження чанків.',
    content:
      'Практичні приклади використання React.lazy у поєднанні з мережевими стратегіями кешування.',
  },
  {
    title: 'Fastify проти Express: бенчмарк високонавантажених API',
    category: 'Backend',
    summary: 'Чому Fastify стає стандартом для мікросервісів на Node.js.',
    content:
      'Тестування пропускної здатності та серіалізації JSON-схем на реальних сценаріях телеметрії.',
  },
  {
    title: 'PostgreSQL для аналітики подій у реальному часі',
    category: 'Database',
    summary: 'Агрегація переходів користувачів простими SQL-запитами.',
    content:
      'Індексація та групування навігаційних подій для швидкої побудови графа ймовірностей.',
  },
  {
    title: 'Cost-Aware Prefetching: баланс швидкості та трафіку',
    category: 'Performance',
    summary: 'Як не витрачати мобільний інтернет користувача даремно.',
    content:
      'Математична модель оцінки доцільності завантаження модуля з урахуванням його розміру в байтах.',
  },
  {
    title: 'Beacon API: надійна відправка телеметрії при навігації',
    category: 'Web API',
    summary: 'Гарантована доставка аналітики без блокування основного потоку.',
    content:
      'Використання navigator.sendBeacon для фонового збору кліків без впливу на метрику INP.',
  },
  {
    title: 'Автоматизоване тестування продуктивності з Playwright',
    category: 'QA',
    summary: 'Емуляція Slow 4G та збір метрик через Chrome DevTools Protocol.',
    content:
      'Побудова відтворюваних експериментів для наукового порівняння стратегій кешування.',
  },
];

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS news (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      category VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS navigation_events (
      id SERIAL PRIMARY KEY,
      session_id VARCHAR(64) NOT NULL,
      prev_route VARCHAR(64) NOT NULL,
      current_route VARCHAR(64) NOT NULL,
      next_route VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_nav_bigram ON navigation_events (prev_route, current_route);
  `);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM news');

  if (rows[0].count === 0) {
    for (const item of SEED_NEWS) {
      await pool.query(
        'INSERT INTO news (title, summary, content, category) VALUES ($1, $2, $3, $4)',
        [item.title, item.summary, item.content, item.category],
      );
    }
  }
}
