import Fastify from 'fastify';
import cors from '@fastify/cors';
import { SERVER_HOST, SERVER_PORT } from './constants/prefetch.constants.js';
import { initDb } from './db.js';
import { registerNewsRoutes } from './routes/news.routes.js';
import { registerTelemetryRoutes } from './routes/telemetry.routes.js';

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

app.addContentTypeParser(
  'text/plain',
  { parseAs: 'string' },
  (_req, body, done) => {
    try {
      done(null, JSON.parse(String(body)));
    } catch (err) {
      done(
        err instanceof Error
          ? err
          : new Error('Invalid JSON in text/plain body'),
      );
    }
  },
);

await registerNewsRoutes(app);
await registerTelemetryRoutes(app);

await initDb();
await app.listen({ port: SERVER_PORT, host: SERVER_HOST });
