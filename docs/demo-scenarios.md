# Exhibition demo scenarios

Use a clearly labelled test device and volunteer test contact. Never use real emergency services or unsuspecting recipients.

## Scenario A — normal device connection
1. Start the local Python bridge.
2. Connect the ESP32 over USB.
3. Show the detected port and device telemetry.
4. Explain that this is a local hardware connection.

## Scenario B — physical button
1. Press the GPIO27 button.
2. Show the serial SOS event in the dashboard.
3. Explain that no SMS or emergency call is sent by this prototype.

## Scenario C — journey check-in
1. Start the simulated 15-minute journey timer.
2. Demonstrate the check-in action.
3. Explain that a real escalation workflow is not implemented.

## Scenario D — failure transparency
1. Disconnect the USB cable.
2. Show the device disconnected state.
3. Explain why a safety product must never claim an alert was delivered without evidence.

## Judge-facing message
SURAKSHA is a student-built proof of concept exploring the full path from a physical input to a readable software event. The project is being developed with explicit privacy, accessibility, and failure-mode requirements.
