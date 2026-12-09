import { Router } from "express";
import type Database from "better-sqlite3";
import { register, login, logout, getCurrentUser } from "#/controllers/auth.controller.js";

const authRouter = (db: Database.Database) => {
  const router = Router();

  router.post("/register", register(db));
  router.post("/login", login(db));
  router.post("/logout", logout);
  router.get("/me", getCurrentUser(db));

  return router;
};

export default authRouter;
