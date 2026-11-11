"""Privacy helpers for reducing coordinate precision before optional sharing."""
import math
def reduce_coordinate_precision(latitude,longitude,decimals=3):
 if not isinstance(decimals,int) or not 0<=decimals<=6: raise ValueError('decimals must be 0..6')
 if not math.isfinite(latitude) or not -90<=latitude<=90: raise ValueError('invalid latitude')
 if not math.isfinite(longitude) or not -180<=longitude<=180: raise ValueError('invalid longitude')
 return round(latitude,decimals),round(longitude,decimals)
def approximate_radius_m(decimals,latitude):
 if not 0<=decimals<=6 or not math.isfinite(latitude) or not -90<=latitude<=90: raise ValueError('invalid precision or latitude')
 lat_cell=111320/(10**decimals); lon_cell=lat_cell*abs(math.cos(math.radians(latitude)))
 return math.hypot(lat_cell,lon_cell)/2
