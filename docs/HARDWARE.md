# Hardware integration plan

## First bench prototype

| Part | Purpose | Notes |
|---|---|---|
| ESP32 development board | Main controller | Select board after pin/power review |
| Momentary SOS button | Intentional trigger | Debounce; long-press; cancellation guard |
| Vibration motor + driver | Silent confirmation | Do not drive motor directly from GPIO |
| GPS module | Location fix | Validate fix age and accuracy |
| Cellular modem | SMS/data transport | Check local operator support and peak current |
| Li-ion battery + protected charger | Portable power | Add appropriate regulation and protection |
| Optional IMU | Motion context | Never infer assault from motion alone |
| Optional LoRa pair | Local relay experiment | Check country-specific radio rules and gateway availability |

## Power and safety

- Cellular modems can draw high current bursts; design the supply for the chosen modem's datasheet.
- Use a protected battery and a proper charger/power-path design.
- Keep antenna placement and enclosure testing in the plan.
- Add a physical power indicator and a safe reset procedure.
- Test current draw, temperature, battery runtime, and brownout behavior.

## Integration sequence

1. Button + ESP32 serial event.
2. Add vibration feedback and debounce.
3. Add GPS; expose fix status, age, and accuracy.
4. Add cellular transport and delivery acknowledgement.
5. Add phone pairing or LoRa only after the core path is reliable.

Do not order parts solely from this draft; confirm exact board, modem bands, voltage/current requirements, and local radio rules first.
