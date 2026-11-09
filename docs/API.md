# Draft API contract

All endpoints below are proposed. They are not implemented or connected to an emergency service yet.

## Authentication

Use short-lived authenticated sessions for app users and device-scoped credentials for wearables. Never put secrets in frontend code. Apply rate limits, input validation, replay protection, and audit logging.

## Endpoints

- `POST /v1/alerts` — create an SOS event.
- `GET /v1/alerts/{alertId}` — read event and delivery state.
- `POST /v1/devices/{deviceId}/locations` — submit a timestamped location fix.
- `GET /v1/contacts` — list the signed-in user's trusted contacts.
- `POST /v1/contacts` — add a contact and initiate verification.
- `DELETE /v1/contacts/{contactId}` — remove a contact.
- `POST /v1/journeys` — start a check-in journey.
- `POST /v1/journeys/{journeyId}/check-in` — confirm safety.
- `POST /v1/journeys/{journeyId}/cancel` — cancel a journey.

## Example alert request

```json
{
  "event_id": "device-generated-uuid",
  "device_id": "registered-device-id",
  "trigger": "physical_button",
  "occurred_at": "2026-11-09T10:00:00+05:45",
  "location": {
    "latitude": 26.8,
    "longitude": 87.2,
    "accuracy_m": 18,
    "source": "gps",
    "recorded_at": "2026-11-09T10:00:00+05:45"
  }
}
```

The example coordinates are illustrative only. Validate coordinate ranges, timestamp freshness, location source, and device identity. A missing location must be represented as unavailable, not replaced with fabricated coordinates.
