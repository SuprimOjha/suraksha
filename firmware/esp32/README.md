# ESP32 firmware

## Requirements
- ESP32 development board.
- Momentary push button.
- Arduino IDE or PlatformIO.
- ArduinoJson library (install through Arduino Library Manager).

## Wiring
- Button terminal 1 → GPIO 27.
- Button terminal 2 → GND.
- Optional external status LED → use the board's built-in GPIO 2 LED where supported. If using an external LED, add a suitable current-limiting resistor and confirm your board's pinout.

The button uses `INPUT_PULLUP`, so pressed reads LOW. Do not connect a battery, GSM modem, vibration motor, or other load directly to a GPIO pin.

## Upload
1. Open `firmware/esp32/suraksha_esp32.ino` in Arduino IDE.
2. Install ArduinoJson.
3. Select the correct ESP32 board and USB serial port.
4. Upload at 115200 baud.
5. Open Serial Monitor at 115200 to inspect JSON lines, then close it before connecting the Python bridge (only one program can own the serial port).

## Protocol
- Startup: `hello` JSON message.
- Every 3 seconds: `telemetry` with button state and uptime.
- Press button: one `sos` event; release rearms it.
- Bridge ping command: firmware replies with `pong`.

The SOS event is only a local hardware signal for bench testing. It does not transmit location, send SMS, call anyone, or request emergency services.
