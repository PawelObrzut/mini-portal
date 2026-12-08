import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(8),
});

export type RegisterInput = z.infer<typeof registerSchema>;