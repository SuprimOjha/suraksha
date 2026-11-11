# Browser location sanity checks

- Reject latitude/longitude outside valid geographic ranges.
- Reject NaN/infinite coordinates and non-positive accuracy.
- Reject fixes older than the configured freshness window or more than 30 seconds in the future.
- Reject fixes whose reported accuracy exceeds the configured maximum.
- This is a display-quality check, not a guarantee of GPS accuracy or emergency response.
