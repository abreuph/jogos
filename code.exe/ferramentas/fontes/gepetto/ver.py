"""python ver.py b|p nomes... : mostra os desenhos gerados numa folha de conferencia"""
import sys; from PIL import Image, ImageDraw; from pathlib import Path
from lista import M
IA = Path('raw/ia'); t, out = int(sys.argv[1]), sys.argv[2]; f = [p for n in sys.argv[3:] for p in sorted(IA.glob(n + '.png'))]; c = 1568 // t; o = Image.new('RGB', (c * t, -(-len(f) // c) * t)); d = ImageDraw.Draw(o)
for i, p in enumerate(f): im = Image.open(p).convert('RGB'); im.thumbnail((t, t)); o.paste(im, (i % c * t, i // c * t)); d.text((i % c * t + 4, i // c * t + 4), p.stem[2:], fill=(255, 255, 255))
o.save(out)
