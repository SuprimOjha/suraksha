# Prototype test plan

## Software-only tests

- SOS activation enters a clear demo state.
- User can cancel a simulated alert.
- Trusted contacts can be added and removed in local demo state.
- Journey countdown can be started, checked in, and cancelled.
- Refreshing the page does not misrepresent demo events as real deliveries.
- Keyboard navigation and visible focus work.
- Layout remains usable on narrow mobile screens.

## Hardware bench tests (when parts arrive)

- Button bounce and accidental activation.
- Vibration feedback without brownouts.
- GPS no-fix, stale-fix, and valid-fix cases.
- Cellular unavailable, rejected message, delayed acknowledgement.
- Low battery and modem current peaks.
- Device restart during an active event.
- Duplicate packet/replay handling.
- LoRa relay loss and gateway offline behavior.

## Field pilot gate

Only proceed with informed, consenting participants after bench tests, privacy review, clear user training, and a documented fallback plan. Never test by staging a real emergency or making unapproved calls to public emergency numbers.
