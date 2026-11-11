# Journey timer regression checklist

- Initial duration is 15:00.
- A tick from 1 second reaches 0 and never becomes negative.
- Expiry stops the timer and records only a local missed-check-in state.
- Check-in and cancellation clear the timer and restore 15:00.
- Timer expiry does not claim that trusted contacts or emergency services were notified.
