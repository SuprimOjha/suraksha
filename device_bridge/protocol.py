"""Small helpers for the JSON-lines ESP32 protocol."""
from __future__ import annotations

import json
from typing import Any


def encode_message(message: dict[str, Any]) -> bytes:
    """Encode one UTF-8 JSON object terminated by a newline."""
    return (json.dumps(message, separators=(",", ":")) + "\n").encode("utf-8")


def decode_message(line: bytes) -> dict[str, Any] | None:
    """Decode a JSON object; return None for invalid/non-object messages."""
    try:
        value = json.loads(line.decode("utf-8").strip())
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    return value if isinstance(value, dict) else None
