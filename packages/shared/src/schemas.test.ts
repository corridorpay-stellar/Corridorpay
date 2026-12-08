import { describe, expect, it } from "vitest";
import { quoteRequestSchema } from "./schemas.js";

describe("quoteRequestSchema", () => {
  it("accepts a positive XLM payout request", () => {
    const parsed = quoteRequestSchema.safeParse({ countryCode: "NG", sourceAsset: "XLM", amount: "10.5", payoutMethod: "bank_transfer", account: "G".padEnd(56, "A") });
    expect(parsed.success).toBe(true);
  });
  it("rejects non-positive amounts", () => {
    const parsed = quoteRequestSchema.safeParse({ countryCode: "KE", sourceAsset: "USDC", amount: "0", payoutMethod: "mobile_money", account: "G".padEnd(56, "A") });
    expect(parsed.success).toBe(false);
  });
});
