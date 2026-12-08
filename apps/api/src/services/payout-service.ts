import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { MARKETS, type CountryCode, type SourceAsset } from "@corridorpay/shared";
import { env } from "../config/env.js";
import { db } from "../db/client.js";
import { payouts } from "../db/schema.js";
import { enqueuePayoutEvent } from "../queue/payout-queue.js";
import { getEndpoints } from "./anchor-directory.js";
import { startSep24Withdrawal, getSep24Transaction } from "../anchors/sep24.js";

const assets: Record<SourceAsset, { code: string; issuer?: string }> = {
  XLM: { code: "native" },
  USDC: { code: "USDC", issuer: env.STELLAR_USDC_ISSUER || undefined },
  EURC: { code: "EURC", issuer: env.STELLAR_EURC_ISSUER || undefined }
};

export async function startPayout(input: {
  countryCode: CountryCode; sourceAsset: SourceAsset; amount: string; payoutMethod: string;
  account: string; quoteId: string; anchorToken: string; lang?: string;
}) {
  const market = MARKETS.find((item) => item.countryCode === input.countryCode)!;
  const publicId = randomUUID();
  const endpoints = await getEndpoints(input.countryCode);
  const asset = assets[input.sourceAsset];
  if (input.sourceAsset !== "XLM" && !asset.issuer) throw new Error(`${input.sourceAsset} issuer is not configured for this network`);
  const started = await startSep24Withdrawal({
    endpoints, token: input.anchorToken, assetCode: asset.code, assetIssuer: asset.issuer,
    destinationAsset: `iso4217:${market.currency}`, amount: input.amount, account: input.account, quoteId: input.quoteId,
    walletUrl: env.APP_URL, lang: input.lang
  });
  if (!started.id || !started.url) throw new Error("Anchor did not return a valid SEP-24 transaction id and URL");
  await db.insert(payouts).values({
    publicId, stellarAccount: input.account, countryCode: input.countryCode, fiatCurrency: market.currency,
    sourceAsset: input.sourceAsset, sourceAmount: input.amount, payoutMethod: input.payoutMethod,
    quoteId: input.quoteId, anchorDomain: endpoints.homeDomain, anchorTransactionId: started.id,
    anchorUrl: started.url, anchorStatus: "pending_user_action", metadata: {}
  });
  return { publicId, anchorTransactionId: started.id, anchorUrl: started.url, sourceAsset: input.sourceAsset, sourceAmount: input.amount };
}

export async function getPayoutStatus(publicId: string, account: string, anchorToken?: string) {
  const [row] = await db.select().from(payouts).where(eq(payouts.publicId, publicId)).limit(1);
  if (!row || row.stellarAccount !== account) throw new Error("Payout not found");
  if (!anchorToken) throw new Error("Anchor session is required to fetch live payout status");
  const endpoints = await getEndpoints(row.countryCode as CountryCode);
  const anchorStatus = await getSep24Transaction(endpoints, anchorToken, row.anchorTransactionId!);
  await db.update(payouts).set({ anchorStatus: anchorStatus.status, updatedAt: new Date(), metadata: { ...row.metadata, lastAnchorStatus: anchorStatus.status } }).where(eq(payouts.publicId, publicId));
  if (row.anchorStatus !== anchorStatus.status) {
    await enqueuePayoutEvent(publicId, anchorStatus.status, { completedAt: anchorStatus.completed_at ?? null });
  }
  return { payout: row, anchor: anchorStatus };
}
