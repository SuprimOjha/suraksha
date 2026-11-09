# SURAKSHA demo guide

## What works today

- Responsive dashboard navigation.
- Add/remove trusted contacts in browser-local storage.
- SOS demo modal and local activity event.
- 15-minute journey check-in timer.
- Local event history.
- Device status placeholder.

## What is simulated

No real SMS, phone calls, GPS readings, device pairing, LoRa packets, push notifications, or emergency dispatch occurs. The interface must not be used as a real safety service.

## Suggested presentation flow

1. Explain the safety problem and privacy-first design.
2. Show the trusted circle and add a sample contact (never use a real person's number in a public demo).
3. Start a journey timer and perform a check-in.
4. Trigger the SOS demo and explain which delivery stages will be implemented later.
5. Show the hardware integration checklist and failure-mode test plan.

## Reset demo data

Clear the browser's local storage for the site to restore the seeded demo contacts and events.
