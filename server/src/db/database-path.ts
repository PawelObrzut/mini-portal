import { fileURLToPath } from "node:url";

const dbPath = fileURLToPath(
  new URL("../../data/mini-portal.db", import.meta.url),
);

export default dbPath;