import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";
import session from "express-session";

import createApp from "#/app.js";
import { initializeSchema } from "#/db/schema.js";

// ! test-only-secret
process.env.SESSION_SECRET = "test-only-session-secret";

const createTestApp = (db: Database.Database) =>
  createApp(db, new session.MemoryStore());

describe("Express application", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = new Database(":memory:");
    initializeSchema(db);
    app = createTestApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("returns a successful database connection response", async () => {
    const response = await request(app).get("/api/db-test");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      database: { connected: 1 },
    });
  });

  it("registers a new user", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "test@example.com",
      password: "someLamePassword123!",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      email: "test@example.com",
      created_at: expect.any(String),
    });
  });

  it("rejects an invalid email address", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "whatever",
      password: "somePassword123",
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid registration data.");
  });

  it("rejects a password shorter than 8 characters", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "test@example.com",
      password: "short",
    });

    expect(response.status).toBe(400);
  });

  it("trims whitespace around email before registration", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "  test@example.com  ",
      password: "somePassword123",
    });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe("test@example.com");
  });

  it("logs in a user provided correct credentials", async () => {
    await request(app).post("/api/auth/register").send({
      email: "test@login-example.com",
      password: "awesomePassword123!",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "test@login-example.com",
      password: "awesomePassword123!",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: expect.any(Number),
      email: "test@login-example.com",
      created_at: expect.any(String),
    });
  });

  it("rejects login with incorrect credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "test@login-example.com",
      password: "awesomeButWrongPassword123!",
    });

    expect(response.status).toBe(401);
  });

  it("rejects login with invalid input", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "testlogin-examplecom",
      password: 73123,
    });

    expect(response.status).toBe(400);
  });
});

describe("Session authentication", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;
  let agent: ReturnType<typeof request.agent>;

  beforeEach(async () => {
    db = new Database(":memory:");
    initializeSchema(db);
    app = createTestApp(db);
    agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({
        email: "session@example.com",
        password: "password123",
      })
      .expect(201);
  });

  afterEach(() => {
    db.close();
  });

  it("issues a session cookie after successful login", async () => {
    const response = await agent.post("/api/auth/login").send({
      email: "session@example.com",
      password: "password123",
    });

    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.headers["set-cookie"][0]).toContain("connect.sid=");
  });

  it("clears the session cookie after logout", async () => {
    const loginResponse = await agent.post("/api/auth/login").send({
      email: "session@example.com",
      password: "password123",
    });

    expect(loginResponse.status).toBe(200);

    const logoutResponse = await agent.post("/api/auth/logout");

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.message).toBe("Logged out successfully.");

    const cookies = logoutResponse.headers["set-cookie"];

    expect(cookies).toBeDefined();
    expect(cookies[0]).toContain("connect.sid=");
    expect(cookies[0]).toMatch(/Expires=/);
  });

  it("returns the current user when authenticated", async () => {
    await agent
      .post("/api/auth/login")
      .send({
        email: "session@example.com",
        password: "password123",
      })
      .expect(200);

    const response = await agent.get("/api/auth/me");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      email: "session@example.com",
    });
    expect(response.body).toHaveProperty("id");
    expect(response.body).toHaveProperty("created_at");
    expect(response.body).not.toHaveProperty("password");
  });
});

describe("Notes endpoints", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;
  let agent: ReturnType<typeof request.agent>;

  beforeEach(async () => {
    db = new Database(":memory:");
    initializeSchema(db);
    app = createTestApp(db);
    agent = request.agent(app);
    await agent
      .post("/api/auth/register")
      .send({
        email: "notes@example.com",
        password: "password123",
      })
      .expect(201);
    await agent
      .post("/api/auth/login")
      .send({
        email: "notes@example.com",
        password: "password123",
      })
      .expect(200);
  });

  afterEach(() => {
    db.close();
  });

  it("serves notes belonging only to the logged-in user", async () => {
    await agent
      .post("/api/notes")
      .send({
        title: "First user's note",
        content: "Private content",
        category: "Praca",
      })
      .expect(201);

    const secondAgent = request.agent(app);

    await secondAgent
      .post("/api/auth/register")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(201);

    await secondAgent
      .post("/api/auth/login")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(200);

    const response = await secondAgent.get("/api/notes");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("serves a single note belonging to the logged-in user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "My private note",
        content: "Some content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    const response = await agent.get(`/api/notes/${noteId}`);

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("My private note");
    expect(response.body.content).toBe("Some content");
    expect(response.body.category).toBe("Praca");
  });

  it("does not serve a note belonging to another user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Private note",
        content: "Secret content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    const secondAgent = request.agent(app);

    await secondAgent
      .post("/api/auth/register")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(201);

    await secondAgent
      .post("/api/auth/login")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(200);

    await secondAgent.get(`/api/notes/${noteId}`).expect(404);
  });

  it("inserts a new note into the notes table with assigned user id", async () => {
    const response = await agent.post("/api/notes").send({
      title: "My first note",
      content: "Some content",
      category: "Praca",
    });

    expect(response.status).toBe(201);

    const note = db
      .prepare("SELECT * FROM notes WHERE id = ?")
      .get(response.body.id) as
      | {
          id: number;
          user_id: number;
          title: string;
          content: string;
          category: string;
        }
      | undefined;

    expect(note).toBeDefined();
    expect(note?.user_id).toBeDefined();
    expect(note?.title).toBe("My first note");
    expect(note?.content).toBe("Some content");
    expect(note?.category).toBe("Praca");
  });

  it("rejects unauthenticated requests", async () => {
    const anonymousAgent = request.agent(app);

    await anonymousAgent.get("/api/notes").expect(401);

    await anonymousAgent
      .post("/api/notes")
      .send({
        title: "Unauthorized note",
        content: "This should not be created.",
        category: "Praca",
      })
      .expect(401);
  });

  it("deletes a note belonging to the logged-in user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Note to delete",
        content: "Some content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    await agent.delete(`/api/notes/${noteId}`).expect(204);

    const deletedNote = db
      .prepare("SELECT * FROM notes WHERE id = ?")
      .get(noteId);

    expect(deletedNote).toBeUndefined();
  });

  it("does not delete a note belonging to another user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Another user's note",
        content: "Private content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    const secondAgent = request.agent(app);

    await secondAgent
      .post("/api/auth/register")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(201);

    await secondAgent
      .post("/api/auth/login")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(200);

    await secondAgent.delete(`/api/notes/${noteId}`).expect(404);

    const existingNote = db
      .prepare("SELECT * FROM notes WHERE id = ?")
      .get(noteId);

    expect(existingNote).toBeDefined();
  });

  it("updates a note belonging to the logged-in user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Original title",
        content: "Original content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    const response = await agent
      .put(`/api/notes/${noteId}`)
      .send({
        title: "Updated title",
        content: "Updated content",
        category: "Inwestycje",
      })
      .expect(200);

    expect(response.body.title).toBe("Updated title");
    expect(response.body.content).toBe("Updated content");
    expect(response.body.category).toBe("Inwestycje");
  });

  it("does not update a note belonging to another user", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Original title",
        content: "Private content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    const secondAgent = request.agent(app);

    await secondAgent
      .post("/api/auth/register")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(201);

    await secondAgent
      .post("/api/auth/login")
      .send({
        email: "another@example.com",
        password: "password123",
      })
      .expect(200);

    await secondAgent
      .put(`/api/notes/${noteId}`)
      .send({
        title: "Hacked title",
        content: "Modified content",
        category: "Inne",
      })
      .expect(404);

    const existingNote = db
      .prepare("SELECT * FROM notes WHERE id = ?")
      .get(noteId) as
      | { title: string; content: string; category: string }
      | undefined;

    expect(existingNote?.title).toBe("Original title");
    expect(existingNote?.content).toBe("Private content");
    expect(existingNote?.category).toBe("Praca");
  });

  it("rejects invalid note update data", async () => {
    const createResponse = await agent
      .post("/api/notes")
      .send({
        title: "Original title",
        content: "Original content",
        category: "Praca",
      })
      .expect(201);

    const noteId = createResponse.body.id;

    await agent
      .put(`/api/notes/${noteId}`)
      .send({
        title: "   ",
        content: "Updated content",
        category: "Invalid category",
      })
      .expect(400);
  });
});
