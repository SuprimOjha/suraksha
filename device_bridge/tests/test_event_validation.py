import unittest
from event_validation import validate_device_event
class Tests(unittest.TestCase):
 def test_valid(self): self.assertEqual(validate_device_event({'type':'sos','device_id':'watch','trigger':'physical_button'} )['type'],'sos')
 def test_bad_type(self):
  with self.assertRaises(ValueError): validate_device_event({'type':'admin','device_id':'x'})
 def test_bad_event_id(self):
  with self.assertRaises(ValueError): validate_device_event({'type':'hello','device_id':'x','event_id':'!'})
 def test_bool_uptime(self):
  with self.assertRaises(ValueError): validate_device_event({'type':'hello','device_id':'x','uptime_ms':True})
 def test_sos_trigger_required(self):
  with self.assertRaises(ValueError): validate_device_event({'type':'sos','device_id':'x'})
if __name__=='__main__': unittest.main()
