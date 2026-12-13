# SURAKSHA username auth, GPS trail and LoRa relay deployment

## Username-only accounts
Netlify function `/.netlify/functions/register` creates a confirmed Supabase Auth identity using an internal non-deliverable identity (`<username>@users.suraksha.invalid`). The user never enters an email address and no confirmation email is sent. The frontend signs in using that internal identity after registration.

Set Netlify environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)
- `SUPABASE_URL` (same project URL)
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never use a VITE_ prefix)

Run migration `20261121000000_watch_tracking.sql` after the existing cloud dashboard migration. Do not expose the service-role key in browser code. Username-only accounts do not have email-based password recovery; implement a separately verified recovery method before production.

## Map
The incident map uses MapLibre GL JS with OpenFreeMap's Bright style. It plots the first SOS GPS fix, later recorded GPS points, and the latest known location. GPS accuracy is shown as device-reported accuracy and must not be confused with basemap precision. OpenStreetMap contributors provide underlying map data; keep map attribution visible. OpenStreetMap's standard tile server is not a production bulk tile service.

## Watch hardware (ESP32 DevKit V1)
- SH1106 OLED: SDA GPIO21, SCL GPIO22, VCC 3.3V, GND GND; I2C address 0x3C.
- NEO-6M: GPS TX → ESP32 GPIO16 (RX2), GPS RX → GPIO17 (TX2), common GND, suitable regulated supply.
- SOS momentary switch: GPIO32 to GND (INPUT_PULLUP).
- RA-02: 3.3V to 3V3, GND common, NSS GPIO5, SCK GPIO18, MOSI GPIO23, MISO GPIO19, RESET GPIO14, DIO0 GPIO2.

## LoRa relay station (second ESP32 DevKit V1 + RA-02)
Use the same RA-02 SPI pins and radio settings as the watch. Connect relay ESP32 to the computer by USB and run the existing Python device bridge on that computer. The Python bridge forwards LoRa SOS and 30-second heartbeat/GPS messages to the production Netlify watch-event endpoint. The bridge defaults to `https://suraksha-sss.netlify.app/.netlify/functions/watch-event`; set `SURAKSHA_CLOUD_EVENT_URL` only when intentionally using another deployment. Set `SURAKSHA_DEVICE_TOKEN` on the relay computer after pairing the watch from the signed-in production website.

The firmware in this PR defines the radio packet format and USB serial output. The cloud endpoint must validate the gateway token and match `device_id` to an active row in `device_pairs` before inserting a watch SOS. Do not claim a successful emergency notification until the relay-to-cloud-to-Supabase path is tested end to end.

## Map and safety limitations
A GPS breadcrumb is a series of received fixes, not a guaranteed road route. It may contain gaps when GPS or LoRa is unavailable. The map displays the recorded track, not a guessed road route. The system is a prototype and does not call police or emergency services.

## Pairing and relay forwarding
1. Apply the migration first.
2. Sign in to the website and open Device & GPS → Pair your SURAKSHA Watch.
3. Use device ID `SURAKSHA-WATCH-01`, then copy the one-time device token.
4. On the relay computer set `SURAKSHA_CLOUD_EVENT_URL=https://suraksha-sss.netlify.app/.netlify/functions/watch-event` and `SURAKSHA_DEVICE_TOKEN=<copied-token>` before starting the Python bridge.
5. The relay ESP32 USB serial output is forwarded by the bridge to the authenticated Netlify function. Only the paired device ID + matching secret is accepted.

## Start the relay USB bridge on Windows
The relay ESP32 is attached to the computer by USB, so a small local bridge process is required; Netlify cannot directly access a PC COM port.

From the repository root in PowerShell:
```powershell
python -m pip install -r device_bridge/requirements.txt
$env:SURAKSHA_DEVICE_TOKEN = "PASTE_THE_ONE_TIME_DEVICE_TOKEN"
# Optional: override the production endpoint only when using another deployment.
# $env:SURAKSHA_CLOUD_EVENT_URL = "https://your-other-site.netlify.app/.netlify/functions/watch-event"
cd device_bridge
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```
Then open https://suraksha-sss.netlify.app/ on the same computer that has the relay ESP32 connected by USB. Sign in, open Device & GPS → Pair your SURAKSHA Watch, pair device ID `SURAKSHA-WATCH-01`, and copy the one-time token into the relay computer environment. Start the bridge, then select the relay ESP32 COM port in ESP32 connection and click Connect device. The hosted page talks to the local bridge at `http://127.0.0.1:8000`; the bridge forwards device events to the production Netlify Function over HTTPS. The bridge allows the production website origin by default. Keep this process running while the watch/relay is in use. The device token belongs only on this relay computer; never paste it into either ESP32 sketch or commit it to GitHub.
