# CorridorPay Payout Registry

Soroban contract for a minimal on-chain audit trail of off-ramp payment states.

**It is not an escrow contract and does not custody tokens.** Customers send assets through the selected SEP-24 anchor flow. An authorized operator/attestor updates the registry after independently verifying the anchor/ledger state.

State machine: `Requested -> Funded -> Paid` or `Requested/Funded -> Failed`.

Only the configured admin can mutate records. This is a deliberate trust boundary for the starter implementation; a production deployment should consider a multisig or policy-controlled attestor, upgrade governance, event reconciliation, and rate limits.

Build with `stellar contract build` (not raw `cargo build`) using a current Stellar CLI and the CLI-supported `wasm32v1-none` toolchain.
