import type { RouteKey, WeightedOption } from '../types/benchmark.types.js';

export function pickWeighted<T extends string>(
  options: ReadonlyArray<WeightedOption<T>>,
): T {
  const total = options.reduce((acc, item) => acc + item.weight, 0);

  let cursor = Math.random() * total;

  for (const item of options) {
    cursor -= item.weight;

    if (cursor <= 0) {
      return item.value;
    }
  }

  return options[options.length - 1].value;
}

export function selectNextRoute(
  prevRoute: string,
  currentRoute: RouteKey,
): RouteKey {
  if (currentRoute === 'feed') {
    return pickWeighted([
      { value: 'article', weight: 68 },
      { value: 'search', weight: 20 },
      { value: 'profile', weight: 12 },
    ]);
  }

  if (currentRoute === 'article') {
    if (prevRoute === 'article') {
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

  if (currentRoute === 'search') {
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

export function generateJourney(steps: number): RouteKey[] {
  const journey: RouteKey[] = ['feed'];

  let prevRoute = 'START';
  let currentRoute: RouteKey = 'feed';

  for (let i = 0; i < steps; i++) {
    const nextRoute = selectNextRoute(prevRoute, currentRoute);

    journey.push(nextRoute);

    prevRoute = currentRoute;
    currentRoute = nextRoute;
  }

  return journey;
}
