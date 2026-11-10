# SURAKSHA threat model

## Assets
- Trusted-contact details.
- Location fixes and journey history.
- Device identity and pairing state.
- SOS event metadata.
- Account/session credentials if authentication is added later.

## Trust boundaries
1. Browser UI and browser storage.
2. Local FastAPI bridge.
3. USB serial cable and ESP32 firmware.
4. Future mobile/cellular/LoRa transport.
5. Future notification provider and trusted contacts.

## Threats and mitigations

| Threat | Example | Mitigation |
|---|---|---|
| False device identity | Another serial device sends JSON | Pairing identity, challenge-response before production |
| Replay | Old SOS event is resent | Unique event IDs, monotonic counters, timestamp window |
| Local API abuse | Untrusted webpage calls localhost bridge | Origin checks, CSRF-aware design, local-only binding, authentication before broader use |
| Data exposure | Contact list stored in browser | Minimize data, explain local storage, provide deletion |
| Location spoofing | Fake or stale coordinates | Source, accuracy, timestamp, and freshness fields |
| Accidental trigger | Button pressed in a bag | Debounce, clear feedback, configurable cancellation flow |
| Device theft | Attacker gets the wearable | No stored contacts on device; revoke device identity |
| Network failure | Alert cannot leave device | Explicit failed/unknown state; never imply rescue |

## Current limitations
The current bridge is unauthenticated and intended only for a trusted local development machine. Browser localStorage is not a secure vault. USB serial events are not emergency notifications. No production deployment is approved by this threat model.

## Release gates
- [ ] Authentication and authorization reviewed.
- [ ] Device pairing and replay protection implemented.
- [ ] Data deletion and retention tested.
- [ ] Dependency and secret scanning enabled.
- [ ] Independent security review completed.
- [ ] False-positive and offline failure modes tested.
