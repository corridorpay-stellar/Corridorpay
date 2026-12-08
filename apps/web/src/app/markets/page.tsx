"use client";
import { useEffect, useState } from "react";
import { MARKETS, type MarketView } from "@corridorpay/shared";
import { api } from "../../lib/api";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";

const PREVIEW: MarketView[] = MARKETS.map((market) => ({
  ...market,
  configured: false,
  availableMethods: market.defaultMethods.map((name) => ({ name })),
  mode: "unconfigured",
}));

export default function MarketsPage() {
  const [markets, setMarkets] = useState<MarketView[]>(PREVIEW);
  const [error, setError] = useState("");

  useEffect(() => {
    api.markets().then(({ markets: next }) => setMarkets(next)).catch((e) => setError(e instanceof Error ? e.message : "Could not load live corridor data"));
  }, []);

  return <main className="shell">
    <SiteHeader />
    <section className="page-intro">
      <p className="eyebrow">COUNTRIES & CURRENCIES</p>
      <h1>Payout corridors</h1>
      <p>Delivery methods come from the anchor's SEP-38 /info response. Corridors are only enabled when a live provider supports the country, asset and method.</p>
    </section>
    {error && <div className="notice" role="status">Showing corridor preview. Live provider data is unavailable: {error}</div>}
    <div className="market-grid">
      {markets.map((market) => <article className="market-card" key={market.countryCode}>
        <div className="market-card-head">
          <div><p className="eyebrow">{market.countryCode} · {market.currency}</p><h2>{market.countryName}</h2></div>
          <span className={`badge badge-${market.mode}`}>{market.mode}</span>
        </div>
        <p className="quote-detail">{market.currencyName} · {market.configured ? "Provider configured" : "Provider not configured"}</p>
        <h3>Delivery methods</h3>
        <div className="method-list">
          {market.availableMethods.length ? market.availableMethods.map((method) => <span className="method-chip" key={method.name}>{method.name.replaceAll("_", " ")}</span>) : <span className="quote-detail">No methods published by the provider.</span>}
        </div>
        {market.reason && <p className="field-hint">{market.reason}</p>}
      </article>)}
    </div>
    <div className="notice">Delivery methods are published by the configured anchor. Corridors without a provider domain are unavailable until one is configured.</div>
    <SiteFooter />
  </main>;
}
