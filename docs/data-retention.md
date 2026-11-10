# Data minimization and retention policy

## Current prototype
- Trusted contacts and demo event history are stored in browser localStorage.
- The local Python bridge keeps a bounded in-memory event buffer (up to 30 events).
- No cloud database or emergency-notification provider is connected.
- Browser storage is not encrypted or suitable for sensitive production data.

## Proposed pilot defaults (require review)
| Data | Purpose | Proposed retention |
|---|---|---|
| Contact details | User-managed trusted circle | Until user deletes or removes contact |
| Journey status | Check-in experience | Delete after completion plus a short, published support window |
| Location fix | A specific consented safety event | Keep only as long as needed for that event |
| Device diagnostics | Debugging | Short rolling window; strip identifiers |
| Research notes | Usability research | Anonymous aggregate results; delete raw notes per consent |

## User controls
- Explain what is stored and where.
- Allow deletion of contacts and local event history.
- Do not collect location in the background by default.
- Provide a clear stop-sharing action.
- Do not sell, repurpose, or expose location histories.

## Before a real pilot
Obtain legal/privacy review for Nepal and India, publish a retention schedule, implement deletion, secure backups, and document who can access each data class.
