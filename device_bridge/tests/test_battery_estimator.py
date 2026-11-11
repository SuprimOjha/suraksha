import unittest
from battery_estimator import estimate_lipo_percentage
class Tests(unittest.TestCase):
 def test_endpoints(self): self.assertEqual(estimate_lipo_percentage(3.0),0); self.assertEqual(estimate_lipo_percentage(4.2),100)
 def test_monotonic(self):
  v=[estimate_lipo_percentage(x/100) for x in range(330,421,5)]; self.assertEqual(v,sorted(v))
 def test_rejects_invalid(self):
  for x in (2.9,4.3,float('nan'),float('inf')):
   with self.subTest(x=x),self.assertRaises(ValueError): estimate_lipo_percentage(x)
if __name__=='__main__': unittest.main()
