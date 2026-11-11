import unittest
from event_deduplicator import EventDeduplicator
class Clock:
 now=0
 def __call__(self): return self.now
class Tests(unittest.TestCase):
 def test_duplicate(self):
  d=EventDeduplicator(); self.assertFalse(d.seen_before('event-0001')); self.assertTrue(d.seen_before('event-0001'))
 def test_expiry(self):
  c=Clock(); d=EventDeduplicator(ttl_seconds=3,clock=c); d.seen_before('event-0001'); c.now=3; self.assertFalse(d.seen_before('event-0001'))
 def test_capacity(self):
  d=EventDeduplicator(max_entries=1); d.seen_before('event-0001'); d.seen_before('event-0002'); self.assertFalse(d.seen_before('event-0001'))
 def test_empty_rejected(self):
  with self.assertRaises(ValueError): EventDeduplicator().seen_before(' ')
if __name__=='__main__': unittest.main()
