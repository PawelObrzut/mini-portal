import express from "express";
import db from "./db/database.js";

const app = express();

app.use(express.json());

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

export default app;
