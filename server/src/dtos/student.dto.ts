import { z } from 'zod';
import { Track } from '@prisma/client';

export const createStudentSchema = z.object({
  body: z.object({
    fullName: z.string().optional().default(''),
    phone: z.string().optional().default(''),
    email: z.string().optional().default(''),
    residence: z.string().optional().default(''),
    track: z.nativeEnum(Track).optional().default('TRADING' as Track),
    registrationDate: z.string().optional(),
    paymentCompleted: z.boolean().optional().default(false),
    coachId: z.string().optional(),

    // External accounts
    academyUsername: z.string().optional(),
    academyPassword: z.string().optional(),
    hubUsername: z.string().optional(),
    hubPassword: z.string().optional(),
    brokerUsername: z.string().optional(),
    brokerPassword: z.string().optional(),
  }),
});

export const updateStudentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    fullName: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional(),
    residence: z.string().optional(),
    track: z.nativeEnum(Track).optional(),
    registrationDate: z.string().optional(),
    paymentCompleted: z.boolean().optional(),
    
    // Passwords optional - if not provided, old value is kept
    academyUsername: z.string().optional(),
    academyPassword: z.string().optional(),
    hubUsername: z.string().optional(),
    hubPassword: z.string().optional(),
    brokerUsername: z.string().optional(),
    brokerPassword: z.string().optional(),
  }),
});

export const studentQuerySchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
    limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
    search: z.string().optional(),
    track: z.nativeEnum(Track).optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
  }),
});

export const transferStudentSchema = z.object({
  body: z.object({
    studentIds: z.array(z.string().uuid()).min(1),
    targetCoachId: z.string().uuid(),
  }),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>['body'];
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>['body'];
export type StudentQueryInput = z.infer<typeof studentQuerySchema>['query'];
export type TransferStudentInput = z.infer<typeof transferStudentSchema>['body'];
