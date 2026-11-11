"""Battery alert thresholds; unknown percentage never becomes a false green state."""
from enum import Enum
from battery import BatteryReading

class BatteryState(str, Enum):
    UNKNOWN = "unknown"
    NORMAL = "normal"
    LOW = "low"
    CRITICAL = "critical"

def classify_battery(reading: BatteryReading, *, low_at: int = 25, critical_at: int = 10) -> BatteryState:
    if not 0 <= critical_at < low_at <= 100: raise ValueError("thresholds must satisfy 0 <= critical < low <= 100")
    if reading.percentage is None: return BatteryState.UNKNOWN
    if reading.percentage <= critical_at: return BatteryState.CRITICAL
    if reading.percentage <= low_at: return BatteryState.LOW
    return BatteryState.NORMAL
