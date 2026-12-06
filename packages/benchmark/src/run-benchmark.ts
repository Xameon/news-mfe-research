import { chromium } from 'playwright';
import {
  JOURNEYS_PER_STRATEGY,
  STRATEGIES,
} from './constants/benchmark.constants.js';
import {
  persistBenchmarkOutputs,
  runJourneySession,
} from './runner/playwright-runner.js';
import type { JourneyResult } from './types/benchmark.types.js';
import { buildSummaryRows, renderProgressLine } from './utils/metrics.utils.js';

async function runBenchmarkSuite(): Promise<void> {
  const browser = await chromium.launch({ headless: true });
  const allResults: JourneyResult[] = [];
  const totalRuns = STRATEGIES.length * JOURNEYS_PER_STRATEGY;

  let completed = 0;

  try {
    for (const strategy of STRATEGIES) {
      for (let i = 0; i < JOURNEYS_PER_STRATEGY; i++) {
        const result = await runJourneySession(
          browser,
          strategy,
          i,
          (detail) => {
            renderProgressLine(completed, totalRuns, strategy, detail);
          },
        );
        allResults.push(result);
        completed++;
        renderProgressLine(completed, totalRuns, strategy, `готово #${i + 1}`);
      }
    }
  } finally {
    await browser.close();
  }

  process.stdout.write('\n\n');

  const summaryRows = buildSummaryRows(allResults, STRATEGIES);
  await persistBenchmarkOutputs(allResults, summaryRows);
  console.table(summaryRows);
}

runBenchmarkSuite().catch((err: unknown) => {
  console.error('\n', err);
  process.exit(1);
});
