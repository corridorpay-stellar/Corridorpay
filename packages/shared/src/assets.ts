export const SOURCE_ASSETS = ["XLM", "USDC", "EURC"] as const;
export type SourceAsset = (typeof SOURCE_ASSETS)[number];

export interface StellarAssetConfig {
  code: SourceAsset;
  issuer?: string;
  sep38Asset: string;
}

export function toSep38Asset(code: SourceAsset, issuers: { usdc?: string; eurc?: string }): string {
  if (code === "XLM") return "stellar:native";
  const issuer = code === "USDC" ? issuers.usdc : issuers.eurc;
  if (!issuer) throw new Error(`${code} issuer is not configured for this Stellar network`);
  return `stellar:${code}:${issuer}`;
}
