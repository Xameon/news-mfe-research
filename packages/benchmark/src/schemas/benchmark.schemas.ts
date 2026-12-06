import { z } from 'zod';

export const seedSessionsCountSchema = z.coerce
  .number()
  .int()
  .positive()
  .max(50_000);

export const telemetryEventSchema = z.object({
  sessionId: z.string().min(1),
  prevRoute: z.string().min(1),
  currentRoute: z.string().min(1),
  nextRoute: z.string().min(1),
});
