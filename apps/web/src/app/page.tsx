import Link from "next/link";
import { MARKETS } from "@corridorpay/shared";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

const FEATURES = [
  { title: "Pay with digital dollars", copy: "Connect Freighter and pay with XLM, Stellar USDC or Stellar EURC. Your secret key never leaves the wallet." },
  { title: "Local-currency delivery", copy: "Request a payout in NGN, GHS, KES or ZAR using the delivery methods the anchor actually supports." },
  { title: "Auditable settlement", copy: "Each payout can be recorded in the non-custodial Soroban registry for status and audit trails." },
];

export default function HomePage() {
  return <main className="shell">
    <SiteHeader />
    <section className="hero">
      <p className="eyebrow">BORDERLESS VALUE · LOCAL PAYOUTS</p>
      <h1>Digital dollars in.<br/><span>Local currency out.</span></h1>
      <p className="hero-copy">Move value with Stellar. Pay using XLM, USDC or EURC and request a local-currency payout in four African markets.</p>
      <div className="hero-actions">
        <Link className="primary-button hero-cta" href="/send">Start a payout</Link>
        <Link className="secondary-button hero-cta" href="/how-it-works">See how it works</Link>
      </div>
    </section>
    <section className="landing-section">
      <h2 className="section-title">Built for real corridors, not a black box</h2>
      <div className="card-grid">
        {FEATURES.map((feature) => <article className="feature-card" key={feature.title}>
          <span className="card-icon">↗</span>
          <h3>{feature.title}</h3>
          <p>{feature.copy}</p>
        </article>)}
      </div>
    </section>
    <section className="landing-section">
      <h2 className="section-title">Corridors at a glance</h2>
      <div className="card-grid">
        {MARKETS.map((market) => <article className="feature-card" key={market.countryCode}>
          <p className="eyebrow">{market.currency}</p>
          <h3>{market.countryName}</h3>
          <p>{market.currencyName} · {market.defaultMethods.map((method) => method.replaceAll("_", " ")).join(" / ")}</p>
        </article>)}
      </div>
      <Link className="text-link" href="/markets">View corridor details →</Link>
    </section>
    <section className="cta-banner">
      <div><h2>Ready to send?</h2><p>Connect a wallet, get a quote from a configured anchor and follow a live payout end to end.</p></div>
      <Link className="primary-button hero-cta" href="/send">Open payout workspace</Link>
    </section>
    <SiteFooter />
  </main>;
}
