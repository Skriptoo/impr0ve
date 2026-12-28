import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().min(1).trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(128),
  username: z.string().min(1).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

export const refreshCookieSchema = z.object({
  refreshToken: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
