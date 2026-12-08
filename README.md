# CorridorPay — Stellar local-currency payouts

CorridorPay is a multi-country off-ramp application built on Stellar. A customer connects a Stellar wallet, selects XLM, Stellar USDC, or Stellar EURC, obtains a live quote, and requests a local-currency payout in Nigeria (NGN), Ghana (GHS), Kenya (KES), or South Africa (ZAR).

**Important:** this repository is an integration-ready starter, not a live money-transfer service. Real fiat payouts require a contracted, appropriately licensed anchor or payout provider for each country, successful provider onboarding/KYC, production credentials, liquidity, and operational/compliance approval. Payouts are enabled only for corridors with a configured live anchor.

## Product flow

1. Connect Freighter and obtain the user's Stellar public key.
2. Authenticate with the selected anchor using SEP-10. The browser signs the anchor's challenge; private keys remain in the wallet.
3. Request a firm exchange quote using SEP-38 (`stellar:<asset>` to `iso4217:<currency>`).
4. Create an interactive withdrawal using SEP-24 and the quote ID.
5. The user completes any provider-hosted KYC and payout details on the anchor's hosted page.
6. The anchor receives the Stellar asset and sends the local fiat through its own payout rails.
7. CorridorPay polls SEP-24 transaction status and can publish a settlement record to the Soroban audit registry.

SEP-31 is documented as an extension point for institution-to-institution cross-border flows. The initial consumer checkout uses SEP-24.

## Countries and local payout rails

| Country | Currency | Typical delivery methods (provider-dependent) |
|---|---|---|
| Nigeria | NGN | Bank transfer |
| Ghana | GHS | Bank transfer, mobile money |
| Kenya | KES | Mobile money, bank transfer |
| South Africa | ZAR | Bank transfer |

The app does not hard-code provider method IDs. In live mode it reads `buy_delivery_methods` from the anchor's SEP-38 `/info` response and passes the selected provider method into the quote. Availability depends on the anchor and the customer's eligibility.

## Technology stack

The implementation intentionally uses more than fifteen technologies and Stellar standards:

1. Stellar network (Testnet by default)
2. Soroban smart contracts
3. Rust
4. `@stellar/stellar-sdk`
5. Freighter API
6. SEP-1 (`stellar.toml` discovery)
7. SEP-10 (wallet-based anchor authentication)
8. SEP-24 (interactive withdrawal)
9. SEP-31 (documented institutional extension)
10. SEP-38 (anchor FX/RFQ)
11. SEP-41 / Stellar Asset Contracts (token interface reference)
12. Next.js
13. React + TypeScript
14. Hono API
15. PostgreSQL
16. Drizzle ORM
17. Redis + BullMQ
18. Zod
19. Vitest + Playwright
20. Docker Compose

## Repository layout

```text
apps/
  api/                 Hono API, anchor adapters, database and worker
  web/                 Next.js application and Freighter integration
contracts/
  payout-registry/     Soroban payment-status registry (no custody)
packages/
  shared/              Shared schemas, country metadata and asset types
infra/                 Docker, database and local infrastructure
scripts/               Local setup, testnet deployment and smoke checks
docs/                  Architecture, integrations, security and deployment
```

## Quick start (local development)

Requirements: Node.js 22+, pnpm 9+, Docker with Compose, Rust stable, and Stellar CLI for contract work.

```bash
cp .env.example .env
pnpm install
docker compose up -d postgres redis
pnpm db:migrate
pnpm dev
# In another terminal, run the event worker:
pnpm worker
```

Open the web app at `http://localhost:3000` and API health at `http://localhost:4000/health`. Run `pnpm worker` in a second terminal to persist payout status-change events during local development.

The application is live-anchor only. Set `ANCHOR_<COUNTRY>_DOMAIN` for each country you intend to enable; corridors without a configured anchor stay unavailable and no quote or withdrawal is attempted.

## Environment configuration

See [`.env.example`](.env.example) and copy `apps/web/.env.local.example` to `apps/web/.env.local` for browser-visible settings. For each live country, set its `ANCHOR_<COUNTRY>_DOMAIN` to the anchor's HTTPS home domain. The API discovers `TRANSFER_SERVER_SEP0024`, `ANCHOR_QUOTE_SERVER`, and `WEB_AUTH_ENDPOINT` from that domain's `/.well-known/stellar.toml`.

Set issuer public keys for USDC and EURC on the selected Stellar network. Do not copy issuer values from another network. XLM is represented as `stellar:native` in SEP-38.

## Development commands

```bash
pnpm dev                 # web + API
pnpm build               # build workspaces
pnpm lint                # TypeScript checks
pnpm test                # Vitest unit tests
pnpm test:e2e             # Playwright smoke test
pnpm db:generate          # create Drizzle migration
pnpm db:migrate           # apply migrations
pnpm contract:build       # build Soroban WASM
pnpm contract:test        # run Soroban unit tests
```

## Testnet contract deployment

The payout registry is deployed and initialized on Stellar Testnet for integration testing:

| Item | Value |
|---|---|
| Contract ID | `CDMOZ3B6JJDUFJIR66RAVPOY53ZHN5EWKIZEECCNWCDJMOKTAG3YCTDO` |
| Network | Testnet (SDF) |
| WASM hash | `eadc77c3ca0ea79f52f0d4087973213222f1451bc04398f40990e897e15f65b7` |
| Admin operator (Testnet) | `GAOH4PK2JXWJP3327Z6J4KJ4W34VVBMEBNQEUFUTU62HT2X3CWG6TPKF` |
| Deploy transaction | [`fc509ad8…`](https://stellar.expert/explorer/testnet/tx/fc509ad8000e7ceb636686bc6dc4f73c319fcc4c9f604afe8ebd779bcc9d82c7) |
| Initialize transaction | [`c848e8ad…`](https://stellar.expert/explorer/testnet/tx/c848e8ad9deaab31cb5f51c9f967caad6558e6548a7dea5e2b4493e2b1a13081) |

The Testnet instance records audit state only; it does not hold or transfer customer funds and is not connected to the payout API in this starter. Store the ID in `SOROBAN_REGISTRY_CONTRACT_ID` when wiring it into an environment.

To deploy and initialize a fresh instance, install the Stellar CLI and the Rust `wasm32v1-none` target, then:

```bash
stellar keys generate corridorpay-admin --network testnet --fund
pnpm contract:build
./scripts/deploy-registry-testnet.sh
CONTRACT_ID=<printed contract ID> ./scripts/init-registry-testnet.sh
```

The contract is an audit registry: it records intent and payout state, but it does not hold or transfer customer funds. Keep the admin key in a secure signing service in production; do not place a secret key in the browser or commit it.

## Live launch checklist

- Contract a licensed anchor/payout partner for each intended country and validate its actual NGN/GHS/KES/ZAR delivery methods.
- Complete provider KYC/AML, sanctions screening, transaction monitoring, source-of-funds, and local regulatory review.
- Test SEP-10 challenge validation, SEP-38 fees/quote expiry, SEP-24 withdrawal edge cases, and status reconciliation with the provider's sandbox.
- Verify exact USDC/EURC issuer accounts and supported assets on Stellar Mainnet.
- Run security review, threat modelling, operational controls, incident response, and production load testing.
- Configure production TLS, secrets management, observability, backups, and alerting.
- Do not enable a country until the live anchor explicitly supports that country, currency, asset pair, and delivery method.

## Disclaimer

CorridorPay is software infrastructure, not a bank, money transmitter, custodian, exchange, or legal/compliance service. No promise is made that a quote, asset, anchor, or payout method is available in any jurisdiction. Users must review the anchor's final quote, fees, KYC requirements, and payout terms before confirming.
