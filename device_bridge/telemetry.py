"""Strict normalization for telemetry fields sent by ESP32 firmware."""
import math
def normalize_telemetry(message):
 if not isinstance(message,dict) or message.get('type')!='telemetry': raise ValueError('expected telemetry object')
 device=message.get('device_id'); uptime=message.get('uptime_ms'); button=message.get('button'); transport=message.get('transport','unknown')
 if not isinstance(device,str) or not 1<=len(device)<=64: raise ValueError('invalid device_id')
 if isinstance(uptime,bool) or not isinstance(uptime,(int,float)) or not math.isfinite(uptime) or uptime<0: raise ValueError('invalid uptime_ms')
 if button not in {'pressed','released'}: raise ValueError('invalid button state')
 if transport not in {'usb_serial','ble','lora','unknown'}: raise ValueError('invalid transport')
 return {'type':'telemetry','device_id':device,'uptime_ms':int(uptime),'button':button,'transport':transport}
