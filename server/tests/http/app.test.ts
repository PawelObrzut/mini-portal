import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";

import createApp from "#/app.js";
import { initializeSchema } from "#/db/schema.js";

// ! test-only-secret
process.env.SESSION_SECRET = "test-only-session-secret";

describe("Express application", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = new Database(":memory:");
    initializeSchema(db);
    app = createApp(db);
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

  beforeEach(() => {
    db = new Database(":memory:");
    initializeSchema(db);
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("issues a session cookie after successful login", async () => {
    await request(app).post("/api/auth/register").send({
      email: "session@example.com",
      password: "password123",
    });

    const agent = request.agent(app);

    const response = await agent.post("/api/auth/login").send({
      email: "session@example.com",
      password: "password123",
    });

    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.headers["set-cookie"][0]).toContain("connect.sid=");
  });

  it("clears the session cookie after logout", async () => {
    await request(app).post("/api/auth/register").send({
      email: "logout@example.com",
      password: "password123",
    });

    const agent = request.agent(app);

    const loginResponse = await agent.post("/api/auth/login").send({
      email: "logout@example.com",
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
});
