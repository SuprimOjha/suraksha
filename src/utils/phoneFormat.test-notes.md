# Phone normalization checks

- Nepal national mobile input with NP default is normalized to +977.
- Indian national mobile input with IN default is normalized to +91.
- Explicit +977 and +91 values are preserved only at supported lengths.
- Malformed, short, unsupported, and ambiguous numbers return null.
- Formatting does not verify ownership, reachability, or consent.
