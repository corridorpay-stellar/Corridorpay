# Technology map

| Technology / standard | Role |
|---|---|
| Stellar | Settlement network and asset ledger |
| Soroban | On-chain payment registry |
| Rust | Soroban contract implementation |
| Stellar JS SDK | Stellar account, asset and RPC tooling extension point |
| Freighter API | Browser wallet access and challenge signing |
| SEP-1 | Anchor endpoint discovery via `stellar.toml` |
| SEP-10 | Anchor authentication |
| SEP-24 | Hosted fiat withdrawal flow |
| SEP-31 | Future institutional cross-border integration |
| SEP-38 | FX quotes and delivery-method discovery |
| SEP-41 / SAC | Stellar token contract interface used by Soroban-compatible assets |
| Next.js | Web application |
| React + TypeScript | UI and typed client logic |
| Hono | API routing |
| PostgreSQL + Drizzle | Durable payout metadata and migrations |
| Redis + BullMQ | Asynchronous persistence of anchor status-change events |
| Zod | Runtime validation |
| Vitest + Playwright | Unit and browser tests |
| Docker Compose | Local reproducible infrastructure |
