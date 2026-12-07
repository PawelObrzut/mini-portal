import Database from "better-sqlite3";

import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { initializeSchema } from "./schema.js";

const dbPath = fileURLToPath(
  new URL("../../data/mini-portal.db", import.meta.url),
);

mkdirSync(dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

initializeSchema(db);

export default db;
