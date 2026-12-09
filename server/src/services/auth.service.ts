import bcrypt from "bcrypt";
import type Database from "better-sqlite3";
import type { User } from "../types/user.js";

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("Email is already registered.");
    this.name = "EmailAlreadyRegisteredError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Invalid email or password");
    this.name = "InvalidCredentialsError";
  }
}

export const registerUser = async (
  db: Database.Database,
  email: string,
  password: string,
): Promise<User> => {
  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  let result: Database.RunResult;

  try {
    result = db
      .prepare(
        `
        INSERT INTO users (email, password_hash)
        VALUES (?, ?)
      `,
      )
      .run(email, passwordHash);
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      throw new EmailAlreadyRegisteredError();
    }

    throw error;
  }

  const user = db
    .prepare(
      `
      SELECT id, email, created_at
      FROM users
      WHERE id = ?
    `,
    )
    .get(result.lastInsertRowid) as User | undefined;

  if (!user) {
    throw new Error("Registration failed. User not found.");
  }

  return user;
};

export const loginUser = async (
  db: Database.Database,
  email: string,
  password: string,
): Promise<User> => {
  const user = db
    .prepare(
      `
      SELECT id, email, password_hash, created_at 
      FROM users 
      WHERE email = ?
    `,
    )
    .get(email) as (User & { password_hash: string }) | undefined;

  if (!user) {
    throw new InvalidCredentialsError();
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw new InvalidCredentialsError();
  }

  return {
    id: user.id,
    email: user.email,
    created_at: user.created_at,
  };
};

export const getUserById = (
  db: Database.Database,
  userId: number,
) => {
  return db
    .prepare("SELECT id, email, created_at FROM users WHERE id = ?")
    .get(userId);
};
