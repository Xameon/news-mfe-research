import { z } from 'zod';

export const profilePreferencesSchema = z.object({
  displayName: z.string().trim().min(1, 'Вкажіть імʼя').max(60),
  digestEnabled: z.boolean(),
  preferredCategory: z.string().min(1),
});
