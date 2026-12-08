import type { Request, Response } from "express";
import type Database from "better-sqlite3";

import {
  registerUser,
  EmailAlreadyRegisteredError,
} from "#/services/auth.service.js";

export const register = (db: Database.Database) => {
  return async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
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
