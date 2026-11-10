"""Validated GPS fix primitives. Parsing only; no hardware or network access."""
from dataclasses import dataclass
from datetime import datetime, timezone
import math

@dataclass(frozen=True)
class GpsFix:
    latitude: float
    longitude: float
    accuracy_m: float
    recorded_at: datetime
    source: str = "gps"

    def __post_init__(self):
        if not math.isfinite(self.latitude) or not -90 <= self.latitude <= 90:
            raise ValueError("latitude must be finite and between -90 and 90")
        if not math.isfinite(self.longitude) or not -180 <= self.longitude <= 180:
            raise ValueError("longitude must be finite and between -180 and 180")
        if not math.isfinite(self.accuracy_m) or not 0 < self.accuracy_m <= 100000:
            raise ValueError("accuracy_m must be positive and plausible")
        if self.recorded_at.tzinfo is None:
            raise ValueError("recorded_at must be timezone-aware")
        if self.source not in {"gps", "network", "manual"}:
            raise ValueError("unsupported location source")

    @property
    def is_fresh(self):
        age = (datetime.now(timezone.utc) - self.recorded_at.astimezone(timezone.utc)).total_seconds()
        return -30 <= age <= 120
