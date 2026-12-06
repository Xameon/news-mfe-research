import { PROGRESS_BAR_WIDTH } from '../constants/benchmark.constants.js';
import type {
  JourneyResult,
  Strategy,
  SummaryRow,
} from '../types/benchmark.types.js';

export function calculateMean(values: number[]): number {
  if (!values.length) {
    return 0;
  }

  return Number(
    (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(2),
  );
}

export function renderProgressLine(
  current: number,
  total: number,
  strategy: Strategy,
  detail: string,
): void {
  const columns = process.stdout.columns || 90;
  const ratio = Math.min(1, current / total);
  const filled = Math.round(ratio * PROGRESS_BAR_WIDTH);
  const bar = '█'.repeat(filled) + '░'.repeat(PROGRESS_BAR_WIDTH - filled);
  const pct = `${Math.round(ratio * 100)}%`.padStart(4, ' ');
  const prefix = `[${bar}] ${pct} (${current}/${total}) | ${strategy} | `;
  const availableDetailLen = Math.max(10, columns - prefix.length - 1);
  const clippedDetail = detail.slice(0, availableDetailLen);

  process.stdout.write(`\r\x1b[2K${prefix}${clippedDetail}`);
}

export function buildSummaryRows(
  results: JourneyResult[],
  strategies: readonly Strategy[],
): SummaryRow[] {
  return strategies.map((strategy) => {
    const subset = results.filter((item) => item.strategy === strategy);

    return {
      strategy,
      avgTransitionMs: calculateMean(
        subset.map((item) => item.avgTransitionMs),
      ),
      avgTrafficKB: Number(
        (
          calculateMean(subset.map((item) => item.totalTransferredBytes)) / 1024
        ).toFixed(1),
      ),
      avgWastedPrefetchKB: Number(
        (
          calculateMean(subset.map((item) => item.wastedPrefetchBytes)) / 1024
        ).toFixed(1),
      ),
      avgHitRatePct: calculateMean(subset.map((item) => item.hitRatePct)),
      avgPrefetchLinks: calculateMean(
        subset.map((item) => item.prefetchLinksCount),
      ),
    };
  });
}

export function formatSummaryCsv(rows: SummaryRow[]): string {
  const header =
    'strategy,avgTransitionMs,avgTrafficKB,avgWastedPrefetchKB,avgHitRatePct,avgPrefetchLinks\n';

  const body = rows
    .map(
      (r) =>
        `${r.strategy},${r.avgTransitionMs},${r.avgTrafficKB},${r.avgWastedPrefetchKB},${r.avgHitRatePct},${r.avgPrefetchLinks}`,
    )
    .join('\n');

  return `${header}${body}\n`;
}
