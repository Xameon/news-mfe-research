import Fastify from 'fastify';
import cors from '@fastify/cors';

import { initDb, pool } from './db.js';

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.addContentTypeParser(
  'text/plain',
  { parseAs: 'string' },
  (_, body, done) => {
    try {
      done(null, JSON.parse(body as string));
    } catch (err) {
      done(err as Error, undefined);
    }
  },
);

app.get<{ Querystring: { q?: string } }>('/api/news', async (req) => {
  const q = req.query.q?.trim();

  if (q) {
    const { rows } = await pool.query(
      'SELECT id, title, summary, category, created_at FROM news WHERE title ILIKE $1 OR summary ILIKE $1 ORDER BY id ASC',
      [`%${q}%`],
    );

    return rows;
  }

  const { rows } = await pool.query(
    'SELECT id, title, summary, category, created_at FROM news ORDER BY id ASC',
  );

  return rows;
});

app.get<{ Params: { id: string } }>('/api/news/:id', async (req, reply) => {
  const { rows } = await pool.query('SELECT * FROM news WHERE id = $1', [
    Number(req.params.id),
  ]);

  if (!rows[0]) return reply.code(404).send({ message: 'Not found' });

  return rows[0];
});

app.post<{
  Body: {
    sessionId: string;
    prevRoute: string;
    currentRoute: string;
    nextRoute: string;
  };
}>('/api/telemetry', async (req, reply) => {
  const { sessionId, prevRoute, currentRoute, nextRoute } = req.body || {};

  if (!sessionId || !currentRoute || !nextRoute) {
    return reply.code(400).send({ error: 'Invalid payload' });
  }

  await pool.query(
    'INSERT INTO navigation_events (session_id, prev_route, current_route, next_route) VALUES ($1, $2, $3, $4)',
    [sessionId, prevRoute || 'START', currentRoute, nextRoute],
  );

  return { ok: true };
});

app.get('/api/prefetch-graph', async () => {
  const { rows } = await pool.query(`
    SELECT prev_route, current_route, next_route, COUNT(*)::int AS hits
    FROM navigation_events
    GROUP BY prev_route, current_route, next_route
  `);

  const bigramCounts: Record<string, Record<string, number>> = {};
  const unigramCounts: Record<string, Record<string, number>> = {};

  for (const r of rows) {
    const biKey = `${r.prev_route}->${r.current_route}`;

    bigramCounts[biKey] ??= {};
    bigramCounts[biKey][r.next_route] =
      (bigramCounts[biKey][r.next_route] || 0) + r.hits;

    unigramCounts[r.current_route] ??= {};
    unigramCounts[r.current_route][r.next_route] =
      (unigramCounts[r.current_route][r.next_route] || 0) + r.hits;
  }

  const normalize = (map: Record<string, Record<string, number>>) => {
    const result: Record<string, Record<string, number>> = {};

    for (const [state, targets] of Object.entries(map)) {
      const total = Object.values(targets).reduce((a, b) => a + b, 0);

      result[state] = {};

      for (const [target, count] of Object.entries(targets)) {
        result[state][target] = Number((count / total).toFixed(3));
      }
    }

    return result;
  };

  const remotes: Record<string, string> = {
    feed: 'http://localhost:5001/remoteEntry.js',
    article: 'http://localhost:5002/remoteEntry.js',
    search: 'http://localhost:5003/remoteEntry.js',
    profile: 'http://localhost:5004/remoteEntry.js',
  };

  const moduleSizes: Record<string, number> = {
    feed: 45000,
    article: 140000,
    search: 60000,
    profile: 380000,
  };

  await Promise.all(
    Object.entries(remotes).map(async ([key, url]) => {
      try {
        const res = await fetch(url, { method: 'HEAD' });
        const len = res.headers.get('content-length');

        if (res.ok && len) {
          moduleSizes[key] = Number(len);
        }
      } catch {
        // Fallback
      }
    }),
  );

  return {
    bigrams: normalize(bigramCounts),
    unigrams: normalize(unigramCounts),
    moduleSizes,
  };
});

await initDb();
await app.listen({ port: 4000, host: '0.0.0.0' });
