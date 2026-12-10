import { z } from "zod";

export const userSchema = z.object({
  id: z.number(),
  email: z.string(),
  created_at: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;