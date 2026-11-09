# System architecture

## Prototype boundary

The current frontend is a simulation. It does not send SMS, place calls, obtain GPS fixes, or connect to a wearable.

## Target data flow

1. Wearable detects an intentional SOS input.
2. Device creates a signed, uniquely identified event.
3. A transport (cellular, paired phone, or deployed LoRa gateway) forwards it.
4. Backend authenticates the device, validates the event, and records delivery attempts.
5. Verified trusted contacts receive a minimal alert and consented location link.
6. Device/app displays an honest delivery acknowledgement.

## Transport constraints

- Cellular: depends on modem bands, SIM provisioning, operator coverage, and power supply.
- BLE: requires a nearby paired phone and app permissions.
- LoRa: requires compatible regional frequency configuration and deployed gateways; it is not an internet connection by itself.
- GPS: requires a usable satellite view and can be unavailable indoors.

## Event lifecycle

`created -> queued -> sent_to_provider -> acknowledged`

Failure states should remain visible: `location_unavailable`, `network_unavailable`, `provider_rejected`, `delivery_unknown`. Never label a queued alert as delivered.
