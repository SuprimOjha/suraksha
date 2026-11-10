"""Minimal checksum-verified NMEA parsing helpers."""
def checksum_valid(sentence: str) -> bool:
    value = sentence.strip()
    if not value.startswith("$") or "*" not in value:
        return False
    body, checksum = value[1:].rsplit("*", 1)
    if len(checksum) != 2:
        return False
    calculated = 0
    for char in body:
        calculated ^= ord(char)
    try:
        return calculated == int(checksum, 16)
    except ValueError:
        return False

def coordinate(value: str, hemisphere: str, degree_digits: int) -> float:
    if not value or hemisphere not in {"N", "S", "E", "W"}:
        raise ValueError("missing coordinate or invalid hemisphere")
    degrees = int(value[:degree_digits])
    minutes = float(value[degree_digits:])
    if not 0 <= minutes < 60:
        raise ValueError("coordinate minutes out of range")
    result = degrees + minutes / 60
    if hemisphere in {"S", "W"}:
        result = -result
    if abs(result) > (90 if hemisphere in {"N", "S"} else 180):
        raise ValueError("coordinate out of range")
    return result
