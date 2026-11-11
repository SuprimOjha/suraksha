import unittest
from settings import BridgeSettings
class Tests(unittest.TestCase):
 def test_defaults(self): self.assertEqual(BridgeSettings.from_env({}).baud_rate,115200)
 def test_custom(self): self.assertEqual(BridgeSettings.from_env({'SURAKSHA_BAUD':'9600'}).baud_rate,9600)
 def test_bad_baud(self):
  with self.assertRaises(ValueError): BridgeSettings.from_env({'SURAKSHA_BAUD':'0'})
 def test_bad_origin(self):
  with self.assertRaises(ValueError): BridgeSettings.from_env({'SURAKSHA_ALLOWED_ORIGINS':'file:///tmp'})
if __name__=='__main__': unittest.main()
