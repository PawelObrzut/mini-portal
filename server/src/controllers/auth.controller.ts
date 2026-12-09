import type { Request, Response } from "express";
import type Database from "better-sqlite3";
import { registerSchema, loginSchema } from "#/schemas/auth.schema.js";

import {
  loginUser,
  registerUser,
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
  getUserById
} from "#/services/auth.service.js";

export const register = (db: Database.Database) => {
  return async (req: Request, res: Response) => {
    try {
      const validation = registerSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          error: "Invalid registration data.",
        });
        return;
      }

      const { email, password } = validation.data;
      const user = await registerUser(db, email, password);

      res.status(201).json(user);
    } catch (error) {
      if (error instanceof EmailAlreadyRegisteredError) {
        res.status(409).json({
          error: "Email is already registered.",
        });
        return;
      }

      res.status(500).json({
        error: "Internal server error.",
      });
    }
  };
};

export const login = (db: Database.Database) => {
  return async (req: Request, res: Response) => {
    try {
      const validation = loginSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          error: "Invalid login data.",
        });
        return;
      }

      const { email, password } = validation.data;
      const user = await loginUser(db, email, password);

      req.session.regenerate((error: Error | null) => {
        if (error) {
          res.status(500).json({
            error: "Internal server error.",
          });
          return;
        }
        req.session.userId = user.id;

        res.status(200).json(user);
      });
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        res.status(401).json({
          error: "Invalid email or password",
        });
        return;
      }

      res.status(500).json({
        error: "Internal server error.",
      });
    }
  };
};

export const logout = (req: Request, res: Response) => {
  req.session.destroy((error: Error | null) => {
    if (error) {
      res.status(500).json({
        error: "Internal server error.",
      });
      return;
    }

    res.clearCookie("connect.sid");
    res.status(200).json({
      message: "Logged out successfully.",
    });
  });
};

export const getCurrentUser = (db: Database.Database) => {
  return (req: Request, res: Response) => {
    const userId = req.session.userId;

    if (!userId) {
      res.status(401).json({
        error: "Not authenticated.",
      });
      return;
    }

    const user = getUserById(db, userId);

    if (!user) {
      req.session.destroy(() => {});
      res.status(401).json({
        error: "Not authenticated.",
      });
      return;
    }

    res.status(200).json(user);
  };
};
