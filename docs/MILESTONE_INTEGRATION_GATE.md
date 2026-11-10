# Milestone integration and safety gate

This gate must be completed before describing the next milestone as complete.

## Engineering
- [ ] All open PRs reviewed and merged intentionally.
- [ ] Frontend type-check and production build pass.
- [ ] Python bridge unit tests pass.
- [ ] Firmware compiles for the exact selected ESP32 board.
- [ ] Hardware tests have reproducible logs and named test setup.
- [ ] No secrets, phone numbers, or personal coordinates are committed.

## Product and safety
- [ ] Demo-only behavior remains visibly labelled.
- [ ] Location sharing is off by default and revocable.
- [ ] Alert state never claims delivery without a receipt.
- [ ] Failure modes and false alarms are tested.
- [ ] Pilot consent and supervision are approved.

Open PR count is not a completion metric. The milestone is complete only when evidence supports each checked item.