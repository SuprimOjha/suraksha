""""Local USB-serial bridge between the SURAKSHA web app and an ESP32.

Run locally only. This service is intentionally not an emergency dispatch service.
"""
from __future__ import annotations

import json
import os
import threading
import time
import urllib.request
import urllib.error
from collections import deque
from datetime import datetime, timezone
from typing import Any

import serial
from serial.tools import list_ports
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from protocol import decode_message

APP_NAME = "SURAKSHA Device Bridge"
BAUD_RATE = int(os.getenv("SURAKSHA_BAUD", "115200"))
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "SURAKSHA_ALLOWED_ORIGINS",
        "https://suraksha-sss.netlify.app,http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app = FastAPI(title=APP_NAME, version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def allow_local_network_preflight(request, call_next):
    """Permit browser Private Network Access preflights from explicitly allowed origins."""
    response = await call_next(request)
    if request.headers.get("access-control-request-private-network") == "true":
        response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


class ConnectRequest(BaseModel):
    port: str | None = Field(default=None, description="Serial port, e.g. COM5 or /dev/ttyUSB0")


class CommandRequest(BaseModel):
    command: str = Field(pattern="^ping$")


class PairTokenRequest(BaseModel):
    token: str = Field(min_length=24, max_length=512)


class SerialBridge:
    def __init__(self) -> None:
        self.serial: serial.Serial | None = None
        self.lock = threading.RLock()
        self.reader: threading.Thread | None = None
        self.stop_event = threading.Event()
        self.last_message: dict[str, Any] | None = None
        self.last_seen: str | None = None
        self.last_error: str | None = None
        self.events: deque[dict[str, Any]] = deque(maxlen=30)
        # The hosted pairing page can hand the freshly generated token to this
        # local process. It stays in memory and is never written to firmware/Git.
        self.device_token = os.getenv("SURAKSHA_DEVICE_TOKEN", "").strip()

    def ports(self) -> list[dict[str, str]]:
        return [{"device": p.device, "description": p.description} for p in list_ports.comports()]

    def set_device_token(self, token: str) -> dict[str, bool]:
        self.device_token = token.strip()
        return {"configured": bool(self.device_token)}

    def connect(self, requested_port: str | None) -> dict[str, Any]:
        with self.lock:
            if self.serial and self.serial.is_open:
                return self.status()
            available = self.ports()
            port = requested_port or os.getenv("SURAKSHA_SERIAL_PORT")
            if not port:
                if len(available) == 1:
                    port = available[0]["device"]
                else:
                    raise HTTPException(
                        status_code=400,
                        detail={"message": "Choose a serial port.", "available_ports": available},
                    )
            if requested_port and port not in {item["device"] for item in available}:
                raise HTTPException(status_code=400, detail="Requested serial port was not detected.")
            try:
                self.serial = serial.Serial(port, BAUD_RATE, timeout=0.25, write_timeout=1)
                self.stop_event.clear()
                self.last_error = None
                self.reader = threading.Thread(target=self._read_loop, daemon=True)
                self.reader.start()
                return self.status()
            except (serial.SerialException, OSError) as exc:
                self.serial = None
                self.last_error = str(exc)
                raise HTTPException(status_code=503, detail=f"Could not open {port}: {exc}") from exc

    def disconnect(self) -> dict[str, Any]:
        self.stop_event.set()
        with self.lock:
            if self.serial:
                try:
                    self.serial.close()
                finally:
                    self.serial = None
        return self.status()

    def _read_loop(self) -> None:
        while not self.stop_event.is_set():
            connection = None
            try:
                with self.lock:
                    connection = self.serial
                if not connection or not connection.is_open:
                    break
                raw = connection.read_until(expected=b"\\n", size=1024)
                if not raw:
                    continue
                if len(raw) >= 1024 and not raw.endswith(b"\\n"):
                    self.last_error = "Ignored an oversized serial message."
                    continue
                message = decode_message(raw)
                if message is None:
                    self.last_error = "Ignored an invalid serial JSON message."
                    continue
                self.last_message = message
                self.last_seen = datetime.now(timezone.utc).isoformat()
                self.last_error = None
                message_type = message.get("type")
                if message_type in {"sos", "button"}:
                    self.events.append({"received_at": self.last_seen, **message})
                    self._forward_cloud_event(message)
                elif message_type == "heartbeat":
                    self._forward_cloud_event(message)
            except (UnicodeDecodeError, json.JSONDecodeError):
                self.last_error = "Ignored a non-JSON serial line."
            except (serial.SerialException, OSError) as exc:
                self.last_error = str(exc)
                with self.lock:
                    if self.serial is connection and self.serial:
                        try:
                            self.serial.close()
                        except (serial.SerialException, OSError):
                            pass
                        self.serial = None
                break
            time.sleep(0.01)

    def _forward_cloud_event(self, message: dict[str, Any]) -> None:
        endpoint = os.getenv(
            "SURAKSHA_CLOUD_EVENT_URL",
            "https://suraksha-sss.netlify.app/.netlify/functions/watch-event",
        ).strip()
        token = self.device_token or os.getenv("SURAKSHA_DEVICE_TOKEN", "").strip()
        if not endpoint or not token:
            self.last_error = "Device event received locally; pair the watch from the website to configure cloud forwarding."
            return
        message_type = message.get("type")
        payload = {
            "device_id": message.get("device_id"),
            "event": "sos" if message_type in {"sos", "button"} else "heartbeat",
            "latitude": message.get("latitude"),
            "longitude": message.get("longitude"),
            "gps_valid": bool(message.get("gps_valid")),
            "gps_accuracy_m": message.get("gps_accuracy_m"),
            "source": "lora_relay",
            "sequence": message.get("seq"),
        }
        request = urllib.request.Request(
            endpoint,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=8) as response:
                if response.status < 200 or response.status >= 300:
                    self.last_error = f"Cloud forwarding returned HTTP {response.status}."
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            self.last_error = f"Cloud forwarding failed: {exc}"

    def command(self, command: str) -> dict[str, Any]:
        with self.lock:
            if not self.serial or not self.serial.is_open:
                raise HTTPException(status_code=409, detail="ESP32 is not connected.")
            payload = json.dumps({"type": "command", "command": command}) + "\\n"
            try:
                self.serial.write(payload.encode("utf-8"))
                self.serial.flush()
            except (serial.SerialException, OSError) as exc:
                self.last_error = str(exc)
                raise HTTPException(status_code=503, detail="Serial command failed.") from exc
        return {"accepted": True, "command": command, "sent_at": datetime.now(timezone.utc).isoformat()}

    def status(self) -> dict[str, Any]:
        connected = bool(self.serial and self.serial.is_open)
        last_seen_at = datetime.fromisoformat(self.last_seen) if self.last_seen else None
        telemetry_stale = bool(connected and (last_seen_at is None or (datetime.now(timezone.utc) - last_seen_at).total_seconds() > 10))
        return {
            "connected": connected,
            "telemetry_stale": telemetry_stale,
            "port": self.serial.port if connected else None,
            "baud_rate": BAUD_RATE,
            "device": self.last_message,
            "last_seen": self.last_seen,
            "last_error": self.last_error,
            "available_ports": self.ports(),
            "recent_events": list(self.events),
            "token_configured": bool(self.device_token or os.getenv("SURAKSHA_DEVICE_TOKEN", "").strip()),
        }


bridge = SerialBridge()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": APP_NAME}


@app.get("/api/device/status")
def device_status() -> dict[str, Any]:
    return bridge.status()


@app.post("/api/device/pair-token")
def device_pair_token(request: PairTokenRequest) -> dict[str, bool]:
    return bridge.set_device_token(request.token)


@app.post("/api/device/connect")
def device_connect(request: ConnectRequest) -> dict[str, Any]:
    return bridge.connect(request.port)


@app.post("/api/device/disconnect")
def device_disconnect() -> dict[str, Any]:
    return bridge.disconnect()


@app.post("/api/device/command")
def device_command(request: CommandRequest) -> dict[str, Any]:
    return bridge.command(request.command)
