import axios from 'axios';

export type RouteKey = 'feed' | 'article' | 'search' | 'profile';

const API_URL = 'http://localhost:4000/api/telemetry';

function pickWeighted<T extends string>(
  options: Array<{ value: T; weight: number }>,
): T {
  const total = options.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  for (const item of options) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return options[options.length - 1].value;
}

function nextRouteFor(prev: string, current: RouteKey): RouteKey {
  if (current === 'feed') {
    return pickWeighted([
      { value: 'article', weight: 68 },
      { value: 'search', weight: 20 },
      { value: 'profile', weight: 12 },
    ]);
  }
  if (current === 'article') {
    if (prev === 'article') {
      return pickWeighted([
        { value: 'article', weight: 65 },
        { value: 'feed', weight: 20 },
        { value: 'search', weight: 10 },
        { value: 'profile', weight: 5 },
      ]);
    }
    return pickWeighted([
      { value: 'article', weight: 55 },
      { value: 'feed', weight: 30 },
      { value: 'search', weight: 10 },
      { value: 'profile', weight: 5 },
    ]);
  }
  if (current === 'search') {
    return pickWeighted([
      { value: 'article', weight: 75 },
      { value: 'feed', weight: 25 },
    ]);
  }
  return pickWeighted([
    { value: 'feed', weight: 80 },
    { value: 'search', weight: 20 },
  ]);
}

export function generateJourney(steps = 5): RouteKey[] {
  const journey: RouteKey[] = ['feed'];
  let prev = 'START';
  let current: RouteKey = 'feed';

  for (let i = 0; i < steps; i++) {
    const next = nextRouteFor(prev, current);
    journey.push(next);
    prev = current;
    current = next;
  }
  return journey;
}

async function seed(sessionsCount = Number(process.argv[2]) || 1500) {
  if (process.argv.includes('--reset')) {
    await axios.delete(API_URL);
    console.log('Таблицю navigation_events очищено.');
  }

  let sentEvents = 0;
  const batchSize = 50;

  for (let s = 0; s < sessionsCount; s++) {
    const sessionId = globalThis.crypto.randomUUID();
    const journey = generateJourney(5);
    let prevRoute = 'START';

    const requests: Promise<unknown>[] = [];
    for (let i = 0; i < journey.length - 1; i++) {
      const currentRoute = journey[i];
      const nextRoute = journey[i + 1];
      requests.push(
        axios.post(API_URL, {
          sessionId,
          prevRoute,
          currentRoute,
          nextRoute,
        }),
      );
      prevRoute = currentRoute;
      sentEvents++;
    }
    await Promise.all(requests);

    if ((s + 1) % batchSize === 0 || s + 1 === sessionsCount) {
      const pct = (((s + 1) / sessionsCount) * 100).toFixed(0);
      process.stdout.write(
        `\rСідінг сесій: ${s + 1}/${sessionsCount} (${pct}%) | подій: ${sentEvents}`,
      );
    }
  }

  console.log(
    `\nГотово: згенеровано ${sessionsCount} сесій (${sentEvents} подій телеметрії).`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed().catch((err) => {
    console.error('\nПомилка генерації сесій:', err.message);
    process.exit(1);
  });
}
