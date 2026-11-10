# Offline and degraded-network behavior

SURAKSHA must communicate uncertainty rather than hide it.

## States
- **Device disconnected:** no active serial connection.
- **Bridge unavailable:** frontend cannot reach local FastAPI.
- **Device stale:** bridge is running but no recent telemetry arrived within the configured freshness window.
- **GPS unavailable:** no valid fix is available.
- **Network unavailable:** modem reports no usable network (future integration).
- **Delivery unknown:** a request was attempted but no provider receipt is available.
- **Delivery failed:** provider explicitly reported failure.
- **Delivered:** only after a provider's verifiable delivery receipt; not after a local button press.

## UX rules
- Keep the last known value with its timestamp and a stale label.
- Never replace missing data with a sample coordinate.
- Offer retry only when retry is safe and idempotent.
- Do not repeatedly send emergency messages because a network reconnects.
- Keep a clear manual fallback instruction in any future pilot.

## Tests
Disconnect USB, stop the bridge, block network access, send malformed telemetry, and simulate stale timestamps. Confirm that the UI never displays a false green/ready state.
