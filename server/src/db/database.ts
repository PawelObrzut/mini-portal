import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import dbPath from "#/db/database-path.js";
import { initializeSchema } from "./schema.js";

mkdirSync(dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

initializeSchema(db);

export default db;