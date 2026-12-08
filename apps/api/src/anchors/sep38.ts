import type { SourceAsset } from "@corridorpay/shared";
import { toSep38Asset } from "@corridorpay/shared";
import { env } from "../config/env.js";
import { anchorFetch } from "./http.js";
import type { AnchorEndpoints, Sep38Quote } from "./types.js";
import { assertStellarIssuer } from "../stellar/validation.js";

export interface Sep38Info {
  assets: Array<{
    asset: string;
    country_codes?: string[];
    buy_delivery_methods?: Array<{ name: string; description?: string }>;
  }>;
}

export async function getSep38Info(endpoints: AnchorEndpoints, token?: string): Promise<Sep38Info> {
  return anchorFetch<Sep38Info>(`${endpoints.sep38QuoteServer}/info`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
}

export async function requestSep38Quote(args: {
  endpoints: AnchorEndpoints; token: string; asset: SourceAsset; fiat: string; amount: string; countryCode: string; payoutMethod: string;
}): Promise<Sep38Quote> {
  if (!args.token) throw new Error("Complete SEP-10 authentication before requesting a firm quote");
  if (args.asset === "USDC" && env.STELLAR_USDC_ISSUER) assertStellarIssuer(env.STELLAR_USDC_ISSUER);
  if (args.asset === "EURC" && env.STELLAR_EURC_ISSUER) assertStellarIssuer(env.STELLAR_EURC_ISSUER);
  const sellAsset = toSep38Asset(args.asset, { usdc: env.STELLAR_USDC_ISSUER || undefined, eurc: env.STELLAR_EURC_ISSUER || undefined });
  const body = {
    sell_asset: sellAsset,
    buy_asset: `iso4217:${args.fiat}`,
    sell_amount: args.amount,
    buy_delivery_method: args.payoutMethod,
    country_code: args.countryCode,
    context: "sep24"
  };
  return anchorFetch<Sep38Quote>(`${args.endpoints.sep38QuoteServer}/quote`, {
    method: "POST",
    headers: { Authorization: `Bearer ${args.token}`, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body)
  });
}
