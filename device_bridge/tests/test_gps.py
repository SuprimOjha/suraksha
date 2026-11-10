import unittest
from datetime import datetime, timezone, timedelta
from gps import GpsFix

class GpsFixTests(unittest.TestCase):
    def test_valid_fix(self):
        fix = GpsFix(27.7, 85.3, 8.0, datetime.now(timezone.utc))
        self.assertTrue(fix.is_fresh)
    def test_rejects_out_of_range_latitude(self):
        with self.assertRaises(ValueError): GpsFix(91, 0, 5, datetime.now(timezone.utc))
    def test_rejects_non_positive_accuracy(self):
        with self.assertRaises(ValueError): GpsFix(0, 0, 0, datetime.now(timezone.utc))
    def test_requires_timezone(self):
        with self.assertRaises(ValueError): GpsFix(0, 0, 5, datetime.now())
    def test_stale_fix(self):
        fix = GpsFix(27.7, 85.3, 8, datetime.now(timezone.utc)-timedelta(minutes=5))
        self.assertFalse(fix.is_fresh)

if __name__ == "__main__": unittest.main()
