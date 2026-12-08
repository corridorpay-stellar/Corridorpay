# Operations runbook

## Daily checks

- Confirm each anchor's SEP-1 metadata and SEP-38 `/info` are reachable.
- Check provider health, quote failure rates, status polling latency, and transaction status age.
- Reconcile every in-flight withdrawal against the provider's system and Stellar ledger activity.
- Alert on expired quotes, unexpected anchor states, repeated failures, and unresolved payout records.

## Stuck withdrawal

1. Retrieve the stored public payment ID and anchor transaction ID.
2. Refresh status directly from the configured anchor using an authorized session.
3. Compare provider status, received Stellar payment, amount, asset issuer, memo/payment reference, and beneficiary payout evidence.
4. Do not manually mark `Paid` based only on a redirect, user screenshot, or wallet transaction submission.
5. Escalate to the anchor's operations channel and preserve the provider response and internal audit trail.

