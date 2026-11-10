# Battery test protocol

Do not claim runtime from a single voltage reading.

## Before testing
- Select the protected cell, charger, regulator, and modem from datasheets.
- Verify polarity, protection, peak-current capability, and thermal limits.
- Use a current-limited bench supply for first power-up.

## Measurements
Record voltage, current, board temperature, modem transmit bursts, brownouts, and elapsed time at one-minute intervals. Repeat at idle, telemetry, vibration, GPS acquisition, and cellular transmission loads.

## Pass criteria
- No component exceeds datasheet temperature or current limits.
- Brownout is detected and shown as degraded state.
- Low-battery warning is calibrated against measured discharge curves.
- Alert flow never claims delivery when power is lost.

Never connect a Li-ion cell directly to an ESP32 GPIO or unprotected charging circuit.