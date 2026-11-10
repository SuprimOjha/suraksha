# Browser geolocation manual test notes

The geolocation helper is browser-dependent and should be tested in a browser runner before integration.

| Scenario | Expected result |
|---|---|
| Browser has no geolocation API | Reject with unsupported message |
| Permission denied | Reject with explicit permission message |
| User ignores prompt | Reject on timeout |
| One-time permission granted | Return coordinates, reported accuracy, and source timestamp |
| Stale cached reading | Request uses maximumAge 0 |
| Secure context unavailable | Browser-specific failure is shown without claiming a fix |

Never persist or transmit the returned fix without a separate, explicit sharing action.