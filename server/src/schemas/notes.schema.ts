import { z } from "zod";

export const createNoteSchema = z.object({
  title: z.string().trim().min(1),
  content: z.string().optional(),
  category: z.enum(["Praca", "Dom", "Inwestycje", "Szkolenia", "Inne"]).optional(),
});
