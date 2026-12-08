import { Hono } from "hono";
import type { AppEnv } from "../types/hono.js";
import { quoteRequestSchema } from "@corridorpay/shared";
import { createQuote } from "../services/quote-service.js";
import { assertStellarPublicKey } from "../stellar/validation.js";
export const quoteRoutes = new Hono<AppEnv>();
quoteRoutes.post("/quotes", async (c) => {
  const body = quoteRequestSchema.parse(await c.req.json());
  assertStellarPublicKey(body.account);
  const authToken = c.req.header("authorization")?.replace(/^Bearer\s+/i, "") || "";
  const result = await createQuote({ ...body, anchorToken: authToken });
  return c.json(result);
});
