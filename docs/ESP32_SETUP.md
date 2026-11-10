# ESP32 + frontend setup

This guide connects the React frontend to an ESP32 over USB using the local Python bridge.

## 1. Upload the firmware
Follow [firmware README](../firmware/esp32/README.md). Connect a momentary button between GPIO 27 and GND. Install ArduinoJson and upload `suraksha_esp32.ino` at 115200 baud. Close Arduino Serial Monitor after upload.

## 2. Start the Python bridge (Windows PowerShell)

```powershell
cd device_bridge
py -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Keep this terminal open. Check `http://127.0.0.1:8000/health`.

## 3. Start the frontend

In a second terminal at the repository root:

```powershell
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`) and select **Device status**. Choose the detected COM port and connect. Press the GPIO 27 button; the device panel should show the latest telemetry and a recent local SOS hardware event.

## 4. Troubleshooting
- **No ports listed:** install the USB-UART driver for your board and reconnect the cable (use a data cable).
- **Port is busy:** close Arduino Serial Monitor and other serial tools.
- **Connect fails:** confirm the COM port in Windows Device Manager and use the same port in the UI.
- **No telemetry:** confirm firmware upload, 115200 baud, and common GND for the button.
- **Browser cannot reach bridge:** keep bridge on 127.0.0.1:8000 and use the local Vite origin. Check the browser console and bridge terminal.

## Safety and security
- Use a test board and test environment only.
- The bridge is unauthenticated and intended for localhost development. Never bind it to 0.0.0.0, deploy it publicly, or forward its port.
- A received serial SOS event is not a delivered emergency alert. No SMS, call, police dispatch, or trusted-contact notification is implemented.
- Do not use this prototype as a personal safety device or rely on it for protection.
