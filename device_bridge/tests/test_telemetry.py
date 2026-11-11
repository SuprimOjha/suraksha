import unittest
from telemetry import normalize_telemetry
class Tests(unittest.TestCase):
 def test_valid(self): self.assertEqual(normalize_telemetry({'type':'telemetry','device_id':'watch','uptime_ms':12.8,'button':'released'})['uptime_ms'],12)
 def test_wrong_type(self):
  with self.assertRaises(ValueError): normalize_telemetry({'type':'sos'})
 def test_bad_button(self):
  with self.assertRaises(ValueError): normalize_telemetry({'type':'telemetry','device_id':'watch','uptime_ms':1,'button':'maybe'})
 def test_nan(self):
  with self.assertRaises(ValueError): normalize_telemetry({'type':'telemetry','device_id':'watch','uptime_ms':float('nan'),'button':'pressed'})
if __name__=='__main__': unittest.main()
