"""folha de conferencia: python grade2.py saida.png folha escala anim..."""
import json, sys
from PIL import Image, ImageDraw
out, n, k = sys.argv[1], sys.argv[2], float(sys.argv[3]); m = json.load(open(f'out/{n}.json')); im = Image.open(f'out/{n}.png'); w, h = m['w'] * m['e'], m['h'] * m['e']; ks = sys.argv[4:] or list(m['anims']); W, H = int(w * k), int(h * k); C = 12
cel = [(a, i, f) for a in ks for i, f in enumerate(m['anims'][a])]; o = Image.new('RGB', (C * W, -(-len(cel) // C) * (H + 12)), (70, 60, 90)); d = ImageDraw.Draw(o)
for j, (a, i, f) in enumerate(cel): c = im.crop((f % m['cols'] * w, f // m['cols'] * h, f % m['cols'] * w + w, f // m['cols'] * h + h)).resize((W, H), Image.LANCZOS); x, y = j % C * W, j // C * (H + 12); o.paste(c, (x, y + 12), c); d.text((x + 2, y), f'{a}{i}', fill='white'); d.line((x, y + 12 + m['oy'] * m['e'] * k, x + W, y + 12 + m['oy'] * m['e'] * k), fill=(120, 110, 140))
o.save(out)
