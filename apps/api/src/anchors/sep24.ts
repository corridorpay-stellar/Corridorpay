import type { AnchorEndpoints, AnchorStatus, PayoutStartResult } from "./types.js";
import { anchorFetch } from "./http.js";

export async function startSep24Withdrawal(args: {
  endpoints: AnchorEndpoints; token: string; assetCode: string; assetIssuer?: string; destinationAsset: string; amount: string; account: string; quoteId: string; walletUrl: string; lang?: string;
}): Promise<PayoutStartResult> {
  const form = new URLSearchParams({
    asset_code: args.assetCode,
    amount: args.amount,
    account: args.account,
    quote_id: args.quoteId,
    destination_asset: args.destinationAsset,
    lang: args.lang ?? "en",
    wallet_name: "CorridorPay",
    wallet_url: args.walletUrl
  });
  if (args.assetIssuer) form.set("asset_issuer", args.assetIssuer);
  return anchorFetch<PayoutStartResult>(`${args.endpoints.sep24TransferServer}/transactions/withdraw/interactive`, {
    method: "POST",
    headers: { Authorization: `Bearer ${args.token}`, "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: form.toString()
  });
}

export async function getSep24Transaction(endpoints: AnchorEndpoints, token: string, id: string): Promise<AnchorStatus> {
  const url = new URL(`${endpoints.sep24TransferServer}/transaction`);
  url.searchParams.set("id", id);
  return anchorFetch(url.toString(), { headers: { Authorization: `Bearer ${token}`, accept: "application/json" } });
}
