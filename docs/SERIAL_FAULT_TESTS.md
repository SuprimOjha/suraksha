# Serial bridge fault-injection matrix

Use a disconnected test board or serial simulator; never use a real alert recipient.

| Fault | Expected behavior |
|---|---|
| Port removed during read | Connection becomes disconnected; error is visible |
| Invalid UTF-8 | Message ignored; reader continues |
| Malformed JSON | Message ignored; no event emitted |
| Oversized line | Message rejected within bounded buffer |
| Duplicate SOS event | Deduplication policy prevents duplicate downstream action |
| Bridge process restart | UI returns to disconnected until reconnect |
| Port busy | Clear error; no false connected state |
| Ping timeout | UI says response not confirmed |

Record firmware, OS, board, bridge version, and reproducible steps for each result.