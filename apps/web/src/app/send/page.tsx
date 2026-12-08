import { PayoutConsole } from "../../components/payout-console";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";

export default function SendPage() {
  return <main className="shell">
    <SiteHeader />
    <section className="page-intro">
      <p className="eyebrow">PAYMENT WORKSPACE</p>
      <h1>Send a payout</h1>
      <p>Connect Freighter, authenticate with the payout provider, review a firm quote and follow the withdrawal through to settlement.</p>
    </section>
    <PayoutConsole />
    <SiteFooter />
  </main>;
}
