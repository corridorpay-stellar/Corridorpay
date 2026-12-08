const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/v1${path}`, { ...init, headers: { "content-type": "application/json", ...init?.headers } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `API error (${response.status})`);
  return body as T;
}

export const api = {
  markets: () => request<{ markets: import("@corridorpay/shared").MarketView[] }>("/markets"),
  challenge: (countryCode: string, account: string) => request<{ transaction: string; networkPassphrase: string }>("/auth/sep10/challenge", { method: "POST", body: JSON.stringify({ countryCode, account }) }),
  completeAuth: (countryCode: string, signedTransaction: string) => request<{ token: string }>("/auth/sep10/complete", { method: "POST", body: JSON.stringify({ signedTransaction, countryCode }) }),
  quote: (payload: Record<string, unknown>, token: string) => request<{ quote: import("../types").Sep38Quote }>("/quotes", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }),
  start: (payload: Record<string, unknown>) => request<{ publicId: string; anchorTransactionId: string; anchorUrl: string; sourceAsset: "XLM" | "USDC" | "EURC"; sourceAmount: string }>("/payouts", { method: "POST", body: JSON.stringify(payload) }),
  status: (publicId: string, account: string, token?: string) => request<{ payout: { sourceAsset: "XLM" | "USDC" | "EURC"; sourceAmount: string }; anchor: { status: string; message?: string; amount_out?: string; amount_in?: string; withdraw_anchor_account?: string; withdraw_memo?: string; withdraw_memo_type?: string } }>(`/payouts/${publicId}?account=${encodeURIComponent(account)}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
};
