# Local bridge deployment hardening

The bridge is a development-only USB serial service.

- Bind to loopback only; do not use `--host 0.0.0.0` for personal-device use.
- Keep allowed frontend origins explicit.
- Do not forward the bridge port from a router or tunnel.
- Run under an unprivileged local account.
- Close the bridge when the device is not being tested.
- Do not expose debug endpoints or serial payload logs publicly.
- Keep dependencies patched and pin tested versions before release.
- Treat physical USB access as privileged.

CORS is not authentication. A local-only service still needs careful origin and network boundaries.