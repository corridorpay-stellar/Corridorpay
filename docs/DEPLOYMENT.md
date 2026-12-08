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

Install the current Stellar CLI and Rust toolchain. The Soroban SDK's supported WASM target is `wasm32v1-none`; use `stellar contract build`. Build, test, deploy to Testnet, initialize the contract, and verify the contract ID before enabling the registry integration. The starter intentionally does not automatically sign registry transactions from the web app.
