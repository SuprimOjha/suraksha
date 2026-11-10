# Phone input test cases

These cases test input hygiene only; they do not prove ownership, reachability, or country validity.

| Input | Expected |
|---|---|
| `+977 9812345678` | `+9779812345678` |
| `981-234-5678` | `9812345678` |
| `(981) 234 5678` | `9812345678` |
| `abc12345` | Reject |
| `123` | Reject |
| Empty string | Reject |

Production contact verification requires a consented one-time code and abuse controls.