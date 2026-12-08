import type { CountryCode } from "@corridorpay/shared";
import { getAnchorDomain } from "../markets/registry.js";
import { discoverAnchorEndpoints } from "../anchors/stellar-toml.js";
import type { AnchorEndpoints } from "../anchors/types.js";

const cache = new Map<string, { value: AnchorEndpoints; expiresAt: number }>();
export async function getEndpoints(country: CountryCode): Promise<AnchorEndpoints> {
  const domain = getAnchorDomain(country);
  if (!domain) throw new Error(`No live anchor domain configured for ${country}`);
  const cached = cache.get(country);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const value = await discoverAnchorEndpoints(domain);
  cache.set(country, { value, expiresAt: Date.now() + 5 * 60_000 });
  return value;
}
