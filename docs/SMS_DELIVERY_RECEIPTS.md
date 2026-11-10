# SMS delivery receipt semantics

A provider API response may mean only that a request was accepted.

| Signal | Safe UI wording |
|---|---|
| Request created locally | Queued locally |
| Provider accepted request | Accepted by provider |
| Provider reports handset receipt | Delivered (provider receipt) |
| Timeout or rejection | Delivery not confirmed |

Receipts may be delayed, unavailable, or carrier-dependent. Store provider message IDs securely, correlate with an idempotency key, and avoid logging message bodies or full phone numbers. Never display "help is coming" based only on a provider acceptance response.