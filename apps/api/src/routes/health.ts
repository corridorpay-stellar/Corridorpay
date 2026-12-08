import { Hono } from "hono";
import type { AppEnv } from "../types/hono.js";
export const healthRoutes = new Hono<AppEnv>();
healthRoutes.get("/health", (c) => c.json({ ok: true, service: "corridorpay-api", timestamp: new Date().toISOString() }));
