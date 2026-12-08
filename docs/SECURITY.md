# Security notes

## Current safeguards

- Wallet private keys remain in Freighter; the application asks only for public-key access and challenge signing.
- Anchor JWTs and signed XDR fields are redacted from application logs.
- Live SEP-10, SEP-24 and SEP-38 requests use bearer authentication when required by the standard/provider.
- User-supplied amounts and request fields are validated with Zod.
- Anchor status is retrieved from the anchor, not inferred from a browser redirect.
- The Soroban contract has an explicit admin authorization boundary and valid state transitions.
- The registry stores hashes/references rather than bank account details.

## Before production

1. Implement SSRF protection and an anchor-domain allow-list; do not accept arbitrary home domains from users.
2. Add rate limiting, abuse controls, request-size limits, CSRF/origin controls, and secure headers.
3. Move secrets to a managed secret store/HSM/KMS; remove local secret-key env variables from production.
4. Add full SEP-10 challenge verification, domain binding, JWT expiry handling, and session isolation per anchor.
5. Add strict per-provider status normalization, webhooks with signature validation, reconciliation, and idempotency keys.
6. Encrypt personal data at rest and in transit. Prefer anchor-hosted KYC/beneficiary forms.
7. Add audit logging, tamper-evident status history, alerts, backups, restore tests, and incident response.
8. Conduct independent smart-contract, backend, and wallet-integration security reviews.
9. Enforce country/provider eligibility, sanctions screening, transaction monitoring, limits, and local regulatory obligations.
10. Review smart-contract admin governance; consider multisig, timelocks where appropriate, and operator separation.

## Explicit limitations

- Payouts are only available for corridors with a configured live anchor; there is no simulated quote or settlement path.
- Contract registry calls are not wired into the payout API in this starter; contract deployment is provided as a separate step.
- The contract admin can attest status transitions. A registry event is not independent evidence of bank credit.
- No real anchor, payout provider, liquidity source, bank, or mobile-money account is bundled.
