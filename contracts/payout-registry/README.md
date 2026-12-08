# CorridorPay Payout Registry

Soroban contract for a minimal on-chain audit trail of off-ramp payment states.

**It is not an escrow contract and does not custody tokens.** Customers send assets through the selected SEP-24 anchor flow. An authorized operator/attestor updates the registry after independently verifying the anchor/ledger state.

State machine: `Requested -> Funded -> Paid` or `Requested/Funded -> Failed`.

Only the configured admin can mutate records. This is a deliberate trust boundary for the starter implementation; a production deployment should consider a multisig or policy-controlled attestor, upgrade governance, event reconciliation, and rate limits.

Build with `stellar contract build` (not raw `cargo build`) using a current Stellar CLI and the CLI-supported `wasm32v1-none` toolchain.

## Testnet deployment

This contract is deployed and initialized on Stellar Testnet:

| Field | Value |
|---|---|
| Contract ID | `CDMOZ3B6JJDUFJIR66RAVPOY53ZHN5EWKIZEECCNWCDJMOKTAG3YCTDO` |
| WASM hash | `eadc77c3ca0ea79f52f0d4087973213222f1451bc04398f40990e897e15f65b7` |
| Admin operator (Testnet) | `GAOH4PK2JXWJP3327Z6J4KJ4W34VVBMEBNQEUFUTU62HT2X3CWG6TPKF` |
| Deploy transaction | [`fc509ad8…`](https://stellar.expert/explorer/testnet/tx/fc509ad8000e7ceb636686bc6dc4f73c319fcc4c9f604afe8ebd779bcc9d82c7) |
| Initialize transaction | [`c848e8ad…`](https://stellar.expert/explorer/testnet/tx/c848e8ad9deaab31cb5f51c9f967caad6558e6548a7dea5e2b4493e2b1a13081) |

The Testnet instance is for validation only and holds no customer funds. Deploy and initialize a fresh instance with `./scripts/deploy-registry-testnet.sh` and `CONTRACT_ID=<id> ./scripts/init-registry-testnet.sh` from the repository root.
