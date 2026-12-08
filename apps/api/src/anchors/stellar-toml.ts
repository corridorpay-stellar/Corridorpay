import type { AnchorEndpoints } from "./types.js";

function value(toml: string, key: string): string | undefined {
  const match = toml.match(new RegExp(`^\\s*${key}\\s*=\\s*["']([^"']+)["']`, "m"));
  return match?.[1];
}

export async function discoverAnchorEndpoints(homeDomain: string): Promise<AnchorEndpoints> {
  const normalized = homeDomain.startsWith("https://") ? homeDomain : `https://${homeDomain}`;
  const url = new URL("/.well-known/stellar.toml", normalized);
  const response = await fetch(url, { headers: { accept: "text/plain" }, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`SEP-1 discovery failed (${response.status}) for ${homeDomain}`);
  const toml = await response.text();
  const webAuthEndpoint = value(toml, "WEB_AUTH_ENDPOINT");
  const sep24 = value(toml, "TRANSFER_SERVER_SEP0024");
  const sep38 = value(toml, "ANCHOR_QUOTE_SERVER");
  if (!webAuthEndpoint || !sep24 || !sep38) {
    throw new Error(`Anchor ${homeDomain} must publish WEB_AUTH_ENDPOINT, TRANSFER_SERVER_SEP0024 and ANCHOR_QUOTE_SERVER`);
  }
  return { homeDomain: normalized, webAuthEndpoint, sep24TransferServer: sep24.replace(/\/$/, ""), sep38QuoteServer: sep38.replace(/\/$/, "") };
}
