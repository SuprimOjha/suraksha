import unittest
from serial_framer import SerialLineFramer
class Tests(unittest.TestCase):
 def test_multiple(self): self.assertEqual(SerialLineFramer().feed(b'a\\nb\\n'),[b'a',b'b'])
 def test_split(self):
  f=SerialLineFramer(); self.assertEqual(f.feed(b'ab'),[]); self.assertEqual(f.feed(b'c\\n'),[b'abc'])
 def test_oversize_discard(self):
  f=SerialLineFramer(3); f.feed(b'abcd'); self.assertEqual(f.feed(b'ef\\nok\\n'),[b'ok'])
 def test_crlf(self): self.assertEqual(SerialLineFramer().feed(b'ok\\r\\n'),[b'ok'])
if __name__=='__main__': unittest.main()
