import unittest
from battery import BatteryReading
from battery_state import BatteryState, classify_battery

class BatteryStateTests(unittest.TestCase):
    def test_unknown(self): self.assertEqual(classify_battery(BatteryReading(3.8, None, False)), BatteryState.UNKNOWN)
    def test_boundaries(self):
        self.assertEqual(classify_battery(BatteryReading(4.0, 26, False)), BatteryState.NORMAL)
        self.assertEqual(classify_battery(BatteryReading(3.7, 25, False)), BatteryState.LOW)
        self.assertEqual(classify_battery(BatteryReading(3.5, 10, False)), BatteryState.CRITICAL)
    def test_bad_thresholds(self):
        with self.assertRaises(ValueError): classify_battery(BatteryReading(3.8, 50, False), low_at=5, critical_at=10)

if __name__ == "__main__": unittest.main()
