import type { CountryCode, SourceAsset } from "@corridorpay/shared";

export interface AnchorEndpoints {
  homeDomain: string;
  webAuthEndpoint: string;
  sep24TransferServer: string;
  sep38QuoteServer: string;
}
export interface Sep38Quote {
  id: string;
  expires_at: string;
  total_price?: string;
  price: string;
  sell_asset: string;
  sell_amount: string;
  buy_asset: string;
  buy_amount: string;
  fee?: { total?: string; asset?: string; details?: Array<{ name: string; amount?: string; description?: string }> };
}
export interface PayoutStartResult { id: string; url: string; type?: string }
export interface AnchorStatus {
  id: string;
  kind?: string;
  status: string;
  amount_in?: string;
  amount_out?: string;
  amount_fee?: string;
  started_at?: string;
  completed_at?: string;
  transaction?: string;
  message?: string;
  asset_code?: string;
  asset_issuer?: string;
  withdraw_anchor_account?: string;
  withdraw_memo?: string;
  withdraw_memo_type?: string;
  amount_in_asset?: string;
  amount_out_asset?: string;
}
export interface QuoteInput {
  countryCode: CountryCode;
  sourceAsset: SourceAsset;
  amount: string;
  payoutMethod: string;
  account: string;
  anchorToken: string;
}
