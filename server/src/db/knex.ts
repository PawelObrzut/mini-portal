import knex from "knex";
import dbPath from "#/db/database-path.js";

const db = knex({
  client: "better-sqlite3",
  connection: {
    filename: dbPath,
  },
  useNullAsDefault: true,
});

export default db;