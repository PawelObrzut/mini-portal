import express from "express";
import type Database from "better-sqlite3";
import authRouter from "#/routes/auth.routes.js";
import session from "express-session";
import sessionStore from "#/db/session-store.js";
import notesRouter from "./routes/notes.routes.js";
import cors from "cors";

const createApp = (
  db: Database.Database,
  store: session.Store = sessionStore,
) => {
  const sessionSecret = process.env.SESSION_SECRET;
  const sessionMaxAge = 1000 * 60 * 60 * 24;

  if (!sessionSecret) {
    throw new Error("SESSION_SECRET environment variable is required.");
  }

  const app = express();
  app.use(express.json());

  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: sessionMaxAge,
      },
      store,
    }),
  );

  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    }),
  );

  app.use("/api/notes", notesRouter(db));

  app.use("/api/auth", authRouter(db));

  app.get("/api/db-test", (_req, res) => {
    const result = db.prepare("SELECT 1 AS connected").get();

    res.json({
      status: "ok",
      database: result,
    });
  });

  return app;
};

export default createApp;
