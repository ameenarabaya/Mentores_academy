import { z } from 'zod';
import { UserStatus } from '@prisma/client';

export const createCoachSchema = z.object({
  body: z.object({
    fullName: z.string().min(1, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const updateCoachSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    fullName: z.string().min(1).optional(),
    email: z.string().email().optional(),
  }),
});

export const updateCoachStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    status: z.nativeEnum(UserStatus),
  }),
});

export const resetCoachPasswordSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export type CreateCoachInput = z.infer<typeof createCoachSchema>['body'];
export type UpdateCoachInput = z.infer<typeof updateCoachSchema>['body'];
export type UpdateCoachStatusInput = z.infer<typeof updateCoachStatusSchema>['body'];
export type ResetCoachPasswordInput = z.infer<typeof resetCoachPasswordSchema>['body'];
