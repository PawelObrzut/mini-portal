import type { RequestHandler } from "express";

const requireAuth: RequestHandler = (req, res, next) => {
  if (typeof req.session.userId !== "number") {
    res.status(401).json({
      error: "Authentication required."
    });
    return;
  }
  next();
}

export default requireAuth;