import { Hono } from "hono";
import type { AppEnv } from "../types/hono.js";
import { startPayoutSchema } from "@corridorpay/shared";
import { startPayout, getPayoutStatus } from "../services/payout-service.js";
import { assertStellarPublicKey } from "../stellar/validation.js";

export const payoutRoutes = new Hono<AppEnv>();
payoutRoutes.post("/payouts", async (c) => {
  const body = startPayoutSchema.parse(await c.req.json());
  assertStellarPublicKey(body.account);
  const result = await startPayout(body);
  return c.json(result, 201);
});
payoutRoutes.get("/payouts/:publicId", async (c) => {
  const account = c.req.query("account") ?? "";
  const token = c.req.header("authorization")?.replace(/^Bearer\s+/i, "");
  const result = await getPayoutStatus(c.req.param("publicId"), account, token);
  return c.json(result);
});
