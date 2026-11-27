import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/client";
import { DUMMY_HASH, signToken, verifyPassword } from "../services/authService";

export const authRoutes = Router();

const loginBody = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(200),
});

// Simple brute-force guard: 5 wrong passwords per username+IP per 15 minutes.
// In memory, so it resets when the server restarts. Fine for now.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map<string, { count: number; resetAt: number }>();

function isBlocked(key: string): boolean {
  const f = fails.get(key);
  if (!f) return false;
  if (f.resetAt < Date.now()) {
    fails.delete(key);
    return false;
  }
  return f.count >= MAX_FAILS;
}

function recordFail(key: string) {
  const f = fails.get(key);
  if (!f || f.resetAt < Date.now()) {
    fails.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    f.count++;
  }
}

authRoutes.post("/login", async (req, res, next) => {
  try {
    const { username, password } = loginBody.parse(req.body);
    const uname = username.trim().toLowerCase();
    const key = `${req.ip}|${uname}`;

    if (isBlocked(key)) {
      res
        .status(429)
        .json({ error: "Too many attempts. Try again in a few minutes." });
      return;
    }

    const { rows } = await pool.query(
      `SELECT id, name, username, role, password_hash, active
         FROM users WHERE username = $1`,
      [uname],
    );
    const user = rows[0];
    const ok = await verifyPassword(
      password,
      user?.password_hash ?? DUMMY_HASH,
    );

    if (!user || !ok || !user.active) {
      recordFail(key);
      res.status(401).json({ error: "Wrong username or password" });
      return;
    }

    fails.delete(key);
    res.json({
      token: signToken(user),
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (e) {
    next(e);
  }
});
