import { z } from 'zod';

export const searchFormSchema = z.object({
  query: z.string().trim().max(120),
});

export const searchResultsSchema = z.array(
  z.object({
    id: z.number().int().positive(),
    title: z.string().min(1),
    summary: z.string(),
    category: z.string().min(1),
  }),
);
