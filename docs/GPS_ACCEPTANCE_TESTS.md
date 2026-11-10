# GPS acceptance tests

This is a test specification, not evidence that GPS hardware has been tested.

## Bench cases
- No antenna / indoor: status remains no-fix; never display a previous fix as live.
- Valid fix: latitude, longitude, accuracy, source, and timestamp are present.
- Stale fix: mark stale after 120 seconds; preserve the original timestamp.
- Poor accuracy: show reported accuracy and warn above 50 m.
- Invalid coordinates: reject NaN, infinity, and out-of-range values.
- Clock skew: reject timestamps more than 30 seconds in the future.
- Permission denied: show unavailable and explain how to enable it.

## Field protocol
1. Obtain explicit consent from wearer and test participants.
2. Use a private test route and non-emergency test account.
3. Compare 20 outdoor fixes with a reference; record accuracy and time-to-first-fix.
4. Repeat near buildings and indoors; record loss and reacquisition.
5. Delete raw traces after analysis; publish aggregate results only.

Do not call location sharing reliable until freshness, accuracy, dropout, and privacy tests pass on selected hardware.