import { anchorFetch } from "./http.js";
import type { AnchorEndpoints } from "./types.js";

export async function createSep10Challenge(endpoints: AnchorEndpoints, account: string) {
  const url = new URL(endpoints.webAuthEndpoint);
  url.searchParams.set("account", account);
  url.searchParams.set("home_domain", new URL(endpoints.homeDomain).host);
  return anchorFetch<{ transaction: string; network_passphrase?: string }>(url.toString(), { method: "GET", headers: { accept: "application/json" } });
}

export async function exchangeSep10Challenge(endpoints: AnchorEndpoints, signedTransaction: string) {
  const form = new URLSearchParams({ transaction: signedTransaction });
  return anchorFetch<{ token: string }>(endpoints.webAuthEndpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: form.toString()
  });
}
