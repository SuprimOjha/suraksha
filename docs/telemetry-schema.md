# Device telemetry schema

The current firmware uses newline-delimited JSON over USB serial.

## Startup message
```json
{"type":"hello","device_id":"suraksha-esp32","firmware":"0.1.0","transport":"usb_serial"}
```

## Telemetry message
```json
{"type":"telemetry","device_id":"suraksha-esp32","button":"released","uptime_ms":1234,"transport":"usb_serial"}
```

## Button event
```json
{"type":"sos","device_id":"suraksha-esp32","trigger":"physical_button","uptime_ms":1234}
```

## Bridge command and response
```json
{"type":"command","command":"ping"}
{"type":"pong","device_id":"suraksha-esp32","uptime_ms":1234}
```

## Rules
- One JSON object per line, UTF-8 encoded, newline terminated.
- Unknown message types must not trigger an alert.
- Device uptime is not a wall-clock timestamp.
- Add a unique event ID, sequence number, and authenticated device identity before network delivery is implemented.
- A serial SOS event is not an alert delivery receipt.
