# Safe JSON parser checks

- Null storage values return the supplied fallback.
- Valid JSON values are parsed.
- Truncated JSON and invalid syntax return the fallback.
- This helper does not validate application-specific object shapes; callers must still validate persisted values before use.
