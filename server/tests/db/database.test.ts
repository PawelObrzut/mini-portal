import { describe, it, expect, beforeEach, afterEach } from "vitest";
import Database from "better-sqlite3";

import { initializeSchema } from "../../src/db/schema.js";

describe("Database initialization", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("foreign_keys = ON");

    initializeSchema(db);
  });

  afterEach(() => {
    db.close();
  });

  it("creates USERS and NOTES tables", () => {
    const tables = db
      .prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
      `)
      .all() as { name: string }[];

    const tableNames = tables.map((table) => table.name);

    expect(tableNames).toContain("users");
    expect(tableNames).toContain("notes");
  });

  it("deletes user's notes when the user is deleted", () => {
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash)
      VALUES (?, ?)
    `);

    const result = insertUser.run("test@example.com", "hash123");

    const user = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(result.lastInsertRowid);

    console.log("USER:: ", user);

    const insertNote = db.prepare(`
      INSERT INTO notes (user_id, content)
      VALUES (?, ?)
    `);

    insertNote.run(result.lastInsertRowid, "This is a test.");

    db.prepare("DELETE FROM users WHERE id = ?").run(result.lastInsertRowid);

    const notes = db.prepare("SELECT * FROM notes").all();

    expect(notes).toHaveLength(0);
  });

  it("automatically generates valid timestamps", () => {
    const userResult = db.prepare(`
      INSERT INTO users (email, password_hash)
      VALUES (?, ?)
    `).run("test@example.com", "hash123");

    const user = db.prepare(`
      SELECT created_at
      FROM users
      WHERE id = ?
    `).get(userResult.lastInsertRowid) as {
      created_at: string;
    };

    const noteResult = db.prepare(`
      INSERT INTO notes (user_id, content)
      VALUES (?, ?)
    `).run(userResult.lastInsertRowid, "My first note");

    const note = db.prepare(`
      SELECT created_at, updated_at
      FROM notes
      WHERE id = ?
    `).get(noteResult.lastInsertRowid) as {
      created_at: string;
      updated_at: string;
    };

    const timestampRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

    expect(user.created_at).toMatch(timestampRegex);
    expect(note.created_at).toMatch(timestampRegex);
    expect(note.updated_at).toMatch(timestampRegex);

    expect(Number.isNaN(Date.parse(`${user.created_at.replace(" ", "T")}Z`))).toBe(false);
    expect(Number.isNaN(Date.parse(`${note.created_at.replace(" ", "T")}Z`))).toBe(false);
    expect(Number.isNaN(Date.parse(`${note.updated_at.replace(" ", "T")}Z`))).toBe(false);
  });

  it("prevents duplicate email addresses", () => {
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash)
      VALUES (?, ?)
    `);

    insertUser.run("test@example.com", "hash123");

    expect(() => {
      insertUser.run("test@example.com", "anotherHash");
    }).toThrow(/UNIQUE constraint failed/);
  });
});
