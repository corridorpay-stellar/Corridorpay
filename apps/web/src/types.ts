export interface Sep38Quote {
  id: string;
  expires_at: string;
  total_price?: string;
  price: string;
  sell_asset: string;
  sell_amount: string;
  buy_asset: string;
  buy_amount: string;
  fee?: { total?: string; asset?: string; details?: Array<{ name: string; amount?: string }> };
}
