import unittest
from nmea import checksum_valid, coordinate

class NmeaTests(unittest.TestCase):
    def test_known_checksum(self):
        self.assertTrue(checksum_valid("$GPGLL,4916.45,N,12311.12,W,225444,A,*1D"))
    def test_rejects_bad_checksum(self):
        self.assertFalse(checksum_valid("$GPGLL,4916.45,N,12311.12,W,225444,A,*00"))
    def test_north_coordinate(self):
        self.assertAlmostEqual(coordinate("2742.0", "N", 2), 27.7)
    def test_west_coordinate(self):
        self.assertAlmostEqual(coordinate("12311.12", "W", 3), -123.185333, places=5)
    def test_rejects_invalid_minutes(self):
        with self.assertRaises(ValueError): coordinate("2760.0", "N", 2)

if __name__ == "__main__": unittest.main()
