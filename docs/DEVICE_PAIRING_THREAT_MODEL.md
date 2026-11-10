# Device pairing threat model

## Assets
Device identity, pairing secret, user identity, trusted-contact list, and location or alert metadata.

## Threats
- Unauthorized nearby device attempts to pair.
- Reused or guessed pairing code.
- Secret exposed in logs, browser storage, or source control.
- Lost wearable remains authorized.
- Replay of a captured pairing or SOS message.

## Minimum controls before internet pairing
1. Use short-lived, single-use pairing challenge with rate limits.
2. Require physical device confirmation and explicit app confirmation.
3. Store only a salted verifier server-side; never store plaintext codes.
4. Bind credentials to one device and support immediate revocation.
5. Sign messages with device-scoped key and monotonic sequence numbers.
6. Reject stale timestamps and duplicate event IDs.
7. Redact secrets and location from logs.

USB serial development pairing is local-only and is not secure remote pairing.