# Hardware procurement and compatibility checklist

Confirm exact model and electrical requirements before purchase.

| Part | Verify |
|---|---|
| ESP32 board | Module revision, USB-UART chip, pinout, 3.3 V logic |
| GPS receiver | Antenna, constellations, update rate, UART voltage |
| Cellular modem | Exact variant, operator bands, SIM, peak current, antenna |
| Battery | Chemistry, protection, capacity, charger compatibility |
| Vibration motor | Rated voltage/current and driver circuit |
| IMU | I2C address, logic voltage, library support |
| LoRa module | Frequency band, certification, antenna, local legal limits |
| Enclosure | Button access, strain relief, heat, comfort |

Cellular radios can draw high current bursts. Never power a modem from an ESP32 3.3 V pin. Use a regulator rated for the module's peak current and a common ground.

Record vendor, exact model, datasheet, voltage, peak current, interface, and return policy. Test one module at a time.
