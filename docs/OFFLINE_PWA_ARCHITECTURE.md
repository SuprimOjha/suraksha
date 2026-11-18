# SURAKSHA Offline PWA Architecture

## Goal

Deliver an SOS from the ESP32 watch to a second ESP32 LoRa gateway without cellular service or internet. Trusted phones connected to the same local Wi-Fi network can view the event in an installable Progressive Web App (PWA).

This is a local-area safety prototype, not a certified emergency-response service.

## Network topology

```text
Watch: ESP32 #1 + RA-02 + NEO-6M + battery monitor
                 |
                 | LoRa radio (no cellular / no internet)
                 v
Gateway: ESP32 #2 + RA-02
                 |
                 | Wi-Fi LAN (no internet required)
                 v
Local host: Raspberry Pi or laptop
  - TypeScript API
  - append-only local JSONL event store
  - WebSocket event stream
  - PWA static-file hosting
                 |
                 | same local Wi-Fi network
          +------+------+
          |             |
       Phone A        Phone B
       PWA sender     PWA trusted contact
```

The receiver ESP32 is a radio gateway, not a full application server. It should forward validated LoRa packets to a local host over Wi-Fi. A Raspberry Pi or laptop is recommended for the API, database, and PWA hosting. If the gateway is configured as a Wi-Fi access point, it must still have a path to that local host; the AP alone does not provide a durable database or multi-user application server.

## Offline behaviour

- The watch-to-gateway LoRa link works without cellular service or internet, provided both radios are powered, compatible, configured for a legally permitted frequency, and within usable radio range.
- The gateway-to-local-host link uses a private Wi-Fi LAN. It does not require an internet uplink.
- Phones must join that same LAN to receive real-time updates.
- The initial local server stores events in an append-only JSONL file and broadcasts updates over Server-Sent Events (SSE). SQLite migration, deduplication, device enrollment, and phone acknowledgements remain future work.
- The PWA caches its application shell and can show previously synchronized information while disconnected.
- If a phone leaves local Wi-Fi coverage, it cannot receive new gateway events until it reconnects.
- Internet push providers cannot be relied on in a fully offline deployment. Use an open PWA with WebSocket updates and browser notifications while connected. Background delivery while the PWA is closed is not guaranteed by a fully offline web platform.

## PWA hosting and HTTPS

Service workers and installation require a secure context. Production deployment should serve the PWA and API from the same local origin over HTTPS, using a certificate trusted by enrolled phones. A public HTTPS-hosted PWA calling a private gateway's plain HTTP address can be blocked by browser mixed-content and local-network protections. Do not assume a Netlify-hosted page can freely call a local HTTP IP.

For the first bench test, run the PWA and API on a laptop and open it from phones on the same Wi-Fi. Use a trusted local HTTPS certificate before relying on service-worker installation on phones.

## Event delivery and safety states

Use explicit states:

- `radio_received`: gateway received a radio frame.
- `gateway_accepted`: packet passed integrity, replay, and device checks.
- `stored_locally`: local API persisted the event.
- `phone_seen`: a connected PWA acknowledged displaying the event.
- `delivery_unknown`: no phone acknowledgement was received.

Never label a radio transmission as delivered to a trusted contact. The watch should retry an SOS until it receives a gateway acknowledgement or reaches a bounded retry policy. The gateway should deduplicate event IDs and sequence numbers.

## Security and privacy

- Pair devices deliberately; reject unknown device IDs.
- Authenticate gateway-to-server traffic with a device-specific credential.
- Encrypt and authenticate radio payloads with a vetted authenticated-encryption scheme and unique nonces. Do not invent a cryptographic algorithm.
- Add replay protection using a device ID and monotonic sequence number.
- Do not broadcast contact names, phone numbers, or unnecessary personal data over LoRa.
- Store only the location and event history needed for the prototype; provide a clear retention policy.
- Do not expose the local API to the public internet.
- Show GPS unavailable when there is no valid fix. Never substitute demo coordinates for real GPS.

## Implementation milestones

1. Bench-test LoRa watch-to-gateway packets and acknowledgements.
2. Connect gateway ESP32 to a laptop/Raspberry Pi over local Wi-Fi.
3. Implement a TypeScript local API, SQLite event persistence, and WebSocket broadcast.
4. Connect the PWA to the local API and show real telemetry (battery, GPS, RSSI/SNR, last packet).
5. Add local notification permission and visible alert acknowledgements.
6. Add offline app-shell caching and installability.
7. Test packet loss, duplicate packets, gateway reboot, stale GPS, low battery, and phone disconnects.

## Prototype limitation

The existing frontend currently contains simulated dashboard flows and a local USB-serial Python bridge. This architecture document defines the target offline LoRa network; it does not claim that the radio gateway, cloud-free multi-phone notifications, or device telemetry are already implemented.
