"""Conservative GPS quality labels for the device dashboard."""
from enum import Enum
from gps import GpsFix

class GpsQuality(str, Enum):
    FRESH = "fresh"
    DEGRADED = "degraded"
    POOR = "poor"
    STALE = "stale"

def classify_fix(fix: GpsFix, *, good_accuracy_m: float = 10.0, usable_accuracy_m: float = 30.0) -> GpsQuality:
    if good_accuracy_m <= 0 or usable_accuracy_m < good_accuracy_m: raise ValueError("accuracy thresholds must be positive and ordered")
    if not fix.is_fresh: return GpsQuality.STALE
    if fix.accuracy_m <= good_accuracy_m: return GpsQuality.FRESH
    if fix.accuracy_m <= usable_accuracy_m: return GpsQuality.DEGRADED
    return GpsQuality.POOR
