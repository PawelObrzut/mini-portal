import { Router } from "express";
import type Database from "better-sqlite3";
import requireAuth from "#/middleware/require-auth.js";
import { createNote, deleteSingleNote, getNotes, getSingleNote, updateSingleNote } from "#/controllers/notes.controller.js";

const notesRouter = (db: Database.Database) => {
  const router = Router();

  router.post("/", requireAuth, createNote(db));
  router.get("/", requireAuth, getNotes(db));
  router.get("/:id", requireAuth, getSingleNote(db));
  router.delete("/:id", requireAuth, deleteSingleNote(db));
  router.put("/:id", requireAuth, updateSingleNote(db));

  return router;
};

export default notesRouter;
