import Link from "next/link";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";

const STEPS = [
  { name: "Connect a wallet", detail: "Freighter supplies the Stellar public key. CorridorPay never requests a secret key or recovery phrase.", standard: "Freighter API" },
  { name: "Authenticate", detail: "The browser signs the anchor's SEP-10 challenge. The private key stays in the wallet.", standard: "SEP-10" },
  { name: "Get a firm quote", detail: "Request a quote from Stellar asset to local currency using the delivery method the anchor publishes.", standard: "SEP-38" },
  { name: "Complete the hosted flow", detail: "The anchor handles KYC and payout details on its own page, then supplies withdrawal instructions.", standard: "SEP-24" },
  { name: "Record settlement", detail: "A non-custodial Soroban registry stores the payout state for audit and reconciliation.", standard: "Soroban" },
];

export default function HowItWorksPage() {
  return <main className="shell">
    <SiteHeader />
    <section className="page-intro">
      <p className="eyebrow">THE PAYOUT FLOW</p>
      <h1>How it works</h1>
      <p>Five steps from a Stellar wallet to a local-currency payout. CorridorPay orchestrates the flow but never takes custody of funds.</p>
    </section>
    <section className="steps">
      {STEPS.map((step) => <article className="step-card" key={step.name}>
        <div><h2>{step.name}</h2><p>{step.detail}</p></div>
        <span className="step-tag">{step.standard}</span>
      </article>)}
    </section>
    <section className="landing-section">
      <h2 className="section-title">Who owns what</h2>
      <div className="card-grid">
        <article className="feature-card"><h3>The anchor quotes</h3><p>Rates, fees, supported assets and delivery methods come from the configured provider, not from CorridorPay.</p></article>
        <article className="feature-card"><h3>The anchor settles</h3><p>Local payout and status updates are owned by the provider. Nothing is marked paid from a browser redirect.</p></article>
        <article className="feature-card"><h3>Non-custodial by design</h3><p>The Soroban registry is an audit/status registry, not an escrow or treasury.</p></article>
      </div>
    </section>
    <div className="cta-banner">
      <div><h2>Open the workspace</h2><p>Connect a wallet and start a payout through a configured anchor.</p></div>
      <Link className="primary-button hero-cta" href="/send">Send a payout</Link>
    </div>
    <SiteFooter />
  </main>;
}
