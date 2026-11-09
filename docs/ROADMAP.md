# SURAKSHA roadmap

This roadmap separates what can be completed without electronics from work that requires physical hardware and real-world validation.

## Track A — software-first (no hardware required)

- [x] Initialize repository and project documentation.
- [x] Build responsive dashboard shell.
- [x] Add local trusted-contact management.
- [x] Add a clearly labelled SOS simulation.
- [x] Add journey timer and local check-in event.
- [x] Add activity history and device-readiness screen.
- [ ] Add unit tests for the event lifecycle and journey timer.
- [ ] Add accessible confirmation/cancellation flows and keyboard review.
- [ ] Add a proper map component with an explicit simulated-location label.
- [ ] Add app settings: country/region, language, privacy, and notification preferences.
- [ ] Design backend schema, authentication, contact verification, and delivery receipts.
- [ ] Add API integration behind a feature flag, keeping demo mode as the default.
- [ ] Conduct security and privacy review before storing real personal data.

## Track B — hardware integration (after components arrive)

- [ ] Confirm exact ESP32 board, modem, GPS, battery, and radio module.
- [ ] Build a button-only bench prototype.
- [ ] Add vibration feedback and safe power management.
- [ ] Integrate GPS and validate fix age/accuracy.
- [ ] Integrate cellular messaging with delivery-state reporting.
- [ ] Pair wearable to app over BLE if supported.
- [ ] Evaluate LoRa only with compliant modules and a real gateway plan.
- [ ] Run power, range, reliability, and failure-mode tests.

## Track C — responsible pilot

- [ ] Threat model and privacy review.
- [ ] Clear consent, onboarding, and emergency fallback guidance.
- [ ] Test with consenting volunteers in controlled conditions.
- [ ] Measure false activations, missed events, delivery latency, battery life, and GPS accuracy.
- [ ] Document limitations before any public demonstration.
