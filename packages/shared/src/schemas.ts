import { z } from "zod";

export const countryCodeSchema = z.enum(["NG", "GH", "KE", "ZA"]);
export const sourceAssetSchema = z.enum(["XLM", "USDC", "EURC"]);
export const quoteRequestSchema = z.object({
  countryCode: countryCodeSchema,
  sourceAsset: sourceAssetSchema,
  amount: z.string().regex(/^\d+(\.\d{1,7})?$/).refine((v) => Number(v) > 0, "Amount must be greater than zero"),
  payoutMethod: z.string().min(1).max(80),
  account: z.string().min(56).max(56)
});
export const authChallengeSchema = z.object({ countryCode: countryCodeSchema, account: z.string().min(56).max(56) });
export const authCompleteSchema = z.object({ countryCode: countryCodeSchema, signedTransaction: z.string().min(10) });
export const startPayoutSchema = quoteRequestSchema.extend({
  quoteId: z.string().min(1).max(160),
  anchorToken: z.string().min(10),
  lang: z.string().default("en")
});
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type StartPayoutRequest = z.infer<typeof startPayoutSchema>;
