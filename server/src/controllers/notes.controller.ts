import type { Request, Response } from "express";
import type Database from "better-sqlite3";
import { createNoteSchema } from "#/schemas/notes.schema.js";
import { 
  insertNote,
  deleteNoteById,
  getNotes as getNotesFromDb,
  getNoteById as getNoteByIdFromDb,
  updateNoteById
} from "#/services/notes.services.js";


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

export const getNotes = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    const notes = getNotesFromDb(db, userId);

    res.status(200).json(notes);
  };
};

export const getSingleNote = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    const noteId = Number(req.params.id);

    if (!Number.isInteger(noteId) || noteId <= 0) {
      res.status(400).json({
        error: "Invalid note ID.",
      });
      return;
    }

    const note = getNoteByIdFromDb(db, userId, noteId);

    if (!note) {
      res.status(404).json({
        error: "Note not found.",
      });
      return;
    }

    res.status(200).json(note);
  };
};

export const deleteSingleNote = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    const noteId = Number(req.params.id);

    if (!Number.isInteger(noteId) || noteId <= 0) {
      res.status(400).json({
        error: "Invalid note ID.",
      });
      return;
    }

    const result = deleteNoteById(db, userId, noteId);

    if (result.changes === 0) {
      res.status(404).json({
        error: "Note not found.",
      });
      return;
    }

    res.status(204).send();
  };
};

export const updateSingleNote = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const validation = createNoteSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        error: "Invalid note data.",
      });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    const noteId = Number(req.params.id);

    if (!Number.isInteger(noteId) || noteId <= 0) {
      res.status(400).json({
        error: "Invalid note ID.",
      });
      return;
    }

    const { title, content, category } = validation.data;

    const result = updateNoteById(
      db,
      userId,
      noteId,
      title,
      content,
      category,
    );

    if (result.changes === 0) {
      res.status(404).json({
        error: "Note not found.",
      });
      return;
    }

    const updatedNote = getNoteByIdFromDb(db, userId, noteId);

    res.status(200).json(updatedNote);
  };
};
