"""Approximate resting-voltage lookup; not a safety-grade fuel gauge."""
from bisect import bisect_right
import math
_CURVE=((3.0,0),(3.3,5),(3.5,10),(3.6,20),(3.7,35),(3.75,45),(3.8,55),(3.85,65),(3.9,75),(4.0,85),(4.1,95),(4.2,100))
def estimate_lipo_percentage(voltage_v: float) -> int:
    if not math.isfinite(voltage_v) or not 3.0 <= voltage_v <= 4.2: raise ValueError("voltage outside 1S Li-ion estimate range")
    i=bisect_right([p[0] for p in _CURVE],voltage_v)
    if i==0:return 0
    if i>=len(_CURVE):return 100
    a,b=_CURVE[i-1],_CURVE[i]
    return round(a[1]+(voltage_v-a[0])/(b[0]-a[0])*(b[1]-a[1]))
