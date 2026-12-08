import { Router } from "express";
import type Database from "better-sqlite3";
import { register } from "#/controllers/auth.controller.js";

const authRouter = (db: Database.Database) => {
  const router = Router();

  router.post("/register", register(db));

  return router;
};

export default authRouter;
