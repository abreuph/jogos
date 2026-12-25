"""Base dos chefoes: mesma biblioteca de pixel art dos androides do jogo no acabamento dos herois (pixel2: 2 pontos por unidade, volume e chapas)."""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI.parent))
from pixel2 import *
VAZ = ((24, 20, 34), (44, 40, 58), (72, 68, 90))
JUNTA = ((30, 30, 42), (56, 58, 76), (92, 96, 118))
FOGO = ((224, 86, 44), (255, 176, 60), (255, 242, 176))
def escurece(p, k=.68, c=(20, 14, 34)): return tuple(tuple(int(v * k + q * (1 - k) * .8) for v, q in zip(t, c)) for t in p)
def local(a, b):
    """coordenadas presas a um osso que termina em b: P(ao longo, de lado)"""
    L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-d[1], d[0])
    return lambda u, v: (b[0] + d[0] * u + n[0] * v, b[1] + d[1] * u + n[1] * v)
def olho(cv, x, y, w, c, h=2):
    cv.px(x - 1, y, tuple(v // 2 for v in c), w + 2, h); cv.px(x, y, c, w, h); cv.px(x + w - 2, y, (255, 240, 236), 2, 1); cv.clarao((x + w / 2, y + h / 2), w * 1.1, c, .4); cv.px(x, y, c, w, h); cv.px(x + w - 2.5, y, (255, 240, 236), 2, h * .5)
def luz(cv, c, r, cor, ry=None):
    """lampada: aro escuro, cor viva e brilho"""
    ry = ry or r; cv.clarao(c, r * 2.8, cor, .5); cv.ell(c, r + 1, ry + 1, VAZ); cv.ell(c, r, ry, (tuple(int(v * .7) for v in cor), cor, tuple(min(255, v + 110) for v in cor)), ol=None); cv.ell((c[0] - r * .3, c[1] - ry * .35), max(.5, r * .3), max(.5, ry * .26), ((255, 246, 240),) * 3, ol=None)
def faixas(cv, m, cor=(222, 166, 44), passo=7):
    """listras de perigo dentro da mascara"""
    if not m.any(): return
    k = (cv.xx + cv.yy) % passo < passo / 2; l = cv.a[..., :3].astype(float).sum(2); f = np.clip(l / max(1, np.median(l[m])), .62, 1.3); f = np.round(f * 6) / 6      # guarda a sombra que ja estava na chapa
    f = np.where((GRAO[(cv.yy * K).astype(int) % 128, (cv.xx * K).astype(int) % 128] > 1.7), .7, f)
    for q, c in ((m & k, cor), (m & ~k, (44, 38, 50))): cv.a[q, :3] = np.clip(np.array(c) * f[q, None], 0, 255); cv.a[q, 3] = 255
def brilho(cv, c, r, cor, raios=10, g=0):
    for i in range(raios):
        a = i / raios * 2 * math.pi + g; q = r * (1.9 if i % 2 else 1.45); cv.poly([(c[0] + r * .8 * math.cos(a - .16), c[1] + r * .8 * math.sin(a - .16)), (c[0] + q * math.cos(a), c[1] + q * math.sin(a)), (c[0] + r * .8 * math.cos(a + .16), c[1] + r * .8 * math.sin(a + .16))], (cor,) * 3, ol=None)
    cv.ell(c, r, r, (cor, cor, cor), ol=None); cv.ell(c, r * .72, r * .72, FOGO if cor[0] > 200 and cor[2] < 80 else (cor, tuple(v // 2 + 127 for v in cor), (255, 255, 255)), ol=None); cv.ell(c, r * .42, r * .42, ((255, 255, 255),) * 3, ol=None)
def faisca(cv, x, y, k=1, cor=(255, 238, 140)): cv.line([(x, y), (x + 4 * k, y - 5), (x + 2 * k, y - 6), (x + 7 * k, y - 13)], cor)
def ciclo(n, amp, lift):
    o = []
    for i in range(n):
        a = i / n * 2 * math.pi; o.append(((amp * math.cos(a), -max(0, lift * math.sin(a))), (-amp * math.cos(a), -max(0, -lift * math.sin(a))), abs(math.sin(a)), math.cos(a)))
    return o
def grava(nome, w, h, ox, oy, anims):
    q = [(a, f) for a, fs in anims.items() for f in fs]; cols = max(1, min(12, 2400 // w)); W, H = w * K, h * K; im = Image.new('RGBA', (cols * W, -(-len(q) // cols) * H)); idx = {}
    for i, (a, f) in enumerate(q):
        b = f.getbbox()
        if b[0] == 0 or b[1] == 0 or b[2] == W or b[3] == H: print('  CORTADO', nome, a, b)
        im.paste(f, (i % cols * W, i // cols * H)); idx.setdefault(a, []).append(i)
    (AQUI / 'out').mkdir(exist_ok=True); im.save(AQUI / f'out/{nome}.png', optimize=True); (AQUI / f'out/{nome}.json').write_text(json.dumps(dict(w=w, h=h, ox=ox, oy=oy, cols=cols, e=K, anims=idx))); print(nome, im.size, len(q), 'quadros')
