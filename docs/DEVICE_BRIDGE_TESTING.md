# Device bridge validation checklist

Run these checks before attempting a hardware demo:

1. Create and activate a Python virtual environment.
2. Install `device_bridge/requirements.txt`.
3. Run `python -m compileall -q main.py protocol.py` from `device_bridge/`.
4. Run `python -m unittest discover -s tests -v` from `device_bridge/`.
5. Start Uvicorn and confirm `GET /health` returns `{"status":"ok"}`.
6. With no board attached, confirm the status endpoint reports disconnected rather than inventing telemetry.
7. Connect the ESP32, confirm hello/telemetry arrives, then press and release the physical button and confirm one SOS event per press.
8. Disconnect USB while connected and confirm the bridge reports a serial error rather than claiming the device is online.

The automated checks validate the JSON-lines protocol and Python syntax. They do not replace testing with the actual ESP32, cable, serial driver, or target hardware.
