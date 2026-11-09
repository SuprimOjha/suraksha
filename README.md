# SURAKSHA

**Your safety. Your signal. Your network.**

SURAKSHA is a hardware-assisted personal emergency SOS prototype being designed for women and girls in Nepal and India. The software-first phase provides a mobile-first safety dashboard, simulated SOS workflow, trusted-contact management, journey check-in timer, event history, and a clear integration contract for the future ESP32/GPS/GSM/LoRa device.

> **Safety notice:** This repository is a prototype, not a certified emergency device or emergency-response service. The current demo does not contact police, emergency services, or real contacts. Do not rely on it for personal protection.

## What is being built

- Discreet SOS workflow with visible activation and cancellation states.
- Trusted-circle contact management.
- Journey mode with a check-in countdown and missed-check-in escalation simulation.
- Location panel designed for future GPS integration.
- Device/network readiness indicators.
- Event history and delivery-state simulation.
- Hardware and API documentation for the next development phase.

## Current status

**Software-first foundation — in progress.** Hardware-dependent features are deliberately marked as planned until tested with real components.

## Planned architecture

```text
SURAKSHA wearable
  ESP32 + SOS button + vibration motor + IMU
  GPS receiver + cellular modem + optional LoRa
              |
       BLE / Wi-Fi / GSM / LoRa
              |
       SURAKSHA application
              |
    API + alert/event management
              |
       Trusted contacts
```

The actual communication path depends on the deployment. LoRa requires deployed relay/gateway infrastructure; GPS may not work indoors; cellular service depends on local operator coverage and compatible hardware.

## Planned technology

- Frontend: React, TypeScript, Vite.
- Styling: responsive CSS with accessible controls.
- Prototype data: local browser storage and clearly labelled simulated events.
- Future device firmware: ESP32 (platform and radio module to be finalized).
- Future backend: API service with authentication, contact verification, rate limits, and audit logging.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Repository structure

```text
src/
  components/
  data/
  types/
  App.tsx
  main.tsx
  styles.css
docs/
  ARCHITECTURE.md
  API.md
  HARDWARE.md
  SAFETY_AND_PRIVACY.md
  TEST_PLAN.md
```

## Development principles

1. Never claim an alert was delivered unless a real delivery receipt confirms it.
2. Distinguish simulated location from a real GPS fix.
3. Do not infer assault from motion. Motion patterns can only prompt a user check-in.
4. Make tracking explicit, consent-based, and user-controlled.
5. Minimize stored location data and protect contact information.
6. Treat emergency numbers and integrations as country- and region-specific.
7. Test false alarms, network loss, low battery, and failed delivery before any field pilot.

## Roadmap

- [x] Create project repository and define the prototype scope.
- [ ] Build responsive safety dashboard and simulated SOS flow.
- [ ] Add trusted-contact and journey-mode interactions.
- [ ] Document hardware, API contracts, safety, and test strategy.
- [ ] Implement backend and authenticated alert delivery.
- [ ] Integrate and bench-test the wearable hardware.
- [ ] Conduct a consent-based pilot with clear limitations.

## Contributing

Keep changes small and documented. Do not add real personal phone numbers, API keys, GPS traces, or other sensitive data to the repository.

## License

No license has been selected yet. All rights remain with the repository owner until a license is added.
