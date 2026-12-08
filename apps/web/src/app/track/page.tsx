"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { api } from "../../lib/api";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";

type StatusResult = {
  payout: { sourceAsset: string; sourceAmount: string };
  anchor: { status: string; message?: string; amount_out?: string; amount_in?: string; withdraw_anchor_account?: string; withdraw_memo?: string; withdraw_memo_type?: string };
};

export default function TrackPage() {
  const [publicId, setPublicId] = useState("");
  const [account, setAccount] = useState("");
  const [token, setToken] = useState("");
  const [result, setResult] = useState<StatusResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try {
      setResult(await api.status(publicId.trim(), account.trim(), token.trim() || undefined));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load payout status"); }
    finally { setBusy(false); }
  }

  return <main className="shell">
    <SiteHeader />
    <section className="page-intro">
      <p className="eyebrow">PAYOUT STATUS</p>
      <h1>Track a payout</h1>
      <p>Look up the latest anchor status using the payment reference and the Stellar account that created it.</p>
    </section>
    <section className="panel track-panel">
      <form onSubmit={handleSubmit}>
        <div className="field"><label htmlFor="public-id">Payout reference</label><input id="public-id" value={publicId} onChange={(e) => setPublicId(e.target.value)} placeholder="Payout public ID" required /></div>
        <div className="field"><label htmlFor="track-account">Stellar account</label><input id="track-account" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="G… public key" required /></div>
        <div className="field"><label htmlFor="track-token">Anchor session token (optional)</label><input id="track-token" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Only if the anchor requires it" /></div>
        <button className="primary-button" type="submit" disabled={busy || !publicId.trim() || !account.trim()}>{busy ? "Checking…" : "Check status"}</button>
      </form>
      {error && <div className="notice error" role="alert">{error}</div>}
      {result && <div className="quote-card">
        <div className="quote-top"><span>PAYOUT STATUS · SEP-24</span><span>{result.anchor.status}</span></div>
        <div className="status-row"><span>Amount requested</span><strong>{result.payout.sourceAmount} {result.payout.sourceAsset}</strong></div>
        {result.anchor.amount_in && <div className="status-row"><span>Amount to send</span><strong>{result.anchor.amount_in} {result.payout.sourceAsset}</strong></div>}
        {result.anchor.amount_out && <div className="status-row"><span>Local amount out</span><strong>{result.anchor.amount_out}</strong></div>}
        {result.anchor.message && <div className="notice">{result.anchor.message}</div>}
        {result.anchor.withdraw_anchor_account && <div className="status-row"><span>Anchor Stellar address</span><strong style={{ overflowWrap: "anywhere", textAlign: "right" }}>{result.anchor.withdraw_anchor_account}</strong></div>}
        {result.anchor.withdraw_memo && <div className="status-row"><span>Required memo ({result.anchor.withdraw_memo_type ?? "unspecified"})</span><strong>{result.anchor.withdraw_memo}</strong></div>}
      </div>}
      <div className="notice">Status is owned by the payout provider and may take time to update after the hosted flow completes.</div>
    </section>
    <Link className="text-link" href="/send">Need a new payout? Open the workspace →</Link>
    <SiteFooter />
  </main>;
}
