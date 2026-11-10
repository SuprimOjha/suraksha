import unittest
from retry_policy import retry_delay

class RetryPolicyTests(unittest.TestCase):
    def test_exponential_schedule_is_bounded(self):
        self.assertEqual([retry_delay(n) for n in range(1, 5)], [2, 4, 8, 16])
    def test_stops_at_attempt_limit(self):
        self.assertIsNone(retry_delay(5))
    def test_rejects_zero_attempt(self):
        with self.assertRaises(ValueError): retry_delay(0)

if __name__ == "__main__": unittest.main()
