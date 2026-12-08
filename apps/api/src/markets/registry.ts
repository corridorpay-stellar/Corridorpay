import { MARKETS, type CountryCode, type MarketView } from "@corridorpay/shared";
import { env } from "../config/env.js";

const domainByCountry: Record<CountryCode, string> = {
  NG: env.ANCHOR_NG_DOMAIN,
  GH: env.ANCHOR_GH_DOMAIN,
  KE: env.ANCHOR_KE_DOMAIN,
  ZA: env.ANCHOR_ZA_DOMAIN
};

export function getAnchorDomain(countryCode: CountryCode): string | undefined {
  const value = domainByCountry[countryCode]?.trim();
  return value ? value.replace(/\/$/, "") : undefined;
}

export function getConfiguredMarkets(): MarketView[] {
  return MARKETS.map((market) => {
    const domain = getAnchorDomain(market.countryCode);
    return {
      ...market,
      configured: Boolean(domain),
      availableMethods: [],
      mode: domain ? "live" : "unconfigured",
      reason: domain ? undefined : "No anchor domain configured for this corridor"
    };
  });
}
