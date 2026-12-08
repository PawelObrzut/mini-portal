import { ConnectSessionKnexStore } from "connect-session-knex";
import knex from "#/db/knex.js";

const cleanupInterval = 1000 * 60 * 60;

const sessionStore = new ConnectSessionKnexStore({
  knex,
  tableName: "sessions",
  createTable: true,
  cleanupInterval: cleanupInterval,
});

export default sessionStore;
