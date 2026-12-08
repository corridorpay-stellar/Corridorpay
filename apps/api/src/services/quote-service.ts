import { MARKETS, type CountryCode } from "@corridorpay/shared";
import { getEndpoints } from "./anchor-directory.js";
import { getSep38Info, requestSep38Quote } from "../anchors/sep38.js";
import type { QuoteInput, Sep38Quote } from "../anchors/types.js";

export async function createQuote(input: QuoteInput): Promise<{ quote: Sep38Quote }> {
  const market = MARKETS.find((item) => item.countryCode === input.countryCode)!;
  const endpoints = await getEndpoints(input.countryCode);
  const info = await getSep38Info(endpoints, input.anchorToken);
  const fiat = info.assets.find((asset) => asset.asset === `iso4217:${market.currency}` && (!asset.country_codes?.length || asset.country_codes.includes(input.countryCode)));
  if (!fiat) throw new Error(`Anchor does not offer ${market.currency} payouts for ${input.countryCode}`);
  const method = fiat.buy_delivery_methods?.find((entry) => entry.name === input.payoutMethod);
  if (!method) throw new Error("Selected payout method is not currently offered by the anchor");
  const quote = await requestSep38Quote({
    endpoints, token: input.anchorToken, asset: input.sourceAsset, fiat: market.currency,
    amount: input.amount, countryCode: input.countryCode, payoutMethod: method.name
  });
  if (Date.parse(quote.expires_at) <= Date.now()) throw new Error("Anchor returned an expired quote");
  return { quote };
}
