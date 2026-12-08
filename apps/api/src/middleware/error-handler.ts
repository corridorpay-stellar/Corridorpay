import type { ErrorHandler } from "hono";
import { logger } from "../config/logger.js";
import type { AppEnv } from "../types/hono.js";

export const onError: ErrorHandler<AppEnv> = (error, c) => {
  logger.error({ err: error, requestId: c.get("requestId") }, "request failed");
  const status = "status" in error && typeof error.status === "number" ? error.status : 500;
  return c.json({ error: status >= 500 ? "Internal server error" : error.message, requestId: c.get("requestId") }, status as 400 | 401 | 403 | 404 | 409 | 422 | 500);
};
