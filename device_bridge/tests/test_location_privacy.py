import unittest
from location_privacy import reduce_coordinate_precision,approximate_radius_m
class Tests(unittest.TestCase):
 def test_rounding(self): self.assertEqual(reduce_coordinate_precision(27.7172,85.324,2),(27.72,85.32))
 def test_radius(self): self.assertGreater(approximate_radius_m(3,0),approximate_radius_m(3,80))
 def test_bad_latitude(self):
  with self.assertRaises(ValueError): reduce_coordinate_precision(91,0)
 def test_bad_precision(self):
  with self.assertRaises(ValueError): reduce_coordinate_precision(0,0,7)
if __name__=='__main__': unittest.main()
