import unittest
from event_ids import event_id

class EventIdTests(unittest.TestCase):
    def test_same_event_is_deterministic(self):
        self.assertEqual(event_id("dev1", "boot1", 7), event_id("dev1", "boot1", 7))
    def test_sequence_changes_identifier(self):
        self.assertNotEqual(event_id("dev1", "boot1", 7), event_id("dev1", "boot1", 8))
    def test_rejects_invalid_sequence(self):
        with self.assertRaises(ValueError): event_id("dev1", "boot1", -1)

if __name__ == "__main__": unittest.main()
