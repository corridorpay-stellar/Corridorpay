# Deployment

## Local services

```bash
cp .env.example .env
pnpm install
docker compose up -d postgres redis
pnpm db:migrate
pnpm dev
```

## Production topology

- Next.js web app: deploy to a Node-compatible platform with TLS.
- Hono API: deploy as a private service behind an HTTPS ingress.
- PostgreSQL: managed database with encryption, backups, PITR, and private networking.
- Redis: managed private instance for BullMQ.
- Worker: deploy as a separate process using the API package and the same environment configuration.
- Stellar: configure Public Network RPC/Horizon endpoints and Mainnet issuer accounts only after asset verification.
- Soroban: deploy the registry contract and configure operator key custody.

## Environment changes

For production, set `NODE_ENV=production`, `STELLAR_NETWORK=public`, the public network passphrase, correct RPC/Horizon endpoints, issuer keys, and anchor domains. Add provider credentials and webhook verification according to each provider's documentation; the starter does not invent provider-specific secret names.

Do not expose the internal API, database, or Redis ports publicly. Enforce HTTPS for all anchor and application traffic.

## Contract

The payout registry is deployed and initialized on Stellar Testnet:

| Field | Value |
|---|---|
| Contract ID | `CDMOZ3B6JJDUFJIR66RAVPOY53ZHN5EWKIZEECCNWCDJMOKTAG3YCTDO` |
| Network | Testnet (SDF) |
| WASM hash | `eadc77c3ca0ea79f52f0d4087973213222f1451bc04398f40990e897e15f65b7` |
| Admin operator (Testnet) | `GAOH4PK2JXWJP3327Z6J4KJ4W34VVBMEBNQEUFUTU62HT2X3CWG6TPKF` |
| Deploy transaction | [`fc509ad8…`](https://stellar.expert/explorer/testnet/tx/fc509ad8000e7ceb636686bc6dc4f73c319fcc4c9f604afe8ebd779bcc9d82c7) |
| Initialize transaction | [`c848e8ad…`](https://stellar.expert/explorer/testnet/tx/c848e8ad9deaab31cb5f51c9f967caad6558e6548a7dea5e2b4493e2b1a13081) |

This Testnet deployment is for validation only; it does not custody funds or process fiat payouts, and the payout API does not sign registry transactions in this starter.

To deploy and initialize a fresh instance, install the current Stellar CLI and Rust toolchain. The Soroban SDK's supported WASM target is `wasm32v1-none`; use `stellar contract build`, then run `./scripts/deploy-registry-testnet.sh` and initialize the admin with `CONTRACT_ID=<id> ./scripts/init-registry-testnet.sh`. Verify the contract ID before enabling the registry integration.
