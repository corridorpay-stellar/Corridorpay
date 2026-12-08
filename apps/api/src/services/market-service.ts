import { MARKETS, type CountryCode, type MarketView } from "@corridorpay/shared";
import { getAnchorDomain } from "../markets/registry.js";
import { getEndpoints } from "./anchor-directory.js";
import { getSep38Info } from "../anchors/sep38.js";

export async function listMarkets(): Promise<MarketView[]> {
  return Promise.all(MARKETS.map(async (market) => {
    if (!getAnchorDomain(market.countryCode)) return { ...market, configured: false, availableMethods: [], mode: "unconfigured" as const, reason: "No anchor domain configured" };
    try {
      const endpoints = await getEndpoints(market.countryCode);
      const info = await getSep38Info(endpoints);
      const entry = info.assets.find((a) => a.asset === `iso4217:${market.currency}` && (!a.country_codes?.length || a.country_codes.includes(market.countryCode)));
      return { ...market, configured: Boolean(entry), availableMethods: entry?.buy_delivery_methods ?? [], mode: "live" as const, reason: entry ? undefined : "Anchor does not advertise this fiat currency" };
    } catch (error) {
      return { ...market, configured: false, availableMethods: [], mode: "unconfigured" as const, reason: error instanceof Error ? error.message : "Anchor discovery failed" };
    }
  }));
}
