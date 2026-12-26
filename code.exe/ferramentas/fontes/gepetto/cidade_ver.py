"""Folhas para revisar as cidades montadas. python cidade_ver.py <pasta de saida>"""
import sys, glob
from PIL import Image
S = sys.argv[1]; O = '../cidade/out/'; o = Image.new('RGB', (1560, 1560))
for i in range(6):
    a = Image.open(O + f'f{i + 1}_fundo.png'); p = Image.open(O + f'f{i + 1}_piso.png'); o.paste(a.resize((1560, 146), 1), (0, i * 260))
    for k in range(3): o.paste(p.resize((600, 80), 1), (k * 600, i * 260 + 136))
o.save(S + '/f.png'); l = sorted(glob.glob(O + 'o_*.png') + glob.glob(O + 'carro*.png')); o = Image.new('RGB', (2000, 2600), (70, 90, 80)); x = y = h = 0
for f in l:
    a = Image.open(f)
    if x + a.width > 2000: x = 0; y += h + 6; h = 0
    o.paste(a, (x, y), a); x += a.width + 6; h = max(h, a.height)
o.crop((0, 0, 2000, y + h)).save(S + '/o.png')
