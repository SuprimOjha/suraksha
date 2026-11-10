"""Battery telemetry validation; percentage is not a runtime estimate."""
from dataclasses import dataclass
@dataclass(frozen=True)
class BatteryReading:
    voltage_v: float
    percentage: int | None
    charging: bool
    def __post_init__(self):
        if not 2.5 <= self.voltage_v <= 5.5: raise ValueError("battery voltage outside supported prototype range")
        if self.percentage is not None and not 0 <= self.percentage <= 100: raise ValueError("percentage must be between 0 and 100")
        if not isinstance(self.charging, bool): raise ValueError("charging must be boolean")
