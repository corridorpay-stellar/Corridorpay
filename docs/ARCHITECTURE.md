# Architecture

## Trust and execution boundaries

```text
Browser / Next.js
  ├─ Freighter: wallet connection + SEP-10 challenge signature
  └─ Hono API
       ├─ SEP-1: discover anchor endpoints from stellar.toml
       ├─ SEP-10: request challenge and exchange signed XDR for JWT
       ├─ SEP-38: fetch methods and request firm fiat quote
       ├─ SEP-24: create interactive withdrawal and poll status
       ├─ PostgreSQL: payout references and reconciliation metadata
       ├─ Redis/BullMQ: status-refresh work scheduling
       └─ Soroban registry: auditable payout state (operator attested)

Anchor / payout provider
  ├─ performs its own KYC/AML and risk checks
  ├─ receives Stellar assets
  └─ pays NGN / GHS / KES / ZAR using its local banking or mobile-money rails
```

## Why SEP-24 + SEP-38

SEP-38 defines the quote API and identifies fiat assets with `iso4217:<CCY>` and Stellar assets with `stellar:<asset>`. The `POST /quote` request reserves a firm quote until its expiry. SEP-24 provides the user-facing hosted withdrawal process. The quote ID is passed to the SEP-24 withdrawal request so the provider can associate the payout with the agreed conversion terms.

SEP-10 is used to authenticate the Stellar account with the anchor. The API discovers the anchor's `WEB_AUTH_ENDPOINT` and the web client signs the challenge using Freighter. Never collect or transmit the user's secret key.

## Why the contract does not escrow assets

A Soroban contract cannot itself execute a bank transfer or mobile-money payout. The anchor is responsible for receiving the Stellar asset and delivering fiat. The Soroban registry records the application lifecycle and an attestor's settlement evidence; it is not the authoritative banking ledger and must not be described as proof that a beneficiary's bank account was credited unless verified evidence supports that statement.

## Country adapters

Each country resolves to a separate anchor home domain. The app reads the anchor's SEP-38 `/info` response and exposes the exact `buy_delivery_methods` supported for the currency. It intentionally does not assume that every anchor supports the same payment method names.

The initial country set is NG/NGN, GH/GHS, KE/KES, ZA/ZAR. Countries stay unconfigured until an anchor domain is supplied and its metadata validates.

## Status handling

SEP-24 anchor statuses are provider-originated. A production integration should normalize the provider's status values into a finite internal enum, persist raw status transitions, reconcile unexpected reversals, and require authenticated callbacks or polling. The starter's `GET /payouts/:publicId` refresh path retrieves the anchor status and stores the latest value.
