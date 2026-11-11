import unittest
from retry_schedule import retry_delay_with_jitter
class Tests(unittest.TestCase):
 def test_lower_bound(self): self.assertAlmostEqual(retry_delay_with_jitter(2,random_value=lambda:0),3.2)
 def test_upper_bound(self): self.assertAlmostEqual(retry_delay_with_jitter(2,random_value=lambda:1),4.8)
 def test_limit(self): self.assertIsNone(retry_delay_with_jitter(5))
 def test_invalid_ratio(self):
  with self.assertRaises(ValueError): retry_delay_with_jitter(1,2)
 def test_invalid_random(self):
  with self.assertRaises(ValueError): retry_delay_with_jitter(1,random_value=lambda:2)
if __name__=='__main__': unittest.main()
