import unittest
from datetime import datetime, timezone, timedelta
from gps import GpsFix
from gps_quality import GpsQuality, classify_fix

class GpsQualityTests(unittest.TestCase):
    def make_fix(self, accuracy=5, age=0): return GpsFix(27.7, 85.3, accuracy, datetime.now(timezone.utc)-timedelta(seconds=age))
    def test_fresh(self): self.assertEqual(classify_fix(self.make_fix()), GpsQuality.FRESH)
    def test_degraded(self): self.assertEqual(classify_fix(self.make_fix(20)), GpsQuality.DEGRADED)
    def test_poor(self): self.assertEqual(classify_fix(self.make_fix(80)), GpsQuality.POOR)
    def test_stale(self): self.assertEqual(classify_fix(self.make_fix(age=180)), GpsQuality.STALE)
    def test_invalid_thresholds(self):
        with self.assertRaises(ValueError): classify_fix(self.make_fix(), good_accuracy_m=30, usable_accuracy_m=10)

if __name__ == "__main__": unittest.main()
