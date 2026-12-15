# news-mfe-research

Експериментальний мікрофронтенд-портал новин та автоматизований стенд бенчмаркінгу для оцінки ефективності **cost-aware предикативного префетчингу** модулів ([`cost-aware-mfe-prefetcher`](https://www.npmjs.com/package/cost-aware-mfe-prefetcher)) на основі N-грамної моделі Маркова 2-го порядку, Vite Module Federation та Chrome DevTools Protocol (CDP).

## Архітектура монорепозиторію

Проєкт організовано через **npm workspaces** (`packages/*`, `packages/remotes/*`):

| Пакет                      | Назва в workspace | Порт   | Опис                                                                                                                              |
| :------------------------- | :---------------- | :----- | :-------------------------------------------------------------------------------------------------------------------------------- |
| `packages/host`            | `@mfe/host`       | `5000` | Host-оболонка (`host_shell`), маршрутизація, збір Web Vitals (`LCP`, `INP`), телеметрія (`sendBeacon`) та оркестрація префетчингу |
| `packages/remotes/feed`    | `@mfe/feed`       | `5001` | Віддалений модуль стрічки новин (`remote_feed`)                                                                                   |
| `packages/remotes/article` | `@mfe/article`    | `5002` | Віддалений модуль перегляду статті (`remote_article`)                                                                             |
| `packages/remotes/search`  | `@mfe/search`     | `5003` | Віддалений модуль пошуку з debounce (`remote_search`)                                                                             |
| `packages/remotes/profile` | `@mfe/profile`    | `5004` | Віддалений модуль налаштувань профілю (`remote_profile`)                                                                          |
| `packages/backend`         | `@mfe/backend`    | `4000` | Fastify API, збереження телеметрії в PostgreSQL, динамічний розрахунок розмірів бандлів та генерація графа ймовірностей           |
| `packages/benchmark`       | `@mfe/benchmark`  | —      | Генератор синтетичних сесій та headless-бенчмарк на Playwright + CDP з емуляцією Slow 4G                                          |

## Технологічний стек

- **Frontend:** React 19, TypeScript, Vite 8, `@module-federation/vite`, React Router v7, TanStack Query, Tailwind CSS v4, Zod, `web-vitals`
- **Backend & DB:** Node.js, Fastify 5, PostgreSQL 16 (`pg`), `cost-aware-mfe-prefetcher`
- **Benchmarking:** Playwright, Chrome DevTools Protocol (CDP), `tsx`

## Розгортання

### 1. Встановлення залежностей та запуск БД

```bash
npm install
docker compose up -d
```

PostgreSQL запускається в контейнері `mfe_research_db` на порту `5432` (БД `mfe_research`, користувач/пароль: `postgres`/`postgres`). Таблиці `news` та `navigation_events`, а також початкові 10 статей створюються автоматично під час старту бекенду.

### 2. Запуск Backend API

```bash
npm run dev -w @mfe/backend
```

### 3. Збірка та запуск мікрофронтендів

Для коректного вимірювання розмірів бандлів (`Content-Length` для `remoteEntry.js`) та проведення бенчмарків використовуйте production-збірку у режимі `preview`:

```bash
npm run build:remotes
npm run build:host
npm run preview:all
```

Після запуску портал доступний за адресою `http://localhost:5000`. Стратегію префетчингу можна перемикати через query-параметр:

- `http://localhost:5000/?strategy=none` — префетчинг вимкнено
- `http://localhost:5000/?strategy=all` — жадібний префетчинг усіх модулів
- `http://localhost:5000/?strategy=predictive` — cost-aware префетчинг за N-грамною моделлю (за замовчуванням)

## Бенчмаркінг продуктивності

### 1. Наповнення бази телеметрією (Seeding)

Генерує синтетичні навігаційні сесії (за замовчуванням `1500` сесій по 5 кроків) для навчання матриці переходів:

```bash
# Очистити попередні події та згенерувати 1500 сесій
npm run seed -w @mfe/benchmark -- --reset

# Або вказати власну кількість сесій
npm run seed -w @mfe/benchmark -- 3000 --reset
```

### 2. Запуск експерименту (Playwright + CDP)

Запускає 90 ізольованих браузерних сесій (по 30 прогонів для кожної стратегії: `none`, `all`, `predictive`) з очищенням кешу та мережевим тротлінгом **Slow 4G** (`latency: 150 ms`, `download: 1.6 Mbps`, `upload: 750 Kbps`):

```bash
npm run bench -w @mfe/benchmark
```

Результати зберігаються у директорії `packages/benchmark/output/`:

- `raw-results.json` — детальні метрики кожного прогону (`avgTransitionMs`, `lcpMs`, `inpMs`, `totalTransferredBytes`, `wastedPrefetchBytes`, `hitRatePct`, `prefetchLinksCount`)
- `summary.csv` — агрегована зведена таблиця за стратегіями

## API Endpoints (`http://localhost:4000`)

| Метод    | Маршрут               | Призначення                                                                             |
| :------- | :-------------------- | :-------------------------------------------------------------------------------------- |
| `GET`    | `/api/news?q=...`     | Отримання списку новин або пошук за заголовком/описом                                   |
| `GET`    | `/api/news/:id`       | Отримання повного тексту статті за ідентифікатором                                      |
| `POST`   | `/api/telemetry`      | Запис події переходу (`sessionId`, `prevRoute`, `currentRoute`, `nextRoute`)            |
| `DELETE` | `/api/telemetry`      | Очищення таблиці `navigation_events`                                                    |
| `GET`    | `/api/prefetch-graph` | Розрахунок графа переходів (`bigrams`, `unigrams`) та актуальних розмірів `moduleSizes` |

## Параметри моделі префетчингу (`@mfe/host`)

Конфігурація екземпляра `CostAwarePrefetcher` задається у `packages/host/src/constants/host.constants.ts`:

- `minProbability`: `0.25` — мінімальний поріг імовірності переходу
- `highProbabilityBypass`: `0.75` — поріг високої ймовірності для ігнорування обмеження розміру
- `maxStandardSizeKb`: `300` — максимальний розмір бандла для стандартного префетчингу
- `idleTimeoutMs`: `300` — таймаут планування через `requestIdleCallback`
