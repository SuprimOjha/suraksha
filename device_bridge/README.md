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

Open `http://127.0.0.1:8000/health`. Keep the host bound to localhost. The frontend dev origin is allowed by default.

## API

- `GET /api/device/status` — connection, latest device telemetry, serial ports and recent SOS/button events.
- `POST /api/device/connect` — JSON body `{"port":"COM5"}`; omit port only when exactly one serial port is detected.
- `POST /api/device/disconnect` — close the serial connection.
- `POST /api/device/command` — JSON body `{"command":"ping"}`.

Set `SURAKSHA_SERIAL_PORT` to choose a port automatically. The baud rate defaults to 115200. Never expose this unauthenticated local bridge to the public internet.

## Wire protocol

One UTF-8 JSON object per line. The ESP32 sends telemetry such as `{"type":"telemetry","device_id":"suraksha-esp32","button":"released","uptime_ms":1234}`. A button event uses `{"type":"sos","device_id":"suraksha-esp32","trigger":"physical_button"}`. The bridge can send `{"type":"command","command":"ping"}`; firmware responds with `{"type":"pong"}`.

The bridge records device events locally in memory only. It does not send SMS, call contacts, or contact emergency services.
