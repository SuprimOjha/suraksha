# SURAKSHA LoRa Packet Protocol (Draft)

This document defines a draft for bench testing. It is not yet implemented in the ESP32 firmware.

## Radio roles

- Watch node: ESP32 #1 + RA-02; transmits SOS and periodic telemetry.
- Gateway node: ESP32 #2 + RA-02; receives, validates, acknowledges, and forwards packets over local Wi-Fi.

Both RA-02 modules must use compatible radio settings and a frequency permitted for the deployment location. Verify local spectrum rules before field operation.

## Message fields

The logical event model should contain:

- protocol version
- message type: telemetry, SOS, acknowledgement, heartbeat
- network ID
- device ID
- monotonic sequence number
- event ID
- event timestamp (UTC when available)
- GPS-valid flag
- latitude and longitude (only when GPS fix is valid)
- GPS accuracy / fix age
- battery millivolts and estimated percentage
- optional device status flags

Do not transmit contact details or user identity in clear text.

## Wire format

Prefer a compact, versioned binary frame over verbose JSON to reduce airtime. Define fixed field widths, byte order, valid ranges, and maximum frame length in firmware documentation before implementation. Protect frames with authenticated encryption using a vetted library and unique per-message nonces. A CRC can help detect accidental corruption but is not authentication.

## Acknowledgement and retry

1. Watch sends an SOS with a unique event ID and sequence number.
2. Gateway validates frame integrity, authentication, network ID, device registration, and replay window.
3. Gateway sends an acknowledgement containing the event ID and accepted/rejected result.
4. Watch retries with bounded backoff if no acknowledgement arrives.
5. Gateway deduplicates repeated SOS frames and forwards each accepted event to the local API.
6. Local API persists the event before acknowledging the gateway.
7. Connected PWA clients acknowledge that they have displayed the event.

A gateway acknowledgement means only that the gateway accepted the radio event. It does not mean a trusted person has seen it.

## Telemetry

Send battery voltage measured through a correctly designed ADC divider and calibrated against a multimeter. Battery percentage must be estimated for the actual battery chemistry and discharge curve; a voltage-only estimate is approximate. Use a fuel-gauge IC if reliable state-of-charge reporting is required.

GPS data must include a valid-fix indicator and fix age. Do not treat stale coordinates as a live position.

## Gateway uplink

The gateway forwards accepted frames to the local TypeScript server over the private Wi-Fi network. Include gateway ID, received timestamp, RSSI, and SNR as gateway metadata. The local server must validate the gateway credential and deduplicate events.

## Bench-test cases

- Valid SOS frame and acknowledgement.
- Missing acknowledgement and retransmission.
- Duplicate frame.
- Out-of-order sequence number.
- Invalid authentication tag.
- Invalid GPS fix.
- Low battery.
- Gateway Wi-Fi disconnected while LoRa reception continues.
- Local server restarted and event replay/recovery.
- Two trusted phones connected and disconnected independently.
