# Firmware protocol v1 proposal

## Envelope
Every serial message is a single UTF-8 JSON object terminated by LF. Maximum payload: 1024 bytes. Unknown message types are ignored and recorded as diagnostics.

## Required fields
- `protocol_version`: integer, initially 1.
- `device_id`: stable non-secret identifier.
- `type`: hello, telemetry, sos, pong, or diagnostic.
- `sequence`: monotonically increasing per boot.
- `uptime_ms`: unsigned millisecond counter.

## Compatibility
Receivers must reject malformed envelopes, tolerate additional optional fields, and never treat an unrecognized event as SOS. Breaking changes require a new protocol version and migration tests.

The current firmware does not yet implement this proposed envelope.