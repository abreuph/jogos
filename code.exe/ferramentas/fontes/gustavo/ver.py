"""python ver.py saida.png largura arq...   -> lado a lado"""
import sys
from PIL import Image
w = int(sys.argv[2]); l = [Image.open(a).convert('RGB') for a in sys.argv[3:]]; l = [i.resize((w, w * i.height // i.width)) for i in l]
c = max(1, 2000 // w); h = max(i.height for i in l); m = Image.new('RGB', (min(c, len(l)) * w, -(-len(l) // c) * h))
for k, i in enumerate(l): m.paste(i, (k % c * w, k // c * h))
m.save(sys.argv[1])
