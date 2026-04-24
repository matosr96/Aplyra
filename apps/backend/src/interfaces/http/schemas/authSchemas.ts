import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().min(1),
  nombre: z.string().min(2),
  password: z.string().min(1),
});

export const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(1),
});

export type RegisterDTO = z.infer<typeof registerSchema>;
export type LoginDTO = z.infer<typeof loginSchema>;
export type GoogleLoginDTO = z.infer<typeof googleLoginSchema>;
