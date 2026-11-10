import unittest
from battery import BatteryReading

class BatteryTests(unittest.TestCase):
    def test_valid_reading(self):
        self.assertEqual(BatteryReading(3.8, 75, False).percentage, 75)
    def test_rejects_out_of_range_percentage(self):
        with self.assertRaises(ValueError): BatteryReading(3.8, 101, False)
    def test_rejects_voltage_outside_range(self):
        with self.assertRaises(ValueError): BatteryReading(6.0, 50, False)
    def test_charging_must_be_boolean(self):
        with self.assertRaises(ValueError): BatteryReading(3.8, 50, "yes")

if __name__ == "__main__": unittest.main()
