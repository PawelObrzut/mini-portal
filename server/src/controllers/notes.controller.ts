import type { Request, Response } from "express";
import type Database from "better-sqlite3";
import { createNoteSchema } from "#/schemas/notes.schema.js";
import { insertNote } from "#/services/notes.services.js";

export const createNote = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const validation = createNoteSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        error: "Invalid note data.",
      });
      return;
    }

    const { title, content, category } = validation.data;
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    const note = insertNote(db, userId, title, content, category);

    res.status(201).json(note);
  };
};
