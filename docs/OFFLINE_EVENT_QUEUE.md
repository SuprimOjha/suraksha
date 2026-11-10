# Offline event queue design

## Design goals
- Preserve a local event record when the network is unavailable.
- Do not imply a queued event was transmitted.
- Bound queue size and retention.
- Deduplicate retries using stable event IDs.

## Proposed record
```json
{"event_id":"uuid","created_at":"ISO-8601","kind":"sos","delivery_state":"queued_offline","attempts":0}
```

## Safety constraints
- Encrypt sensitive payloads at rest before production use.
- Do not store precise location unless the user explicitly enabled it.
- Expire stale location payloads and provide a visible queue status.
- Require authenticated server acknowledgement before marking submitted.
- Test storage-full, reboot, clock-skew, and revoked-consent cases.

This document does not implement an offline alert delivery guarantee.