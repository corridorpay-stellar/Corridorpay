# Agent notes

- Do not claim that demo mode moves money. Mock quotes and mock settlement are clearly marked.
- Do not add fake live provider names, exchange rates, issuer keys, or claims of payout coverage.
- Use the exact delivery method names from a provider's SEP-38 `/info` response.
- Keep wallet secret keys and anchor JWTs out of logs, source control, and persistent client storage.
- Preserve the non-custodial anchor flow. The Soroban registry is an audit/status registry, not an escrow.
- Check `docs/SECURITY.md` before adding any user data or provider integration.
