# Privacy-safe diagnostics schema

Allowed fields for local diagnostics:
- timestamp (UTC)
- component and software version
- event category (connect, disconnect, parse_error, timeout, restart)
- coarse error code
- retry attempt count

Never log raw GPS coordinates, phone numbers, message bodies, pairing codes, API tokens, or full serial payloads. Prefer stable random correlation IDs over personal identifiers. Define retention and deletion before collecting diagnostics outside the developer's machine.