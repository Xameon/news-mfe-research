import path from 'node:path';
import type { RouteKey, Strategy } from '../types/benchmark.types.js';

export const API_BASE_URL = 'http://localhost:4000';
export const TELEMETRY_ENDPOINT = `${API_BASE_URL}/api/telemetry`;
export const HOST_BASE_URL = 'http://localhost:5000';

export const STRATEGIES: readonly Strategy[] = ['none', 'all', 'predictive'];
export const JOURNEYS_PER_STRATEGY = 30;
export const DEFAULT_SEED_SESSIONS = 1500;
export const SEED_BATCH_SIZE = 50;
export const DEFAULT_JOURNEY_STEPS = 5;
export const BENCHMARK_JOURNEY_STEPS = 4;

export const START_WAIT_MS = 800;
export const STEP_WAIT_MS = 900;
export const PROGRESS_BAR_WIDTH = 20;

export const SLOW_4G_CONDITIONS = {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
} as const;

export const PORT_TO_ROUTE: Record<string, RouteKey> = {
  '5001': 'feed',
  '5002': 'article',
  '5003': 'search',
  '5004': 'profile',
};

export const OUTPUT_DIR = path.resolve(import.meta.dirname, '../../output');
export const RAW_RESULTS_FILE = 'raw-results.json';
export const SUMMARY_CSV_FILE = 'summary.csv';
