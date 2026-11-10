# ESP32 firmware bench validation plan

## Bench setup
- ESP32 dev board with known pinout.
- Momentary push button between GPIO27 and GND.
- USB data cable.
- Arduino IDE with ArduinoJson installed.
- Python bridge installed locally.

## Checks
1. Upload firmware at 115200 baud.
2. Confirm one startup hello JSON line.
3. Confirm telemetry arrives approximately every three seconds.
4. Press and hold the button; exactly one SOS event should be emitted.
5. Release and press again; a second event should be emitted.
6. Send a ping through the bridge and confirm pong.
7. Unplug USB and confirm the UI stops presenting the device as connected.
8. Repeat after a fresh power cycle.

## Record
Board model, firmware commit, ArduinoJson version, cable, operating system, serial port, test date, observed output, and failures. Do not include personal information.

## Safety
Do not connect motors or batteries directly to GPIO. Test with a current-limited USB supply and inspect wiring before power-on. This checklist does not certify the device for real-world safety use.
