import { Router } from "express";
import type Database from "better-sqlite3";
import requireAuth from "#/middleware/require-auth.js";
import { createNote } from "#/controllers/notes.controller.js";

const notesRouter = (db: Database.Database) => {
  const router = Router();

  router.post("/", requireAuth, createNote(db));

  return router;
};

export default notesRouter;
