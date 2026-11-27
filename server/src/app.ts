import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { authRoutes } from "./routes/auth.routes";
import { syncRoutes } from "./routes/sync.routes";
import { requireAuth } from "./middleware/auth";
import { errorHandler } from "./middleware/error";

export const app = express();

app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes); // public: login
app.use("/api", requireAuth, syncRoutes); // everything else needs a valid token

app.use(errorHandler);
