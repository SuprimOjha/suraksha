# Firmware watchdog policy

## Goal
Recover from a stalled loop without generating duplicate SOS events or silently claiming health.

## Requirements
- Configure the ESP32 task watchdog using the API supported by the selected core version.
- Feed the watchdog only after critical loop work completes.
- Emit a boot event with firmware version and reset reason.
- Report a restart or watchdog reset as degraded status in the UI.
- Keep the physical SOS input usable during noncritical telemetry failures.

## Test matrix
Force a controlled task stall, verify reset reason, check duplicate suppression after reboot, and confirm the UI reports restart. Never fault-inject with a live alert recipient.