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

  const allowedOrigins = ["http://localhost:5173", "http://localhost:4173"];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  );
  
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

  app.use("/api/notes", notesRouter(db));

  app.use("/api/auth", authRouter(db));

  app.use((_req, res) => {
    res.status(404).json({
      error: "Route not found.",
    });
  });

  return app;
};

export default createApp;
