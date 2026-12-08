# Contributing

1. Read `docs/ARCHITECTURE.md` and `docs/SECURITY.md` before changing payment or wallet flows.
2. Keep SEP-10 tokens and signed challenges out of logs and persisted records.
3. Add tests for any change to quote creation, country routing, status updates, or contract transitions.
4. Do not introduce a provider-specific assumption into the generic anchor adapter. Put provider-specific behavior behind a dedicated adapter.
5. Never introduce simulated quotes, settlement, or provider capabilities; only configured live anchors may enable a corridor.
6. Run `pnpm lint`, `pnpm test`, and the contract tests before opening a pull request.
