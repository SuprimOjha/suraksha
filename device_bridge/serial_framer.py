"""Incremental newline framing for arbitrary serial byte chunks."""
class SerialLineFramer:
 def __init__(self,max_line_bytes=1024):
  if max_line_bytes<1: raise ValueError('max_line_bytes must be positive')
  self.maximum=max_line_bytes; self.buffer=bytearray(); self.discard=False
 def feed(self,chunk):
  if not isinstance(chunk,(bytes,bytearray)): raise TypeError('chunk must be bytes')
  lines=[]
  for byte in chunk:
   if byte==10:
    if not self.discard:
     line=bytes(self.buffer).rstrip(b'\\r')
     if line: lines.append(line)
    self.buffer.clear(); self.discard=False; continue
   if self.discard: continue
   if len(self.buffer)>=self.maximum: self.buffer.clear(); self.discard=True
   else:self.buffer.append(byte)
  return lines
