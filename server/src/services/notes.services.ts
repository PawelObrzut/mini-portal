import type Database from "better-sqlite3";

export const insertNote = (
  db: Database.Database,
  userId: number,
  title: string,
  content?: string,
  category?: string,
) => {
  const result = db
    .prepare(`
      INSERT INTO notes (user_id, title, content, category)
      VALUES (?, ?, ?, ?)
    `)
    .run(userId, title, content ?? null, category ?? null);

  return db
    .prepare(`
      SELECT id, user_id, title, content, category, created_at, updated_at
      FROM notes
      WHERE id = ?
    `)
    .get(result.lastInsertRowid);
};
