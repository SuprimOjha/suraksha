<p align="center">
  <img src="public/Suraksha 2.0 Safety Shield Logo (1).png" alt="SURAKSHA 2.0 logo" width="190" />
</p>

<h1 align="center">SURAKSHA 2.0</h1>

<p align="center"><strong>Your safety. Your signal. Your network.</strong></p>

<p align="center">
  A student-built, hardware-assisted personal safety platform exploring trusted-circle alerts, browser-based location sharing, safe check-ins, and an optional ESP32 + LoRa wearable connection.
</p>

<p align="center">
  <a href="https://suraksha-sss.netlify.app/">Open the SURAKSHA website</a>
</p>

> **Important safety notice:** SURAKSHA is a developing student prototype, not a certified emergency device or emergency-response service. It does not contact police, ambulance services, or emergency operators. Software events and device packets are not proof that help has been dispatched. Do not rely on SURAKSHA as your only way to seek help.

---

## Contents

- [What is SURAKSHA?](#what-is-suraksha)
- [Use the website without a watch](#use-the-website-without-a-watch)
- [Website features](#website-features)
- [Optional watch and LoRa relay setup](#optional-watch-and-lora-relay-setup)
- [How the watch connection is intended to work](#how-the-watch-connection-is-intended-to-work)
- [Pairing a watch to an account](#pairing-a-watch-to-an-account)
- [Hardware and software requirements](#hardware-and-software-requirements)
- [Current implementation status](#current-implementation-status)
- [Technology stack](#technology-stack)
- [Run the project locally](#run-the-project-locally)
- [Configuration and secrets](#configuration-and-secrets)
- [Safety, privacy and responsible testing](#safety-privacy-and-responsible-testing)
- [Contributing](#contributing)
- [License](#license)

## What is SURAKSHA?

SURAKSHA is a personal-safety technology project being developed in Nepal. It combines a web application with an optional wearable concept and a trusted circle chosen by each account holder.

The platform is designed around two ways to participate:

1. **Website-only:** Create an account and use the web dashboard from a phone, tablet or computer. A physical watch and LoRa relay are not required for the website's account, trusted-circle, browser-location and check-in demonstrations.
2. **Optional hardware:** Pair a compatible SURAKSHA watch and, when the hardware integration is ready, use an ESP32/LoRa relay path to forward watch events to the cloud.

You can explore the website without purchasing, assembling or connecting any hardware.

## Use the website without a watch

The website is intended to be useful as a standalone web experience. You only need a supported browser and an internet connection to sign in to the hosted application.

### Getting started

1. Open [suraksha-sss.netlify.app](https://suraksha-sss.netlify.app/).
2. Choose **Sign in** and create an account with your display name, a unique username and a password.
3. Sign in to open your personal dashboard.
4. Open the **Trusted Circle** area and search for someone by their SURAKSHA username.
5. Send an invitation. The other person must have an account and accept the invitation before they become an accepted trusted contact.
6. If you want to share your phone's location, enable location sharing and grant the browser's location permission.
7. Explore the dashboard, alerts and safe-timer features. You can use the website's SOS demonstration without owning a SURAKSHA watch.

### What works without the watch?

| Website capability | Watch required? | Notes |
|---|---:|---|
| Create an account and sign in | No | Uses the hosted account service. |
| Set up a trusted circle | No | Invitees need their own accounts and must accept. |
| Send an SOS from the website | No | Records a website-originated SOS event in the account data. It is not an emergency-service call. |
| Share phone/browser location | No | Optional; uses the browser's geolocation permission and the phone's location provider. |
| View shared trusted-circle locations | No | Only where a trusted contact has opted in and location data is available. |
| Start and complete a safe timer | No | A check-in workflow in the app; do not treat it as a guaranteed emergency alarm. |
| Receive in-app trusted-circle updates | No | Depends on internet access, account permissions and the hosted service. |
| Receive an SOS from a physical watch | Yes | Requires a paired device and a working, tested hardware-to-cloud transport path. |

### Website SOS versus watch SOS

- **Website SOS:** You activate the SOS from the signed-in website. The app attempts to obtain your browser location, records the event in the cloud database and refreshes the dashboard. Location may be unavailable if permission is denied or the device cannot obtain a fix.
- **Watch SOS:** The physical watch creates a device event. The event must travel through a compatible relay/gateway and reach the authenticated watch-event endpoint before it can be recorded for the account.

Neither action contacts police, ambulance services or an emergency operator in the current prototype.

### Browser location sharing

The website can use the phone's own GPS/location provider through the browser. This is separate from the NEO-6M GPS module in the watch.

- Location sharing is opt-in and requires browser permission.
- Keep the website open while testing live browser location.
- A browser location fix can be inaccurate or unavailable, especially indoors.
- Stop sharing when you no longer want your location updated.
- Do not assume background tracking continues after the browser is closed or suspended.

## Website features

- **Account access:** Username-based registration and sign-in.
- **Overview dashboard:** A central place to review your account's safety activity.
- **Trusted Circle:** Search for users, send invitations and accept incoming invitations.
- **Website SOS demonstration:** Record an SOS event from the website without a wearable.
- **Browser location sharing:** Share the location supplied by your phone or computer browser, with permission.
- **Safe timer:** Start a check-in timer and mark yourself safe.
- **Alerts and history:** Review events and location information available to your account.
- **Device area:** Pairing controls and hardware connection status for development/testing.

The exact availability of each capability depends on the deployed version, service configuration, browser permissions and backend status.

## Optional watch and LoRa relay setup

The wearable is an optional hardware extension. It is not necessary to create an account or use the website.

The planned hardware path uses these main components:

| Component | Role |
|---|---|
| SURAKSHA watch ESP32 | Reads the physical SOS input and coordinates watch-side modules. |
| NEO-6M GPS receiver | Provides coordinates when it has a valid satellite fix. |
| SX1278 / Ra-02 LoRa radio | Sends watch packets over a local radio link. |
| Relay ESP32 + Ra-02 | Receives compatible LoRa packets and forwards them to the relay-side host/gateway. |
| Relay computer or gateway | Runs the forwarding service, validates/parses the received packet and sends the authenticated event to the cloud endpoint. |
| SURAKSHA web app and cloud | Associates accepted events with the paired account and stores available event/location data. |

**Important:** The LoRa radio link is not an internet connection. A LoRa relay must be within radio range, use compatible settings and have a separate network path (for example, an internet-connected relay computer) to reach the cloud.

### How the watch connection is intended to work

The intended end-to-end path is:

```text
SURAKSHA WATCH
ESP32 + SOS button + GPS + Ra-02
          |
          | Local LoRa radio packet
          v
LORA RELAY STATION
ESP32 + Ra-02 receiver
          |
          | Serial / local gateway hand-off
          v
RELAY COMPUTER / GATEWAY
Packet parser + device credential
          |
          | HTTPS POST + device token
          v
SURAKSHA WATCH-EVENT ENDPOINT
/.netlify/functions/watch-event
          |
          v
SUPABASE
Device pairing + safety event + GPS records
          |
          v
SURAKSHA WEB DASHBOARD
Account activity and trusted-circle views
```

In more detail:

1. The watch reads an intentional SOS button event and, if available, a valid GPS fix.
2. The watch transmits a compact packet over LoRa.
3. A compatible relay station receives the packet. Both radios must use matching, legally permitted frequency and radio parameters.
4. The relay-side gateway passes the packet to a host process. That process must parse the packet and associate it with the correct paired device.
5. The gateway sends an HTTPS request to `/.netlify/functions/watch-event`, including the device ID, event type, available GPS fields and the private device token in the Authorization bearer header.
6. The endpoint checks the stored device-token hash and pairing status before accepting the event.
7. Accepted events and valid GPS coordinates are written to the relevant Supabase tables. The signed-in website can then display the account's available activity.

### Pairing a watch to an account

The current dashboard includes a **Pair your SURAKSHA Watch** control.

1. Create an account and sign in.
2. Open the Device area of the dashboard.
3. Enter the device ID that the gateway/firmware will use. It must match exactly.
4. Select **Pair device**.
5. Copy the generated device token immediately. It is displayed only once.
6. Store the token securely in the relay computer's environment as `SURAKSHA_DEVICE_TOKEN`.
7. Configure the relay gateway to use that token when it sends events to the watch-event endpoint.

**Never commit the device token to GitHub, put it in a public README, expose it in frontend code, or share it in screenshots.** If a token is lost or exposed, rotate/re-pair the device and update the gateway configuration.

The device endpoint currently accepts these event types:

- `sos` — a paired device SOS event.
- `heartbeat` — a device heartbeat / presence event.

A GPS fix can be included with `gps_valid: true`, `latitude`, `longitude` and optional `gps_accuracy_m`. Coordinates are validated before they are stored.

### LoRa and relay configuration checklist

Before attempting a hardware test:

- Confirm the exact watch and relay board revisions.
- Confirm both Ra-02 modules are wired correctly and powered at the module's required 3.3 V level.
- Attach suitable antennas before transmitting.
- Configure both radios with matching frequency, bandwidth, spreading factor, coding rate, sync word and packet format.
- Confirm the selected frequency and transmit settings comply with local radio regulations.
- Ensure the relay has a stable power source and the gateway has internet access for cloud forwarding.
- Confirm the relay parser preserves the device ID, event type and GPS validity fields.
- Configure the device token only on the trusted relay-side host.
- Test with a non-emergency test account and verify the event timestamp and coordinates in the dashboard.

Do not assume the watch is connected just because it powers on or the relay receives a radio packet. Verify that a fresh authenticated event is accepted by the cloud endpoint.

## Current implementation status

SURAKSHA contains several distinct development paths. They should not be confused with one another:

| Area | Current state |
|---|---|
| Public website and responsive frontend | Implemented; hosted deployment depends on Netlify build/configuration. |
| Supabase account and trusted-circle data model | Implemented in the project; requires correctly configured Supabase and Netlify environment variables. |
| Website-originated SOS event | Implemented as a cloud database event; not an emergency-service dispatch. |
| Browser geolocation sharing | Implemented with browser permission; this is phone/browser location, not watch GPS. |
| Safe timer workflow | Implemented in the web app/database; background reliability and end-to-end notification delivery must not be assumed. |
| Device pairing endpoint | Implemented; generates a one-time device token and stores its hash. |
| Authenticated watch-event endpoint | Implemented for authenticated `sos` and `heartbeat` requests. |
| Watch-to-relay LoRa radio transmission | Requires compatible firmware and real-hardware validation. |
| Relay-to-cloud forwarding process | Must be completed and tested as an integrated gateway path; do not assume the local USB serial bridge automatically forwards LoRa packets to the cloud. |
| End-to-end watch GPS/SOS delivery | Not certified or proven until tested with the actual watch, relay, gateway, cloud and receiving accounts. |

The repository also contains a local USB-serial development bridge. It is a separate bench-testing path for an ESP32 connected to a computer over USB. Its local event display is not, by itself, the LoRa relay-to-cloud integration.

## Technology stack

- **Frontend:** React, TypeScript, Vite, CSS.
- **Backend services:** Netlify Functions.
- **Authentication and database:** Supabase Auth and PostgreSQL.
- **Hardware development:** ESP32 Arduino framework, SX1278 / Ra-02 LoRa, NEO-6M GPS.
- **Local bench bridge:** Python, FastAPI and pyserial.
- **Maps:** MapLibre-based map interface and map data providers.

## Run the project locally

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/SuprimOjha/suraksha.git
cd suraksha
npm install
npm run dev
```

Open the local URL printed by Vite.

The frontend requires the public Supabase URL and publishable/anon key. Netlify Functions that perform privileged operations also require server-side secrets. See [Configuration and secrets](#configuration-and-secrets).

### Run the local USB-serial bridge

The local bridge is intended for development with a USB-connected ESP32. It is not the same as a production LoRa relay gateway.

Windows PowerShell:

```powershell
cd device_bridge
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health`. Keep the bridge bound to localhost. Do not expose this unauthenticated development service to the public internet.

See [docs/ESP32_SETUP.md](docs/ESP32_SETUP.md) for the USB bench setup.

## Configuration and secrets

Configure environment variables in the appropriate local environment or Netlify site settings.

### Frontend build variables

- `VITE_SUPABASE_URL` — Supabase project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (or the legacy `VITE_SUPABASE_ANON_KEY`).

These values are used by the browser client. Never put a service-role key in a `VITE_` variable.

### Server-only variables

- `SUPABASE_URL` — Supabase project URL for Netlify Functions.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role secret, used only by trusted server-side functions.

Never commit server secrets, device tokens, passwords, personal phone numbers or GPS traces. If a secret is accidentally exposed, rotate it immediately.

## Safety, privacy and responsible testing

1. SURAKSHA is a prototype, not a certified personal safety or emergency-response service.
2. Never claim an alert was delivered unless a real delivery acknowledgement confirms it.
3. Distinguish browser GPS, watch GPS, simulated data and unavailable location.
4. Ask for clear permission before sharing location; stop sharing when it is no longer needed.
5. Invite only people who have agreed to be in your trusted circle.
6. Do not infer assault or danger from motion alone.
7. Minimize stored location data and protect credentials.
8. Test false alarms, radio loss, internet loss, low battery, GPS failure and duplicate packets.
9. Use test accounts and test devices only. Do not test with real emergency recipients.
10. In an actual emergency, contact local emergency services directly.

## Repository structure

```text
src/
  components/
  services/
  lib/
  App.tsx
netlify/
  functions/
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
supabase/
  migrations/
public/
  Suraksha 2.0 Safety Shield Logo (1).png
```

## Contributing

Students, makers and first-time contributors are welcome.

- Read the relevant documentation before changing hardware or alert behaviour.
- Keep changes focused and explain what was tested.
- Use test devices, test accounts and test recipients.
- Never commit secrets, private location histories or personal contact details.
- Be precise about what is implemented, simulated, unavailable or awaiting hardware validation.

## License

No open-source license has been selected yet. All rights remain with the repository owner until a license is added.
