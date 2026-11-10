# SURAKSHA product requirements

## Product intent
SURAKSHA is a student-built prototype exploring discreet, consent-based ways for a person to signal trusted contacts and share a limited amount of safety information. It is not an emergency-response provider.

## Primary users
- A person carrying a wearable or phone-based trigger.
- Trusted contacts explicitly chosen by that person.
- Student makers, teachers, and mentors evaluating the prototype.

## Core user journeys
1. Set up the app and understand what is simulated versus connected.
2. Add and verify a trusted contact before any real notification feature exists.
3. Start and complete a journey check-in.
4. Trigger a local SOS test and see its exact device/bridge status.
5. Stop sharing or revoke access without needing administrator help.

## Functional requirements
- Every device connection has a visible connected/disconnected state.
- Device events include device identity, event type, and receive timestamp.
- A physical button press produces one event per press, not repeated events while held.
- Missing GPS must be shown as unavailable; never substitute a demo coordinate.
- Contact details are private and editable by their owner.
- All demo data is clearly labelled as demo data.
- Failed or unknown delivery must never be displayed as delivered.

## Non-functional requirements
- Mobile-first responsive interface with a light-only visual theme.
- Keyboard-accessible controls and readable contrast.
- Local bridge binds to loopback by default.
- No secrets or real contact information in source control.
- Clear recovery states for disconnected hardware and unavailable networks.

## Explicitly out of scope for the current prototype
Police dispatch, guaranteed rescue, covert recording, automatic assault detection, public LoRa coverage, and production-grade location tracking.

## Acceptance checklist
- [ ] A new user can identify demo versus live hardware states.
- [ ] A user can stop a journey and revoke contact access.
- [ ] Device loss or bridge loss is surfaced honestly.
- [ ] No emergency message is claimed as sent without a provider receipt.
- [ ] A first-time student contributor can run the software using repository docs.
