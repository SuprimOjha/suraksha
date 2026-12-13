# Local ESP32 bridge

A small FastAPI service that exposes a local HTTP API to the React frontend and forwards JSON-line messages over USB serial.

## Setup

```powershell
cd device_bridge
py -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/health`. Keep the host bound to localhost. The production website origin `https://suraksha-sss.netlify.app` and local Vite development origins are allowed by default. When you use the hosted website, open it on the same computer that runs this bridge and has the relay ESP32 connected by USB.

## Production account pairing and cloud forwarding

1. Open [SURAKSHA](https://suraksha-sss.netlify.app/) and sign in.
2. Open Device & GPS → Pair your SURAKSHA Watch.
3. Pair device ID `SURAKSHA-WATCH-01` and copy the one-time token.
4. Set the token in the relay computer's PowerShell session before starting the bridge:

   ```powershell
   $env:SURAKSHA_DEVICE_TOKEN = "PASTE_THE_ONE_TIME_DEVICE_TOKEN"
   ```

5. The bridge sends accepted watch packets to the production endpoint by default:
   `https://suraksha-sss.netlify.app/.netlify/functions/watch-event`

   Set `SURAKSHA_CLOUD_EVENT_URL` only if you intentionally use a different deployment.

The hosted page uses `http://127.0.0.1:8000` only to reach the USB serial bridge on the same computer. Pairing and cloud event storage use the production Netlify website and Supabase. Never put the one-time device token in firmware, frontend code, or GitHub.

## API

- `GET /api/device/status` — connection, latest device telemetry, serial ports and recent SOS/button events.
- `POST /api/device/connect` — JSON body `{"port":"COM5"}`; omit port only when exactly one serial port is detected.
- `POST /api/device/disconnect` — close the serial connection.
- `POST /api/device/command` — JSON body `{"command":"ping"}`.

Set `SURAKSHA_SERIAL_PORT` to choose a port automatically. The baud rate defaults to 115200. Never expose this unauthenticated local bridge to the public internet.

## Wire protocol

One UTF-8 JSON object per line. The ESP32 sends telemetry such as `{"type":"telemetry","device_id":"suraksha-esp32","button":"released","uptime_ms":1234}`. A button event uses `{"type":"sos","device_id":"suraksha-esp32","trigger":"physical_button"}`. The bridge can send `{"type":"command","command":"ping"}`; firmware responds with `{"type":"pong"}`.

The bridge records device events locally in memory only. It does not send SMS, call contacts, or contact emergency services.
