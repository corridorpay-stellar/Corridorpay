"use client";
import { useEffect, useMemo, useState } from "react";
import { MARKETS, SOURCE_ASSETS, type CountryCode, type MarketView, type SourceAsset } from "@corridorpay/shared";
import { api } from "../lib/api";
import { connectFreighter, signSep10Challenge } from "../lib/wallet";
import type { Sep38Quote } from "../types";
import { submitWithdrawalPayment } from "../lib/stellar-payment";

export function PayoutConsole() {
  const [markets, setMarkets] = useState<MarketView[]>([]);
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [sourceAsset, setSourceAsset] = useState<SourceAsset>("USDC");
  const [amount, setAmount] = useState("25");
  const [payoutMethod, setPayoutMethod] = useState("bank_transfer");
  const [account, setAccount] = useState("");
  const [anchorToken, setAnchorToken] = useState("");
  const [quote, setQuote] = useState<Sep38Quote | null>(null);
  const [payout, setPayout] = useState<{ publicId: string; anchorTransactionId: string; anchorUrl: string; sourceAsset: SourceAsset; sourceAmount: string } | null>(null);
  const [status, setStatus] = useState<{ status: string; message?: string; amount_out?: string; amount_in?: string; withdraw_anchor_account?: string; withdraw_memo?: string; withdraw_memo_type?: string } | null>(null);
  const [paymentHash, setPaymentHash] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [walletMessage, setWalletMessage] = useState("Connect Freighter to continue");

  const selectedMarket = useMemo(() => markets.find((m) => m.countryCode === countryCode), [markets, countryCode]);
  const methods = selectedMarket?.availableMethods ?? [];

  useEffect(() => {
    api.markets().then(({ markets: next }) => {
      setMarkets(next);
      const current = next.find((m) => m.countryCode === countryCode);
      if (current?.availableMethods[0]) setPayoutMethod(current.availableMethods[0].name);
    }).catch((e) => setError(e instanceof Error ? e.message : "Could not load payout markets"));
  }, []);

  useEffect(() => {
    if (methods.length && !methods.some((m) => m.name === payoutMethod)) setPayoutMethod(methods[0].name);
    setQuote(null);
    setPayout(null);
    setStatus(null);
    setPaymentHash("");
  }, [countryCode, selectedMarket?.availableMethods.length]);

  async function handleConnect() {
    setBusy("connect"); setError("");
    try {
      const publicKey = await connectFreighter();
      setAccount(publicKey);
      setWalletMessage(`${publicKey.slice(0, 7)}…${publicKey.slice(-6)}`);
      setAnchorToken("");
    } catch (e) { setError(e instanceof Error ? e.message : "Wallet connection failed"); }
    finally { setBusy(null); }
  }

  async function handleAuthenticate() {
    if (!account) return setError("Connect Freighter first");
    setBusy("auth"); setError("");
    try {
      const challenge = await api.challenge(countryCode, account);
      const signed = await signSep10Challenge(challenge.transaction, challenge.networkPassphrase);
      const session = await api.completeAuth(countryCode, signed);
      setAnchorToken(session.token);
      setWalletMessage(`${account.slice(0, 7)}… · anchor authenticated`);
    } catch (e) { setError(e instanceof Error ? e.message : "Anchor authentication failed"); }
    finally { setBusy(null); }
  }

  async function handleQuote() {
    if (!account) return setError("Connect Freighter first");
    if (!anchorToken) return setError("Authenticate with the selected payout anchor first");
    setBusy("quote"); setError(""); setPayout(null); setStatus(null);
    try {
      const result = await api.quote({ countryCode, sourceAsset, amount, payoutMethod, account }, anchorToken);
      setQuote(result.quote);
    } catch (e) { setError(e instanceof Error ? e.message : "Quote request failed"); }
    finally { setBusy(null); }
  }

  async function handleStart() {
    if (!quote || !anchorToken || !account) return;
    if (Date.parse(quote.expires_at) <= Date.now()) { setQuote(null); return setError("This quote has expired. Request a new quote."); }
    setBusy("start"); setError(""); setPaymentHash("");
    try {
      const result = await api.start({ countryCode, sourceAsset, amount, payoutMethod, account, quoteId: quote.id, anchorToken });
      setPayout(result);
      setStatus({ status: "pending_user_action" });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not start payout"); }
    finally { setBusy(null); }
  }

  async function handleStatus() {
    if (!payout || !account) return;
    setBusy("status"); setError("");
    try {
      const result = await api.status(payout.publicId, account, anchorToken);
      setStatus(result.anchor);
      if (result.anchor.status === "completed" || result.anchor.status === "pending_external") { /* status is provider-owned */ }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not refresh status"); }
    finally { setBusy(null); }
  }

  async function handleSendStellarPayment() {
    if (!status?.withdraw_anchor_account || !payout || !account) return;
    setBusy("payment"); setError("");
    try {
      const result = await api.status(payout.publicId, account, anchorToken);
      const destination = result.anchor.withdraw_anchor_account;
      if (!destination) throw new Error("The anchor has not supplied a Stellar withdrawal address yet. Refresh status after completing its hosted flow.");
      const hash = await submitWithdrawalPayment(account, {
        sourceAsset: result.payout.sourceAsset,
        sourceAmount: result.anchor.amount_in ?? result.payout.sourceAmount,
        destination,
        memo: result.anchor.withdraw_memo,
        memoType: result.anchor.withdraw_memo_type
      });
      setPaymentHash(hash);
      setStatus(result.anchor);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not submit Stellar payment"); }
    finally { setBusy(null); }
  }

  return <div className="console-grid">
    <section className="panel">
      <div className="panel-heading"><h2>Payout details</h2><span className="step-tag">PAYMENT WORKSPACE</span></div>
      <div className="wallet-row"><div className="wallet-status"><strong>{account ? "Wallet connected" : "No wallet connected"}</strong>{walletMessage}</div><button className="secondary-button" onClick={handleConnect} disabled={busy === "connect"}>{busy === "connect" ? "Connecting…" : account ? "Reconnect" : "Connect wallet"}</button></div>
      <div className="two-col">
        <div className="field"><label htmlFor="asset">You pay</label><select id="asset" disabled={Boolean(payout)} value={sourceAsset} onChange={(e) => { setSourceAsset(e.target.value as SourceAsset); setQuote(null); }}>
          {SOURCE_ASSETS.map((asset) => <option key={asset} value={asset}>{asset === "XLM" ? "XLM · Stellar native asset" : asset === "USDC" ? "USDC · USD stablecoin" : "EURC · EUR stablecoin"}</option>)}
        </select></div>
        <div className="field"><label htmlFor="amount">Amount</label><input id="amount" disabled={Boolean(payout)} type="number" min="0.0000001" step="any" value={amount} onChange={(e) => { setAmount(e.target.value); setQuote(null); }} /></div>
      </div>
      <div className="two-col">
        <div className="field"><label htmlFor="country">Recipient country</label><select id="country" disabled={Boolean(payout)} value={countryCode} onChange={(e) => { setCountryCode(e.target.value as CountryCode); setAnchorToken(""); setQuote(null); }}>
          {MARKETS.map((market) => <option key={market.countryCode} value={market.countryCode}>{market.countryName} · {market.currency}</option>)}
        </select></div>
        <div className="field"><label htmlFor="method">Payout method</label><select id="method" disabled={Boolean(payout) || !methods.length} value={payoutMethod} onChange={(e) => { setPayoutMethod(e.target.value); setQuote(null); }}>
          {methods.length ? methods.map((method) => <option key={method.name} value={method.name}>{method.name.replaceAll("_", " ")}</option>) : <option value="">No live methods</option>}
        </select></div>
      </div>
      <div className="field"><label>Stellar account</label><input value={account} readOnly placeholder="Connect Freighter to load your public key" /><span className="field-hint">The wallet signs the SEP-10 challenge. CorridorPay never asks for your secret key or recovery phrase.</span></div>
      {!anchorToken ? <button className="secondary-button" style={{ width: "100%", marginBottom: 12 }} onClick={handleAuthenticate} disabled={!account || !selectedMarket?.configured || busy === "auth"}>{busy === "auth" ? "Authenticating…" : "Authenticate with payout provider"}</button> : <div className="notice success">Anchor session established for {selectedMarket?.countryName}.</div>}
      <button className="primary-button" onClick={handleQuote} disabled={!anchorToken || !selectedMarket?.configured || !methods.length || busy === "quote"}>{busy === "quote" ? "Getting quote…" : "Get payout quote"}</button>
      {!selectedMarket?.configured && <div className="notice">This corridor is not configured with a live anchor. Add a provider's home domain to the API environment to enable payouts.</div>}
      {error && <div className="notice error" role="alert">{error}</div>}
      {quote && <div className="quote-card">
        <div className="quote-top"><span>ANCHOR QUOTE · SEP-38</span><span>Expires {new Date(quote.expires_at).toLocaleTimeString()}</span></div>
        <div className="quote-value">{Number(quote.buy_amount).toLocaleString(undefined, { maximumFractionDigits: 2 })} {selectedMarket?.currency}</div>
        <div className="quote-detail">You sell {quote.sell_amount} {sourceAsset} · Indicative price {quote.price} · Fees {quote.fee?.total ?? "Included in quote"} {quote.fee?.asset?.split(":").at(-1) ?? selectedMarket?.currency}</div>
        <button className="primary-button" onClick={handleStart} disabled={busy === "start"}>{busy === "start" ? "Starting withdrawal…" : "Continue to payout provider"}</button>
      </div>}
      {payout && <div className="quote-card">
        <div className="quote-top"><span>PAYOUT CREATED</span><span>LIVE ANCHOR</span></div>
        <div className="status-row"><span>Payment reference</span><strong>{payout.publicId.slice(0, 8)}…</strong></div>
        <a className="primary-button" style={{ display: "grid", placeItems: "center", textDecoration: "none" }} href={payout.anchorUrl} target="_blank" rel="noreferrer">Open hosted payout flow</a>
        <button className="secondary-button" style={{ width: "100%", marginTop: 10 }} onClick={handleStatus} disabled={busy === "status"}>{busy === "status" ? "Refreshing…" : "Refresh payout status"}</button>
        {status && <div className="status-row"><span>Anchor status</span><strong>{status.status}</strong></div>}
        {status?.message && <div className="notice">{status.message}</div>}
        {status?.withdraw_anchor_account && !paymentHash && <div className="notice">The anchor has supplied on-chain withdrawal instructions. Review the destination, amount and memo before signing in Freighter.</div>}
        {status?.withdraw_anchor_account && <div className="status-row"><span>Anchor Stellar address</span><strong style={{ overflowWrap: "anywhere", textAlign: "right" }}>{status.withdraw_anchor_account}</strong></div>}
        {status?.withdraw_memo && <div className="status-row"><span>Required memo ({status.withdraw_memo_type ?? "unspecified"})</span><strong>{status.withdraw_memo}</strong></div>}
        {status?.withdraw_anchor_account && <button className="primary-button" onClick={handleSendStellarPayment} disabled={busy === "payment" || Boolean(paymentHash)}>{busy === "payment" ? "Waiting for Freighter…" : paymentHash ? "Stellar payment submitted" : `Sign and send ${status.amount_in ?? payout.sourceAmount} ${payout.sourceAsset}`}</button>}
        {paymentHash && <div className="notice success">Submitted to Stellar. Transaction hash: {paymentHash}</div>}
      </div>}
    </section>
    <aside className="side-panel">
      <section className="side-card"><h3>Supported corridors</h3>
        {MARKETS.map((market) => <div className="corridor" key={market.countryCode}><div><span className="dot-country" />{market.countryName}</div><small>{market.currency}</small></div>)}
      </section>
      <section className="side-card"><h3>How settlement works</h3>
        <div className="status-row"><span>1. Wallet</span><strong>Freighter</strong></div>
        <div className="status-row"><span>2. Authentication</span><strong>SEP-10</strong></div>
        <div className="status-row"><span>3. FX quote</span><strong>SEP-38</strong></div>
        <div className="status-row"><span>4. Withdrawal</span><strong>SEP-24</strong></div>
        <div className="status-row"><span>5. Audit</span><strong>Soroban registry</strong></div>
      </section>
      <section className="side-card"><h3>Before you confirm</h3><p className="quote-detail">The payout provider determines supported assets, fees, rates, identity checks, payout options and delivery times. Always review the anchor's final terms before authorizing a withdrawal.</p></section>
    </aside>
  </div>;
}
