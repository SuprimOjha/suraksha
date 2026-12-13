# Local ESP32 bridge

A small FastAPI service that exposes a local HTTP API to the SURAKSHA web app and forwards JSON-line messages over USB serial.

## Setup

From the repository root, install frontend dependencies:

```powershell
npm install
```

Install and start the local USB bridge:

```powershell
cd device_bridge
py -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

Keep the bridge bound to loopback. Do not expose this unauthenticated local hardware-control API to the public internet.

## Pair from either website URL

The same pairing flow works from the local Vite website and the production website:

- Local development: `http://localhost:5173`
- Production: [https://suraksha-sss.netlify.app/](https://suraksha-sss.netlify.app/)

For production pairing, open the production URL on the **same computer** that has the relay ESP32 connected by USB, and start the local bridge first. The browser may ask permission to access devices on your local network; allow it for SURAKSHA.

1. Sign in to SURAKSHA.
2. Open Device & GPS → Pair your SURAKSHA Watch.
3. Enter the device ID configured in the watch/relay firmware (default UI value: `SURAKSHA-WATCH-01`).
4. Select **Pair device**.
5. The hosted pairing function creates the account pairing. The page then sends the newly generated token directly to the local bridge at `http://127.0.0.1:8000`.
6. If the bridge is not running or the browser blocks local access, account pairing still succeeds. The one-time token is displayed so you can configure it manually in the bridge process:

   ```powershell
   $env:SURAKSHA_DEVICE_TOKEN = "PASTE_THE_ONE_TIME_DEVICE_TOKEN"
   ```

   Restart the bridge after setting the variable.

The bridge keeps a token received from the pairing page in process memory only. It is not written to disk, frontend storage, firmware, or GitHub. Pair again after restarting the bridge if you want the page to configure it automatically.

## Cloud forwarding

The bridge forwards received SOS and heartbeat packets to the production Netlify function by default:

`https://suraksha-sss.netlify.app/.netlify/functions/watch-event`

Set `SURAKSHA_CLOUD_EVENT_URL` only if you intentionally use another deployment. The computer running the bridge needs internet access for cloud updates; the watch and relay ESP32 do not need Wi-Fi.

## API

- `GET /health` — bridge health.
- `GET /api/device/status` — connection, latest telemetry, serial ports and recent events.
- `POST /api/device/pair-token` — configure the paired device token in bridge memory.
- `POST /api/device/connect` — JSON body `{"port":"COM5"}`; omit port only when exactly one serial port is detected.
- `POST /api/device/disconnect` — close the serial connection.
- `POST /api/device/command` — JSON body `{"command":"ping"}`.

Set `SURAKSHA_SERIAL_PORT` to choose a port automatically. The baud rate defaults to 115200. The production website origin and local Vite origins are allowed by default; override with `SURAKSHA_ALLOWED_ORIGINS` if needed.

## Wire protocol

One UTF-8 JSON object per line. The ESP32 sends telemetry such as `{"type":"telemetry","device_id":"suraksha-esp32","button":"released","uptime_ms":1234}`. A button event uses `{"type":"sos","device_id":"suraksha-esp32","trigger":"physical_button"}`. The bridge can send `{"type":"command","command":"ping"}`; firmware responds with `{"type":"pong"}`.

The bridge records device events locally in memory only. It does not send SMS, call contacts, or contact emergency services.
