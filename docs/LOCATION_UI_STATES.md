# Location UI state contract

| State | Label | Must not imply |
|---|---|---|
| unsupported | Location unavailable in this browser | That GPS hardware is broken |
| permission_required | Permission needed | That location is being collected |
| denied | Permission denied | That the user is at risk |
| acquiring | Getting a location fix | That a fix already exists |
| available | Fix available · accuracy X m | That the fix is exact |
| stale | Last fix is old | That old coordinates are current |
| sharing_offline | Saved locally; not sent | That a trusted contact can see it |

Always show timestamp and reported accuracy. The user must be able to stop sharing immediately. Current prototype UI must remain explicit that no real alert or location transmission occurs.