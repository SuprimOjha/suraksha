# Alert delivery state machine

An alert is an event record, not proof that help has arrived.

## States
created -> queued -> submitted -> provider_accepted -> delivered
Any nonterminal state may transition to failed with a recorded reason.

- created: local trigger captured with event ID and timestamp.
- queued: encrypted backend queue accepted the event.
- submitted: provider API accepted a request.
- provider_accepted: provider acknowledged processing; not handset delivery.
- delivered: delivery receipt confirms handset receipt, where supported.
- failed: terminal failure with safe, user-readable reason.

Every transition must be timestamped and idempotent. UI labels must distinguish provider acceptance from handset delivery. Never retry indefinitely or silently downgrade to an unverified channel.