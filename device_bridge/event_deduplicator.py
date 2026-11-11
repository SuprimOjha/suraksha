"""In-memory TTL duplicate suppression for event IDs."""
from collections import OrderedDict
from time import monotonic
class EventDeduplicator:
 def __init__(self,ttl_seconds=600,max_entries=2048,clock=monotonic):
  if ttl_seconds<=0 or max_entries<1: raise ValueError('limits must be positive')
  self.ttl=ttl_seconds; self.maximum=max_entries; self.clock=clock; self.seen={}
 def seen_before(self,event_id):
  if not isinstance(event_id,str) or not event_id.strip(): raise ValueError('event_id required')
  now=self.clock(); self.seen={k:t for k,t in self.seen.items() if now-t<self.ttl}
  if event_id in self.seen: return True
  self.seen[event_id]=now
  while len(self.seen)>self.maximum: self.seen.pop(next(iter(self.seen)))
  return False
