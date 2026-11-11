"""Validated environment configuration for the local device bridge."""
from dataclasses import dataclass
import os
@dataclass(frozen=True)
class BridgeSettings:
 baud_rate:int=115200
 telemetry_stale_seconds:int=10
 max_serial_line_bytes:int=1024
 allowed_origins:tuple=('http://localhost:5173','http://127.0.0.1:5173')
 @classmethod
 def from_env(cls,environ=None):
  env=os.environ if environ is None else environ
  def integer(name,default,minimum,maximum):
   try:value=int(env.get(name,str(default)))
   except (TypeError,ValueError) as exc: raise ValueError(name+' must be an integer') from exc
   if not minimum<=value<=maximum: raise ValueError(name+' outside supported range')
   return value
  raw=env.get('SURAKSHA_ALLOWED_ORIGINS')
  origins=tuple(x.strip() for x in raw.split(',') if x.strip()) if raw is not None else cls.allowed_origins
  if not origins or any(not x.startswith(('http://','https://')) for x in origins): raise ValueError('origins must be HTTP(S) URLs')
  return cls(integer('SURAKSHA_BAUD',115200,1200,921600),integer('SURAKSHA_TELEMETRY_STALE_SECONDS',10,1,300),integer('SURAKSHA_MAX_SERIAL_LINE_BYTES',1024,64,8192),origins)
