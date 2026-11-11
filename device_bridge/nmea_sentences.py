"""Parse common NMEA GGA/RMC sentences after checksum verification."""
from datetime import time
import math
from nmea import checksum_valid, coordinate

def _fields(sentence: str, kind: str) -> list[str]:
    if not checksum_valid(sentence): raise ValueError("invalid NMEA checksum")
    fields = sentence.strip()[1:].split("*", 1)[0].split(",")
    if not fields[0].endswith(kind): raise ValueError(f"expected {kind} sentence")
    return fields

def parse_gga(sentence: str) -> dict:
    f = _fields(sentence, "GGA")
    if len(f) < 12 or not f[2] or not f[4]: raise ValueError("incomplete GGA sentence")
    quality, satellites = int(f[6]), int(f[7])
    hdop = float(f[8]) if f[8] else None
    altitude = float(f[9]) if f[9] else None
    if quality < 0 or satellites < 0 or (hdop is not None and (not math.isfinite(hdop) or hdop < 0)): raise ValueError("invalid GGA quality metadata")
    if altitude is not None and not math.isfinite(altitude): raise ValueError("invalid altitude")
    return {"latitude": coordinate(f[2], f[3], 2), "longitude": coordinate(f[4], f[5], 3), "fix_quality": quality, "satellites": satellites, "hdop": hdop, "altitude_m": altitude, "has_fix": quality > 0}

def parse_rmc(sentence: str) -> dict:
    f = _fields(sentence, "RMC")
    if len(f) < 10 or not f[1] or not f[2]: raise ValueError("incomplete RMC sentence")
    if f[2] not in {"A", "V"}: raise ValueError("invalid RMC status")
    active = f[2] == "A"
    result = {"active": active, "latitude": None, "longitude": None, "speed_knots": None, "course_deg": None, "utc_time": None}
    raw = f[1].split(".", 1)[0]
    if len(raw) < 6 or not raw[:6].isdigit(): raise ValueError("invalid RMC UTC time")
    result["utc_time"] = time(int(raw[0:2]), int(raw[2:4]), int(raw[4:6]))
    if active:
        result["latitude"] = coordinate(f[3], f[4], 2)
        result["longitude"] = coordinate(f[5], f[6], 3)
    if f[7]:
        speed = float(f[7])
        if not math.isfinite(speed) or speed < 0: raise ValueError("invalid speed")
        result["speed_knots"] = speed
    if f[8]:
        course = float(f[8])
        if not math.isfinite(course) or not 0 <= course < 360: raise ValueError("invalid course")
        result["course_deg"] = course
    return result
