# SMS provider adapter contract

This is an integration contract only; no SMS provider is configured.

## Interface
A future adapter accepts a normalized destination, message template ID, idempotency key, and expiry. It returns provider request ID and a normalized status. Credentials remain server-side.

## Requirements
- Verify destination ownership before enabling real notifications.
- Use allowlisted templates and strict message length limits.
- Never include sensitive health or location details by default.
- Distinguish queued, provider-accepted, delivered, and failed.
- Redact phone numbers and provider credentials from logs.
- Rate-limit and deduplicate requests.
- Use sandbox recipients until an end-to-end test plan is approved.

Provider acceptance is not proof that a handset received the message.