import { describe, it, expect } from "vitest";

import { registerSchema } from "#/schemas/auth.schema.js";

describe("Registration schema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "someLamePassword123!",
    });

    expect(result.success).toBe(true);
  });

  it("trims whitespace around email", () => {
    const result = registerSchema.safeParse({
      email: "  test@example.com  ",
      password: "someLamePassword123!",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.email).toBe("test@example.com");
    }
  });

  it("rejects invalid email addresses", () => {
    const result = registerSchema.safeParse({
      email: "whatever",
      password: "someLamePassword123!",
    });

    expect(result.success).toBe(false);
  });

  it("rejects passwords shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-string passwords", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: 12345678,
    });

    expect(result.success).toBe(false);
  });
});