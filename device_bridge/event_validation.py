"""Allow-list validation for device-originated event payloads."""
import math,re
_EVENT_ID=re.compile(r'^[A-Za-z0-9._:-]{8,96}$')
def validate_device_event(value):
 if not isinstance(value,dict): raise ValueError('event must be a JSON object')
 kind=value.get('type')
 if kind not in {'sos','button','telemetry','hello'}: raise ValueError('unsupported event type')
 device=value.get('device_id')
 if not isinstance(device,str) or not 1<=len(device)<=64: raise ValueError('invalid device_id')
 if 'event_id' in value and (not isinstance(value['event_id'],str) or not _EVENT_ID.fullmatch(value['event_id'])): raise ValueError('invalid event_id')
 if 'uptime_ms' in value:
  n=value['uptime_ms']
  if isinstance(n,bool) or not isinstance(n,(int,float)) or not math.isfinite(n) or n<0: raise ValueError('invalid uptime_ms')
 if kind=='sos' and value.get('trigger') not in {'physical_button','gesture'}: raise ValueError('invalid SOS trigger')
 if kind=='button' and value.get('button') not in {'pressed','released'}: raise ValueError('invalid button state')
 return dict(value)
