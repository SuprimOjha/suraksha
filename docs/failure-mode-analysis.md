# Failure mode and effects analysis

This is a design exercise for the student prototype, not a certification assessment.

| Failure mode | User impact | Detection | Safe product response | Validation |
|---|---|---|---|---|
| ESP32 loses power | Button cannot report | Serial disconnect / no heartbeat | Show device offline; do not show ready | Remove USB power |
| USB cable removed | Browser loses device | Bridge serial exception | Mark disconnected and show reconnect action | Unplug while connected |
| Button bounce | Duplicate event | Repeated transitions | Firmware debounce and one event per press | Rapidly tap button |
| GPS has no fix | No reliable position | GPS fix metadata absent | Show location unavailable | Test indoors |
| Cellular network absent | Remote message cannot send | Modem/network status | Show failed or unknown; provide no false receipt | Airplane/no coverage test |
| Wrong trusted contact | Alert reaches wrong person | User review / verification | Require contact confirmation before production | Review contact flow |
| Accidental activation | Unwanted alert | User cancellation | Provide accessible cancellation; log test state | Bag/button test |
| Stale location | Misleading position | Timestamp and accuracy | Label stale and show timestamp | Replay old fix |
| Low battery | Device may shut down | Voltage monitor (future) | Warn early; never claim battery data without sensor | Bench discharge test |
| Bridge process stops | UI cannot read hardware | HTTP health check fails | Show bridge unavailable | Stop Uvicorn |

## Release rule
A failure mode without a detection and honest user-facing state is a release blocker. Do not promise that a fallback exists until it has been implemented and tested.
