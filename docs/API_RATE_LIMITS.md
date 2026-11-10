# API rate-limit policy

Proposed defaults for a future authenticated service; validate with abuse testing before deployment.

| Operation | Initial limit | Notes |
|---|---:|---|
| Login / code verification | 5 attempts / 15 min | Per account and IP; progressive cooldown |
| Pairing attempts | 5 / hour / device | Single-use challenge |
| SOS event creation | 3 / minute / device | Preserve manual cancellation and audit events |
| Location updates | 1 / 10 sec / device | Only during explicit active sharing |
| Contact verification | 3 / hour / destination | Prevent harassment |

Return retry guidance without revealing whether a phone number belongs to an account. Add global circuit breakers and monitoring. Never silently drop an SOS event; surface rate-limit state to the user and provide a reviewed fallback.