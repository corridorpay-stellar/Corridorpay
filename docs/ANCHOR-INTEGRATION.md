# Anchor integration guide

## Required capabilities

For each country, choose an anchor that can handle:

- Stellar asset withdrawals for the intended XLM / USDC / EURC network assets.
- SEP-1 metadata with `WEB_AUTH_ENDPOINT`, `TRANSFER_SERVER_SEP0024`, and `ANCHOR_QUOTE_SERVER`.
- SEP-10 authentication.
- SEP-38 quote support for `stellar:<asset>` to `iso4217:NGN`, `GHS`, `KES`, or `ZAR`.
- SEP-24 interactive withdrawals and transaction status retrieval.
- Local fiat delivery through the actual supported bank/mobile-money methods.

The anchor may support only a subset of assets, corridors, customers, and delivery methods. Treat its `/info` and `/prices` responses as the source of truth. A configured domain does not imply that its payout service is licensed or available in a particular jurisdiction.

## Configure a corridor

Set one home domain per market in `.env`:

```dotenv
ANCHOR_NG_DOMAIN=anchor.example.ng
ANCHOR_GH_DOMAIN=anchor.example.gh
ANCHOR_KE_DOMAIN=anchor.example.ke
ANCHOR_ZA_DOMAIN=anchor.example.za
```

The API prepends HTTPS if the domain is not supplied as an absolute URL and fetches `/.well-known/stellar.toml`. The anchor must publish the SEP endpoint keys. For production, configure an allow-list of known HTTPS anchor hosts and pin/monitor certificates and endpoint changes.

## SEP-10

`POST /v1/auth/sep10/challenge` returns the anchor challenge XDR. Freighter signs it with the advertised Stellar network passphrase. `POST /v1/auth/sep10/complete` exchanges the signed challenge for the anchor JWT. The token is held in browser memory and sent only to the API for the corresponding anchor requests.

Production hardening: validate challenge fields and account/domain/network expectations before presenting it to the wallet, enforce CORS and origin policy, and never log signed XDRs or JWTs. Token refresh and expiry handling are not implemented in this starter.

## SEP-38

`POST /v1/quotes` requests `sell_asset`, `buy_asset`, `sell_amount`, `buy_delivery_method`, `country_code`, and `context=sep24`. Stellar asset identifiers use the configured issuer for USDC/EURC; XLM uses `stellar:native`. Configure correct issuer public keys for the selected network.

Quotes are time-sensitive. The client checks expiry before starting the withdrawal, but the anchor remains authoritative and may reject an expired quote.

## SEP-24

`POST /v1/payouts` calls `/transactions/withdraw/interactive`, passing the SEP-38 quote ID, source asset code/issuer, amount, authenticated account, and selected method as `type`. The browser opens the returned provider URL. The provider's hosted page owns KYC and beneficiary details. Do not collect bank/mobile-money credentials in CorridorPay unless there is a separately reviewed, encrypted, and contractually approved data-handling design.

The API then uses `/transaction?id=...` to refresh the anchor status. Review the actual provider's implementation and version of SEP-24 because optional fields and method IDs can vary by anchor.

## SEP-31 extension

SEP-31 is not used in the retail checkout path. It is the extension point for institutional cross-border payments where the sending and receiving institutions exchange payment instructions and the receiving institution delivers to the beneficiary. Do not emulate SEP-31 by inventing endpoints; integrate the complete anchor-supported SEP-31 flow when an institutional corridor partner is selected.


## User-signed Stellar payment

After the hosted SEP-24 flow has collected the required information, the app refreshes `GET /transaction?id=...`. When the anchor supplies `withdraw_anchor_account`, `amount_in`, and optional `withdraw_memo` / `withdraw_memo_type`, the client builds a Stellar Payment operation and asks Freighter to sign it. The signed transaction is submitted to Horizon. The client supports XLM, USDC, and EURC, provided the wallet has the necessary trustline and the configured issuer matches the selected network. The initial client handles `text` and `id` memos; inspect any other memo type and do not send blindly.
