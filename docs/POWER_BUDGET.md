# Hardware power budget worksheet

Fill this with measured datasheet values for the exact parts selected. Do not estimate from generic module names.

| Load | Typical current | Peak current | Supply rail | Measured? |
|---|---:|---:|---|---|
| ESP32 board | TBD | TBD | TBD | No |
| GPS receiver | TBD | TBD | TBD | No |
| Cellular modem | TBD | TBD | TBD | No |
| Vibration motor + driver | TBD | TBD | TBD | No |
| LEDs and sensors | TBD | TBD | TBD | No |

Check regulator efficiency, transient response, battery protection, wiring resistance, connector rating, and thermal rise. Cellular peak current often dominates supply design; confirm from the modem datasheet. No battery life estimate until measured load profiles are available.