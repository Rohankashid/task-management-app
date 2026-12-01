import { z } from 'zod';

export const memberIdParamSchema = z.object({
  id: z.string().trim().min(1, 'Member ID is required'),
});

export const createMemberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  role: z
    .string()
    .trim()
    .min(2, 'Role must be at least 2 characters')
    .max(80, 'Role must be at most 80 characters'),
  avatarColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Avatar color must be a valid hex code')
    .optional(),
});

export type CreateMemberInput = z.infer<typeof createMemberSchema>;
