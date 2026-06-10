import { z } from 'zod';

export const updateSettingsSchema = z.object({
  body: z.object({
    academyUrl: z.string().url('Must be a valid URL').or(z.literal('')),
    mentorsHubUrl: z.string().url('Must be a valid URL').or(z.literal('')),
    brokerUrl: z.string().url('Must be a valid URL').or(z.literal('')),
  }),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>['body'];
