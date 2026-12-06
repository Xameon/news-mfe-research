import axios from 'axios';
import {
  DEFAULT_JOURNEY_STEPS,
  DEFAULT_SEED_SESSIONS,
  SEED_BATCH_SIZE,
  TELEMETRY_ENDPOINT,
} from './constants/benchmark.constants.js';
import {
  seedSessionsCountSchema,
  telemetryEventSchema,
} from './schemas/benchmark.schemas.js';
import { generateJourney } from './utils/journey.utils.js';

async function seedSessions(): Promise<void> {
  const rawArg = process.argv[2];
  const parsedCount = seedSessionsCountSchema.safeParse(rawArg);
  const sessionsCount = parsedCount.success
    ? parsedCount.data
    : DEFAULT_SEED_SESSIONS;

  if (process.argv.includes('--reset')) {
    await axios.delete(TELEMETRY_ENDPOINT);
    console.log('Таблицю navigation_events очищено.');
  }

  let sentEvents = 0;

  for (let s = 0; s < sessionsCount; s++) {
    const sessionId = globalThis.crypto.randomUUID();
    const journey = generateJourney(DEFAULT_JOURNEY_STEPS);

    let prevRoute = 'START';

    const batchRequests: Promise<unknown>[] = [];

    for (let i = 0; i < journey.length - 1; i++) {
      const currentRoute = journey[i];
      const nextRoute = journey[i + 1];
      const payload = telemetryEventSchema.parse({
        sessionId,
        prevRoute,
        currentRoute,
        nextRoute,
      });

      batchRequests.push(axios.post(TELEMETRY_ENDPOINT, payload));
      prevRoute = currentRoute;
      sentEvents++;
    }

    await Promise.all(batchRequests);

    if ((s + 1) % SEED_BATCH_SIZE === 0 || s + 1 === sessionsCount) {
      const pct = (((s + 1) / sessionsCount) * 100).toFixed(0);
      process.stdout.write(
        `\r\x1b[2KСідінг сесій: ${s + 1}/${sessionsCount} (${pct}%) | подій: ${sentEvents}`,
      );
    }
  }

  console.log(
    `\nГотово: згенеровано ${sessionsCount} сесій (${sentEvents} подій телеметрії).`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedSessions().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error('\nПомилка генерації сесій:', message);
    process.exit(1);
  });
}
