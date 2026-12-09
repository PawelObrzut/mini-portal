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

export const getNotes = (
  db: Database.Database,
  userId: number
) => {
  return db
    .prepare(`
      SELECT id, title, content, category, created_at, updated_at
      FROM notes
      WHERE user_id = ?
      ORDER BY created_at DESC, id DESC
    `)
    .all(userId);
};

export const getNoteById = (
  db: Database.Database,
  userId: number,
  noteId: number,
) => {
  return db
    .prepare(`
      SELECT id, title, content, category, created_at, updated_at
      FROM notes
      WHERE id = ? AND user_id = ?
    `)
    .get(noteId, userId);
};

export const deleteNoteById = (
  db: Database.Database,
  userId: number,
  noteId: number,
) => {
  return db
    .prepare(`
      DELETE FROM notes
      WHERE id = ? AND user_id = ?
    `)
    .run(noteId, userId);
};

export const updateNoteById = (
  db: Database.Database,
  userId: number,
  noteId: number,
  title: string,
  content?: string,
  category?: string,
) => {
  return db
    .prepare(`
      UPDATE notes
      SET
        title = ?,
        content = ?,
        category = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `)
    .run(
      title,
      content ?? null,
      category ?? null,
      noteId,
      userId,
    );
};
