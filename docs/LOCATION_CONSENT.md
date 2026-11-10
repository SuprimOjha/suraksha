# Location sharing consent

Location collection must be opt-in, visible, time-bounded, and revocable.

## Required states
- off: no location request or transmission.
- requesting: permission prompt is visible; no coordinates retained yet.
- active: user explicitly enabled sharing for a named journey.
- paused: no new fixes collected or sent.
- revoked: sharing stops immediately and pending unsent fixes are discarded.

## UX requirements
- Explain who can see location, purpose, and duration before activation.
- Show a persistent active indicator and one-tap stop control.
- Never enable tracking automatically after reboot or app restart.
- Do not collect in the background in the current prototype.
- Permission denial must not block non-location features.

Test permission denial, refresh, app close, timer expiry, and revocation. The UI must not imply sharing is active when the device is offline.