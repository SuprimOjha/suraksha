# Hardware integration acceptance checklist

## ESP32 + button
- [ ] Correct pinout and pull-up verified.
- [ ] Debounce tested over 100 presses.
- [ ] Held-button behavior and release re-arm verified.
- [ ] Brownout and reboot behavior documented.

## GPS
- [ ] Valid fix, accuracy, and timestamp exposed.
- [ ] No-fix and stale-fix states tested.
- [ ] Permission and consent flow reviewed.

## Cellular
- [ ] Modem bands and local carrier compatibility confirmed.
- [ ] Peak current supply validated.
- [ ] Test recipient ownership verified.
- [ ] Provider receipt semantics understood.

## Enclosure and power
- [ ] Battery protection and charger reviewed.
- [ ] Thermal and runtime tests recorded.
- [ ] Accidental button presses evaluated.

No feature is accepted solely because it compiles.