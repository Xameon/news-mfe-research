import type { FastifyInstance } from 'fastify';
import { pool } from '../db.js';
import { newsIdParamsSchema, newsQuerySchema } from '../schemas/api.schemas.js';
import type { NewsIdParams, NewsQuery } from '../types/api.types.js';

export async function registerNewsRoutes(app: FastifyInstance) {
  // ..................................................
  // #region GET News

  app.get<{ Querystring: NewsQuery }>('/api/news', async (req) => {
    const parsed = newsQuerySchema.safeParse(req.query);
    const search = parsed.success ? parsed.data.q : '';

    if (search) {
      const { rows } = await pool.query(
        'SELECT id, title, summary, category, created_at FROM news WHERE title ILIKE $1 OR summary ILIKE $1 ORDER BY id ASC',
        [`%${search}%`],
      );
      return rows;
    }

    const { rows } = await pool.query(
      'SELECT id, title, summary, category, created_at FROM news ORDER BY id ASC',
    );
    return rows;
  });

  // #endregion
  // ..................................................

  // ..................................................
  // #region GET News by ID

  app.get<{ Params: NewsIdParams }>('/api/news/:id', async (req, reply) => {
    const parsed = newsIdParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid article id' });
    }

    const { rows } = await pool.query('SELECT * FROM news WHERE id = $1', [
      parsed.data.id,
    ]);
    if (!rows[0]) {
      return reply.code(404).send({ message: 'Not found' });
    }

    return rows[0];
  });

  // #endregion
  // ..................................................
}
