import express from "express";
import type Database from "better-sqlite3";
import authRouter from "#/routes/auth.routes.js";

const createApp = (db: Database.Database) => {
  const app = express();
  app.use(express.json());

  app.use("/api/auth", authRouter(db));
  
  app.get("/", (_req, res) => {
    res.send("Testing initial setup");
  });
  
  app.get("/api/db-test", (_req, res) => {
    const result = db.prepare("SELECT 1 AS connected").get();
  
    res.json({
      status: "ok",
      database: result,
    });
  });

  return app;
}

export default createApp;
