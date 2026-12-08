import { Hono } from "hono";
import type { AppEnv } from "../types/hono.js";
import { authChallengeSchema, authCompleteSchema } from "@corridorpay/shared";
import { getEndpoints } from "../services/anchor-directory.js";
import { createSep10Challenge, exchangeSep10Challenge } from "../anchors/sep10.js";
import { env } from "../config/env.js";
import { assertStellarPublicKey } from "../stellar/validation.js";

export const authRoutes = new Hono<AppEnv>();
authRoutes.post("/auth/sep10/challenge", async (c) => {
  const body = authChallengeSchema.parse(await c.req.json());
  assertStellarPublicKey(body.account);
  const endpoints = await getEndpoints(body.countryCode);
  const challenge = await createSep10Challenge(endpoints, body.account);
  return c.json({ ...challenge, networkPassphrase: challenge.network_passphrase ?? env.STELLAR_NETWORK_PASSPHRASE });
});
authRoutes.post("/auth/sep10/complete", async (c) => {
  const body = authCompleteSchema.parse(await c.req.json());
  const endpoints = await getEndpoints(body.countryCode);
  const result = await exchangeSep10Challenge(endpoints, body.signedTransaction);
  if (!result.token) return c.json({ error: "Anchor did not return a SEP-10 token" }, 502);
  return c.json({ token: result.token });
});
