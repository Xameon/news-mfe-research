import { z } from 'zod';

export const newsQuerySchema = z.object({
  q: z.string().trim().optional(),
});

export const newsIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const telemetryBodySchema = z.object({
  sessionId: z.string().trim().min(1),
  prevRoute: z.string().trim().min(1).optional(),
  currentRoute: z.string().trim().min(1),
  nextRoute: z.string().trim().min(1),
});
