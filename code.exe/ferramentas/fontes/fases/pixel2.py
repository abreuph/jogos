"""Pixel art no acabamento dos herois: 2 pontos por unidade, volume com luz em faixas, emendas de chapa, rebites e desgaste.
Mesmos comandos do pixel.py e mesmas coordenadas (em unidades do jogo); so o traco e mais fino."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from pixel import OUT, ik, shift
import pixel
K = 2
LUZ_DIR = np.array([-.46, -.66, .6]); LUZ_DIR /= np.linalg.norm(LUZ_DIR)
_g = np.random.default_rng(7); GRAO = nd.gaussian_filter(_g.random((128, 128)), 1.6, mode='wrap'); GRAO = (GRAO - GRAO.mean()) / GRAO.std()

def rampa(pal, n=9):
    """9 tons: do escuro frio ate o brilho, passando pelos 3 da paleta"""
    s, b, l = (np.array(c[:3], float) for c in pal); p = [(0, s * .62 + np.array(OUT) * .2), (.24, s), (.55, b), (.82, l), (1, l * .55 + 255 * .45)]
    x = np.linspace(0, 1, n); return np.stack([np.interp(x, [q[0] for q in p], [q[1][i] for q in p]) for i in range(3)], 1).round().astype(np.uint8)

class Cv:
    def __init__(s, w, h, ox=0, oy=0):
        s.w, s.h, s.ox, s.oy = w, h, ox, oy; s.W, s.H = w * K, h * K
        s.a = np.zeros((s.H, s.W, 4), np.uint8); yy, xx = np.mgrid[0:s.H, 0:s.W]; s.yy, s.xx = yy / K, xx / K      # em unidades do jogo
    def m_limb(s, p, q, r0, r1):
        px, py = p[0] + s.ox, p[1] + s.oy; dx, dy = q[0] - p[0], q[1] - p[1]; L = dx * dx + dy * dy or .001
        t = np.clip(((s.xx - px) * dx + (s.yy - py) * dy) / L, 0, 1); return np.hypot(s.xx - px - t * dx, s.yy - py - t * dy) <= r0 + (r1 - r0) * t + .2
    def m_ell(s, c, rx, ry): return ((s.xx - c[0] - s.ox) / (rx + .2)) ** 2 + ((s.yy - c[1] - s.oy) / (ry + .2)) ** 2 <= 1
    def m_poly(s, pts):
        im = Image.new('L', (s.W, s.H)); ImageDraw.Draw(im).polygon([(round((x + s.ox) * K), round((y + s.oy) * K)) for x, y in pts], fill=1); return np.array(im) > 0
    def paint(s, m, c): s.a[m] = (*c, 255) if len(c) == 3 else c
    def stamp(s, m, pal, ol=OUT, hl=1, sh=1, eixo=None, redondo=0, chapa=False):
        """eixo: (origem, direcao) prende o desgaste na peca; chapa: emenda e rebites"""
        if not m.any(): return m
        if ol: s.paint((m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)) & ~m, ol)
        if pal[0] == pal[1] == pal[2]: s.paint(m, pal[1]); return m
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; q = np.pad(m[y0:y1, x0:x1], 2); d = nd.distance_transform_edt(q); mx = d.max()
        R = mx if redondo else min(mx, 3 + 1.6 * max(hl, sh)); t = np.clip(d / max(R, 1), 0, 1); z = np.sqrt(1 - (1 - t) ** 2) * R * (.95 if redondo else .62)
        z = nd.gaussian_filter(z, .8); gy, gx = np.gradient(z); n = np.sqrt(gx * gx + gy * gy + 1); lum = (-gx * LUZ_DIR[0] - gy * LUZ_DIR[1] + LUZ_DIR[2]) / n
        H, W = q.shape; Y, X = np.mgrid[0:H, 0:W]; v = .5 + (lum - LUZ_DIR[2]) * .84
        v += .17 * (.5 - Y / H) + .05 * (.5 - X / W)                                                     # luz vem de cima, da esquerda
        if mx > 3:                                                                                     # desgaste preso na peca
            (ax, ay), (dx, dy) = eixo or ((xs.mean() / K, ys.mean() / K), (1, 0)); L = math.hypot(dx, dy) or 1; dx /= L; dy /= L; u = X + x0 - 2 - ax * K; w = Y + y0 - 2 - ay * K
            g = GRAO[np.floor(w * dx - u * dy).astype(int) % 128, np.floor((u * dx + w * dy) * .6).astype(int) % 128]; v += np.where(g > 1.5, .11, np.where(g < -1.45, -.12, 0)) * (t > .5)
        if chapa and mx >= 8:
            e = (d >= 5) & (d < 6); v = np.where(e, v - .2, v); v = np.where((d >= 6) & (d < 7) & (lum >= LUZ_DIR[2] - .06), v + .08, v)
        s.a[y0:y1, x0:x1][q[2:-2, 2:-2]] = np.dstack([rampa(pal)[np.clip((v * 8).round().astype(int), 0, 8)], np.full(q.shape, 255, np.uint8)])[2:-2, 2:-2][q[2:-2, 2:-2]]
        return m
    def limb(s, p, q, r0, r1, pal, **k): return s.stamp(s.m_limb(p, q, r0, r1), pal, eixo=((p[0] + s.ox, p[1] + s.oy), (q[0] - p[0], q[1] - p[1])), redondo=1, **k)
    def ell(s, c, rx, ry, pal, **k): return s.stamp(s.m_ell(c, rx, ry), pal, eixo=((c[0] + s.ox, c[1] + s.oy), (1, 0)), redondo=1, **k)
    def poly(s, pts, pal, **k):
        energia = pal[1][2] > 195 and max(pal[1]) - min(pal[1]) > 80
        m = s.m_poly(pts); a, b = pts[0], pts[1]; s.stamp(m, pal, eixo=((a[0] + s.ox, a[1] + s.oy), (b[0] - a[0], b[1] - a[1])), chapa=k.get('ol', OUT) is not None and not energia, **k)
        if k.get('ol', OUT) is not None and len(pts) >= 4 and pal[0] != pal[1] and not energia:                          # rebites perto dos cantos das chapas grandes
            c = np.mean(pts, 0); d = nd.distance_transform_edt(m)
            if d.max() >= 11:
                R = rampa(pal)
                for p in pts:
                    v = c - p; L = math.hypot(*v) or 1; r = p + v / L * 5.2; X, Y = round((r[0] + s.ox) * K), round((r[1] + s.oy) * K)
                    if 0 < X < s.W - 2 and 0 < Y < s.H - 2 and d[Y, X] > 6: s.a[Y:Y + 2, X:X + 2] = (*R[1], 255); s.a[Y, X] = (*R[7], 255)
        return m
    def plate(s, p, q, pts, pal, **k):
        dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        return s.poly([(p[0] + dx * t + nx * v, p[1] + dy * t + ny * v) for t, v in pts], pal, **k)
    def px(s, x, y, c, w=1, h=1):
        x, y, w, h = round((x + s.ox) * K), round((y + s.oy) * K), max(1, round(w * K)), max(1, round(h * K)); s.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (*c, 255) if len(c) == 3 else c
        if w > 2 and h > 2 and x > 0 and y > 0 and max(c[:3]) > 190 and max(c[:3]) - min(c[:3]) > 70:      # luzinha: brilho em cima, sombra embaixo
            s.a[y + h - 1, x:x + w] = (*(int(v * .66) for v in c[:3]), 255); s.a[y:y + 1, x:x + max(1, w // 2)] = (*(int(v * .4 + 153) for v in c[:3]), 255)
    def line(s, pts, c, w=None):
        w = w or (1 if c != OUT and sum(c) < 330 else 2); im = Image.fromarray(s.a); ImageDraw.Draw(im).line([(round((x + s.ox) * K), round((y + s.oy) * K)) for x, y in pts], fill=(*c, 255), width=w); s.a = np.array(im)
    def clarao(s, c, r, cor, f=.55):
        """luz de lampada que se espalha pelo que ja esta pintado, em 4 faixas"""
        d = np.hypot(s.xx - c[0] - s.ox, s.yy - c[1] - s.oy); k = np.ceil(np.clip(1 - d / r, 0, 1) * 4) / 4 * f; m = (k > 0) & (s.a[..., 3] > 0) & (s.a[..., :3].sum(2) > 110)
        s.a[m, :3] = (s.a[m, :3] * (1 - k[m, None]) + np.array(cor) * k[m, None]).astype(np.uint8)
    def cabo(s, pts, r=1.1, cor=((30, 26, 38), (62, 56, 72), (120, 112, 130))):
        """mangueira em curva suave, com aneis"""
        p = np.array(pts, float); t = np.linspace(0, 1, 28)[:, None]; q = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2]; m = np.zeros((s.H, s.W), bool)
        for a, b in zip(q, q[1:]): m |= s.m_limb(a, b, r, r)
        s.stamp(m, cor, redondo=1)
        for a in q[2:-2:3]: s.px(a[0] - .25, a[1] - r * .6, cor[0], .5, r * 1.4)
    def img(s):
        m = s.a[..., 3] > 0; s.paint((shift(m, 1, 0) | shift(m, 0, 1)) & ~m, OUT); return Image.fromarray(s.a)      # traco mais grosso no lado da sombra

def rot(im, ang, w, h, ox, oy, ground): return pixel.rot(im, ang, w * K, h * K, ox * K, oy * K, ground * K)
