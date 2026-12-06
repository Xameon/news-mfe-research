import { z } from 'zod';

export const articleDetailSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string(),
  content: z.string().optional(),
  category: z.string().min(1),
  created_at: z.string().optional(),
});
