import { createMiddleware } from "hono/factory";
import { randomUUID } from "node:crypto";
import type { AppEnv } from "../types/hono.js";

export const requestId = createMiddleware<AppEnv>(async (c, next) => {
  const id = c.req.header("x-request-id")?.slice(0, 100) || randomUUID();
  c.set("requestId", id);
  c.header("x-request-id", id);
  await next();
});
