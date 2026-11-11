import unittest
from nmea_sentences import parse_gga, parse_rmc

def sentence(body):
    checksum = 0
    for char in body: checksum ^= ord(char)
    return f"${body}*{checksum:02X}"

class NmeaSentenceTests(unittest.TestCase):
    def test_parse_gga(self):
        fix = parse_gga(sentence("GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,"))
        self.assertTrue(fix["has_fix"]); self.assertEqual(fix["satellites"], 8)
        self.assertAlmostEqual(fix["latitude"], 48.1173, places=4)
    def test_gga_no_fix(self):
        self.assertFalse(parse_gga(sentence("GPGGA,123519,4807.038,N,01131.000,E,0,00,9.9,0.0,M,0.0,M,,"))["has_fix"])
    def test_rejects_bad_checksum(self):
        with self.assertRaises(ValueError): parse_gga("$GPGGA,,,,*00")
    def test_parse_rmc(self):
        fix = parse_rmc(sentence("GPRMC,123519,A,4807.038,N,01131.000,E,022.4,084.4,230394,,,A"))
        self.assertTrue(fix["active"]); self.assertEqual(fix["course_deg"], 84.4)
    def test_void_rmc_has_no_coordinates(self):
        fix = parse_rmc(sentence("GPRMC,123519,V,,,,,,,230394,,,N"))
        self.assertFalse(fix["active"]); self.assertIsNone(fix["latitude"])

if __name__ == "__main__": unittest.main()
