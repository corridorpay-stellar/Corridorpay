import { Hono } from "hono";
import type { AppEnv } from "../types/hono.js";
import { listMarkets } from "../services/market-service.js";
export const marketRoutes = new Hono<AppEnv>();
marketRoutes.get("/markets", async (c) => c.json({ markets: await listMarkets() }));
