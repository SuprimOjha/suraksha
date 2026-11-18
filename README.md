# SURAKSHA

**Your safety. Your signal. Your network.**

SURAKSHA is a student-built, hardware-assisted personal safety project being developed for women, girls, and other people who may need a discreet way to ask trusted people for help in Nepal and India.

It is designed as an approachable learning and innovation project: students can explore frontend development, Python APIs, ESP32 electronics, GPS, cellular communication, privacy, and real-world product design while building something with a meaningful social purpose.

> **Safety notice:** SURAKSHA is a prototype, not a certified emergency device or emergency-response service. The current software demo does not contact police, emergency services, or real contacts. Do not rely on it for personal protection.

## Who this project is for

- Students and beginner makers learning software, electronics, IoT, and responsible product development.
- School and college innovation clubs exploring practical safety technology.
- Mentors and contributors who want to help test and improve a student-led prototype.
- Communities interested in consent-based personal safety tools.

You do not need to be an expert to contribute. Start with the documentation, try the web demo, and choose a small, clearly scoped improvement.

## What is being built

- A mobile-first safety dashboard with a clearly labelled SOS demonstration.
- Trusted-circle contact management.
- Journey mode with a check-in countdown and missed-check-in simulation.
- A local TypeScript API and event stream for an ESP32 LoRa gateway (new foundation; hardware integration pending).\n- An installable PWA shell with offline app caching.\n- A draft LoRa packet protocol with acknowledgements, replay protection, and telemetry fields.\n- A Python USB-serial bridge retained for the earlier bench-test path.
- An ESP32 firmware example for button events and device telemetry.
- A future location panel for GPS integration.
- Hardware and API documentation for future cellular and optional LoRa experiments.

## Current status

**Student prototype — in progress.** The dashboard and local demo flows are implemented. The Python bridge and ESP32 integration are being developed as separate, reviewable steps. Hardware-dependent features must remain labelled as unavailable until tested with real components.

## Architecture

```text
SURAKSHA web frontend (React + TypeScript)
              |
        HTTP / JSON API
              |
    Python FastAPI device bridge
              |
       USB serial / JSON lines
              |
       ESP32 + SOS button
              |
    Future GPS / GSM / vibration
```

The first integration is intended for local development over USB serial. It is not an internet-connected emergency dispatch system. LoRa requires deployed relay/gateway infrastructure; GPS may not work indoors; cellular service depends on local operator coverage and compatible hardware.

## Technology

- Frontend: React, TypeScript, Vite.
- Device bridge: Python, FastAPI, pyserial.
- Firmware: ESP32 Arduino framework and ArduinoJson.
- Prototype data: local browser storage and explicitly labelled simulated events.
- Future hardware: GPS receiver, cellular modem, vibration motor, optional IMU/LoRa.

## Run the frontend

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Run the ESP32 bridge

See [ESP32 setup guide](docs/ESP32_SETUP.md) for wiring, firmware upload, serial configuration, and frontend connection instructions.

The bridge is designed for local testing. Do not expose it to the public internet or use it to deliver real emergency alerts without authentication, security review, and end-to-end testing.

## Repository structure

```text
src/
  components/
  data/
  services/
  types/
  App.tsx
  main.tsx
  styles.css
device_bridge/
  main.py
  protocol.py
  requirements.txt
firmware/
  esp32/
docs/
  ARCHITECTURE.md
  API.md
  ESP32_SETUP.md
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
8. Keep beginner contributions small, documented, and safe to test.

## Roadmap

- [x] Build responsive safety dashboard and simulated SOS flow.
- [x] Add trusted-contact and journey-mode interactions.
- [x] Document hardware, API, safety, and test boundaries.
- [ ] Complete and test the local Python-to-ESP32 serial bridge.
- [ ] Integrate verified device telemetry into the frontend.
- [ ] Add GPS and bench-test location quality.
- [ ] Evaluate cellular alert delivery with consent and test recipients.
- [ ] Conduct a consent-based pilot with clear limitations.

## Contributing

Students and first-time contributors are welcome. Please read the documentation before changing device or alert behaviour. Use test devices and test recipients only. Never commit personal phone numbers, API keys, GPS traces, or other sensitive information.

## License

No license has been selected yet. All rights remain with the repository owner until a license is added.


## Account-based trusted circle demo

The current development branch adds a local account flow:

1. Register two accounts from two phones/browsers using different usernames.
2. Sign in to each account on the same local SURAKSHA server.
3. From the first account, invite the second by username.
4. Accept the invitation from the second account.
5. Enable browser notifications on the receiving phone.
6. Send a test SOS from the first account and observe the in-app floating alert and browser notification on the second account.

The TypeScript server stores account records, password hashes, trusted-circle invitations, and alerts in local JSON files under `./data`. Passwords are hashed with Node.js scrypt. Sessions use HttpOnly cookies, held in server memory (so users must sign in again after a server restart). This is a local demonstration implementation, not a production identity system.

### Live GPS and safe timer

- Browser GPS sharing is opt-in and requires location permission.
- A phone shares its browser-provided coordinates with accepted trusted contacts while the sharing toggle is enabled.
- Safe timer options: 1 minute, 2 minutes, 5 minutes, and 1 hour.
- If the timer expires while the app remains running, the server sends a missed-check-in event to connected trusted-circle clients.
- A timer running only in the browser is not a reliable background alarm if the app is closed, suspended, or the phone loses power. A production timer needs server-side scheduling and a reachable always-on host.

### Notification limitations in offline mode

The app uses a local Server-Sent Events connection and foreground browser notifications. Phones must stay connected to the same Wi-Fi LAN and local server. A foreground floating alert is shown inside the app. Background notification delivery after the PWA is closed is not guaranteed without a supported push delivery service; a completely internet-free network cannot rely on remote push providers. Browser notification permission must be granted on each phone.

The live GPS shown here is the phone browser's GPS/location provider, not yet the watch's NEO-6M GPS. The LoRa gateway firmware still needs to forward watch events to the local API before watch SOS can appear in the account-based trusted circle.
