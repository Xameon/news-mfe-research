import type { FastifyInstance } from 'fastify';
import { DEFAULT_START_ROUTE } from '../constants/prefetch.constants.js';
import { pool } from '../db.js';
import { telemetryBodySchema } from '../schemas/api.schemas.js';
import type {
  NavigationEventRow,
  PrefetchGraphResponse,
  TelemetryPayload,
} from '../types/api.types.js';
import { resolveModuleSizes } from '../services/module-sizes.service.js';
import { NGramModel } from 'cost-aware-mfe-prefetcher';

export async function registerTelemetryRoutes(app: FastifyInstance) {
  // ..................................................
  // #region POST Telemetry

  app.post<{ Body: TelemetryPayload }>('/api/telemetry', async (req, reply) => {
    const parsed = telemetryBodySchema.safeParse(req.body);

    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid payload', issues: parsed.error.flatten() });
    }

    const { sessionId, prevRoute, currentRoute, nextRoute } = parsed.data;

    await pool.query(
      'INSERT INTO navigation_events (session_id, prev_route, current_route, next_route) VALUES ($1, $2, $3, $4)',
      [sessionId, prevRoute ?? DEFAULT_START_ROUTE, currentRoute, nextRoute],
    );

    return { ok: true };
  });

  // #endregion
  // ..................................................

  // ..................................................
  // #region DELETE Telemetry

  app.delete('/api/telemetry', async () => {
    await pool.query('TRUNCATE TABLE navigation_events RESTART IDENTITY');

    return { cleared: true };
  });

  // #endregion
  // ..................................................

  // ..................................................
  // #region GET Prefetch Graph

  app.get('/api/prefetch-graph', async (): Promise<PrefetchGraphResponse> => {
    const { rows } = await pool.query<NavigationEventRow>(`
    SELECT prev_route, current_route, next_route, COUNT(*)::int AS hits
    FROM navigation_events
    GROUP BY prev_route, current_route, next_route
  `);

    const moduleSizes = await resolveModuleSizes();
    const model = new NGramModel(moduleSizes);

    for (const row of rows) {
      model.record({
        prevRoute: row.prev_route,
        currentRoute: row.current_route,
        nextRoute: row.next_route,
        hits: row.hits,
      });
    }

    const { bigrams, unigrams } = model.buildGraph();

    return {
      bigrams,
      unigrams,
      moduleSizes,
    };
  });

  // #endregion
  // ..................................................
}
