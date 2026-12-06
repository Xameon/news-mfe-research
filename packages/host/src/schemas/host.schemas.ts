import { z } from 'zod';

const probabilityMapSchema = z.record(
  z.string(),
  z.record(z.string(), z.number()),
);

export const prefetchGraphSchema = z.object({
  bigrams: probabilityMapSchema,
  unigrams: probabilityMapSchema,
  moduleSizes: z.object({
    feed: z.number().nonnegative(),
    article: z.number().nonnegative(),
    search: z.number().nonnegative(),
    profile: z.number().nonnegative(),
  }),
});
