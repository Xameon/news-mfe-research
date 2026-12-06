import { z } from 'zod';

export const articleSummarySchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string(),
  category: z.string().min(1),
  created_at: z.string().optional(),
});

export const feedResponseSchema = z.array(articleSummarySchema);
