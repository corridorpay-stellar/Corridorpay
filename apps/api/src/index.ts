import { Hono } from "hono";
import type { AppEnv } from "./types/hono.js";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { requestId } from "./middleware/request-id.js";
import { onError } from "./middleware/error-handler.js";
import { healthRoutes } from "./routes/health.js";
import { marketRoutes } from "./routes/markets.js";
import { authRoutes } from "./routes/auth.js";
import { quoteRoutes } from "./routes/quotes.js";
import { payoutRoutes } from "./routes/payouts.js";

const app = new Hono<AppEnv>();
app.use("*", requestId);
app.use("*", honoLogger());
app.use("/v1/*", cors({ origin: env.CORS_ORIGIN.split(",").map((v) => v.trim()), allowHeaders: ["Content-Type", "Authorization", "X-Request-ID"], allowMethods: ["GET", "POST", "OPTIONS"], exposeHeaders: ["X-Request-ID"] }));
app.onError(onError);
app.route("/", healthRoutes);
app.route("/v1", marketRoutes);
app.route("/v1", authRoutes);
app.route("/v1", quoteRoutes);
app.route("/v1", payoutRoutes);

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "CorridorPay API listening");
});
