"""Stable event identifiers for retransmission deduplication."""
import uuid
NAMESPACE = uuid.UUID("bd16d2d6-0d1d-4f4b-a1c6-b12e0f62b541")

def event_id(device_id: str, boot_id: str, sequence: int) -> str:
    if not device_id or len(device_id) > 64 or any(ord(c) < 32 for c in device_id):
        raise ValueError("invalid device_id")
    if not boot_id or len(boot_id) > 64:
        raise ValueError("invalid boot_id")
    if not 0 <= sequence <= 2**32 - 1:
        raise ValueError("sequence must be an unsigned 32-bit integer")
    return str(uuid.uuid5(NAMESPACE, f"{device_id}:{boot_id}:{sequence}"))
