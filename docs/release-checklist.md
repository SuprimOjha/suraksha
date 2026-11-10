# Prototype release readiness checklist

## Product clarity
- [ ] Demo versus real hardware states are visually distinct.
- [ ] No copy promises rescue, dispatch, or guaranteed delivery.
- [ ] Emergency information is verified for the pilot location.
- [ ] A non-digital fallback is explained.

## Frontend
- [ ] Mobile and desktop layouts checked.
- [ ] Keyboard navigation and visible focus checked.
- [ ] Form validation and empty states checked.
- [ ] Browser storage failure is handled.
- [ ] No real contact details or location examples committed.

## Device bridge
- [ ] Bound to 127.0.0.1 only.
- [ ] Correct COM/serial port verified.
- [ ] Port-busy and unplugged-device cases tested.
- [ ] Malformed serial lines are ignored safely.
- [ ] Event buffer limits verified.

## Hardware
- [ ] Correct ESP32 board and pinout confirmed.
- [ ] Button wiring and debounce tested.
- [ ] Power source and battery safety reviewed.
- [ ] GPS fix quality tested outdoors and indoors.
- [ ] Cellular modem/network compatibility verified.
- [ ] Radio compliance checked before LoRa use.

## Governance
- [ ] Consent text approved.
- [ ] Data retention and deletion tested.
- [ ] Adult-supervised pilot plan approved where required.
- [ ] No participant relies on the prototype for protection.
