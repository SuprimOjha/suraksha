import unittest

from protocol import decode_message, encode_message


class JsonLineProtocolTests(unittest.TestCase):
    def test_encode_appends_newline_and_round_trips(self):
        message = {"type": "command", "command": "ping"}
        encoded = encode_message(message)
        self.assertTrue(encoded.endswith(b"\n"))
        self.assertEqual(decode_message(encoded), message)

    def test_decode_ignores_invalid_json(self):
        self.assertIsNone(decode_message(b"not-json\n"))

    def test_decode_rejects_non_object_json(self):
        self.assertIsNone(decode_message(b'["not", "an", "object"]\n'))

    def test_decode_rejects_oversized_payload(self):
        self.assertIsNone(decode_message(b'{"data":"' + b"x" * 1100 + b'"}\\n'))

    def test_decode_accepts_utf8_payload(self):
        message = {"type": "label", "value": "suraksha"}
        self.assertEqual(decode_message(encode_message(message)), message)


if __name__ == "__main__":
    unittest.main()
