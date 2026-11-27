import type { RequestHandler } from "express";
import { pool } from "../db/client";
import { verifyToken } from "../services/authService";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: "owner" | "cashier";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    const claims = token ? verifyToken(token) : null;
    if (!claims) {
      res.status(401).json({ error: "Please log in" });
      return;
    }

    // Look the user up every time so deactivating someone takes effect immediately.
    const { rows } = await pool.query(
      "SELECT id, name, username, role FROM users WHERE id = $1 AND active = true",
      [claims.sub],
    );
    if (!rows[0]) {
      res.status(401).json({ error: "This account is disabled" });
      return;
    }

    req.user = rows[0];
    next();
  } catch (e) {
    next(e);
  }
};
