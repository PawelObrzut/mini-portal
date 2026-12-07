import { describe, it, expect, beforeEach, afterEach } from "vitest";
import Database from "better-sqlite3";
import bcrypt from "bcrypt";

import { initializeSchema } from "../../src/db/schema.js";
import { registerUser, EmailAlreadyRegisteredError } from "../../src/services/auth.service.js";

describe("User registration", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");
    db.pragma("foreign_keys = ON");

    initializeSchema(db);
  });

  afterEach(() => {
    db.close();
  });

  it("creates a user with a hashed password", async () => {
    const email = "test@example.com";
    const password = "someLamePass123!";

    const user = await registerUser(db, email, password);

    expect(user.id).toBeTypeOf("number");
    expect(user.email).toBe(email);
    expect(user.created_at).toBeTypeOf("string");

    const storedUser = db
      .prepare("SELECT password_hash FROM users WHERE id = ?")
      .get(user.id) as { password_hash: string } | undefined;

    expect(storedUser).toBeDefined();
    if (!storedUser) {
      throw new Error("Stored user was not found");
    }
    expect(storedUser.password_hash).not.toBe(password);

    const passwordMatch = await bcrypt.compare(password, storedUser!.password_hash);
    expect(passwordMatch).toBe(true);
  });

  it("rejects registration with an existing email", async () => {
    const email = "test@example.com";
    const password = "someLamePass123!";

    await registerUser(db, email, password);

    await expect(
      registerUser(db, email, password)
    ).rejects.toThrow(
      EmailAlreadyRegisteredError
    );
  });
});
