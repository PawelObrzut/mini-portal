
import { z } from "zod";

export const noteCategories = [
  "Praca",
  "Dom",
  "Inwestycje",
  "Szkolenia",
  "Inne",
] as const;

export const noteCategorySchema = z.enum(noteCategories);

export const noteSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  content: z.string().optional(),
  category: noteCategorySchema.optional(),
});

export type NoteFormValues = z.infer<typeof noteSchema>;

export const noteResponseSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string().nullable(),
  category: noteCategorySchema.nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Note = z.infer<typeof noteResponseSchema>;
export type NoteCategory = z.infer<typeof noteCategorySchema>;
