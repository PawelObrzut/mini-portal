
import { z } from "zod";

export const noteCategories = [
  "Praca",
  "Dom",
  "Inwestycje",
  "Szkolenia",
  "Inne",
] as const;

export const noteSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  content: z.string().optional(),
  category: z.enum(noteCategories).optional(),
});

export type NoteFormValues = z.infer<typeof noteSchema>;
