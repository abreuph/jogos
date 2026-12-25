"""Mini biblioteca de pixel art: formas nitidas, com contorno e 3 tons, sem anti-aliasing."""
import math
import numpy as np
from PIL import Image, ImageDraw

OUT = (20, 12, 22)

def shift(m, dx, dy):
    r = np.zeros_like(m)
    h, w = m.shape
    r[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = \
        m[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
    return r

def ik(a, b, l1, l2, sign):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or .01
    if d > l1 + l2 - .05:
        k = (l1 + l2 - .05) / d
        dx, dy, d = dx * k, dy * k, l1 + l2 - .05
    d = max(d, abs(l1 - l2) + .05)
    ca = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))
    ang = math.atan2(dy, dx) + sign * math.acos(ca)
    return (a[0] + l1 * math.cos(ang), a[1] + l1 * math.sin(ang)), (a[0] + dx, a[1] + dy)

class Cv:
    def __init__(s, w, h, ox=0, oy=0):
        s.w, s.h, s.ox, s.oy = w, h, ox, oy
        s.a = np.zeros((h, w, 4), np.uint8)
        s.yy, s.xx = np.mgrid[0:h, 0:w]

    # --- mascaras
    def m_limb(s, p, q, r0, r1):
        px, py, qx, qy = p[0] + s.ox, p[1] + s.oy, q[0] + s.ox, q[1] + s.oy
        dx, dy = qx - px, qy - py
        L = dx * dx + dy * dy or .001
        t = np.clip(((s.xx - px) * dx + (s.yy - py) * dy) / L, 0, 1)
        return np.hypot(s.xx - px - t * dx, s.yy - py - t * dy) <= r0 + (r1 - r0) * t

    def m_ell(s, c, rx, ry):
        return ((s.xx - c[0] - s.ox) / rx) ** 2 + ((s.yy - c[1] - s.oy) / ry) ** 2 <= 1

    def m_poly(s, pts):
        im = Image.new('L', (s.w, s.h))
        ImageDraw.Draw(im).polygon([(round(x + s.ox), round(y + s.oy)) for x, y in pts], fill=1)
        return np.array(im) > 0

    # --- pintura
    def paint(s, m, c):
        s.a[m] = (*c, 255) if len(c) == 3 else c

    def stamp(s, m, pal, ol=OUT, hl=1, sh=1):
        """pal = (sombra, base, luz)"""
        if ol:
            o = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
            s.paint(o & ~m, ol)
        s.paint(m, pal[1])
        if sh:
            s.paint(m & ~shift(m, -sh, -sh), pal[0])
        if hl:
            s.paint(m & ~shift(m, hl, hl), pal[2])
        return m

    def limb(s, p, q, r0, r1, pal, **k): return s.stamp(s.m_limb(p, q, r0, r1), pal, **k)
    def ell(s, c, rx, ry, pal, **k): return s.stamp(s.m_ell(c, rx, ry), pal, **k)
    def poly(s, pts, pal, **k): return s.stamp(s.m_poly(pts), pal, **k)

    def plate(s, p, q, pts, pal, **k):
        """poligono em coordenadas locais do osso: (t ao longo, s perpendicular em px)"""
        dx, dy = q[0] - p[0], q[1] - p[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        return s.poly([(p[0] + dx * t + nx * v, p[1] + dy * t + ny * v) for t, v in pts], pal, **k)

    def px(s, x, y, c, w=1, h=1):
        x, y, w, h = round(x + s.ox), round(y + s.oy), round(w), round(h)
        s.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (*c, 255) if len(c) == 3 else c

    def line(s, pts, c):
        im = Image.fromarray(s.a)
        ImageDraw.Draw(im).line([(round(x + s.ox), round(y + s.oy)) for x, y in pts], fill=(*c, 255))
        s.a = np.array(im)

    def paste(s, im, x, y):
        b = Image.fromarray(s.a)
        b.alpha_composite(im, (round(x + s.ox), round(y + s.oy)))
        s.a = np.array(b)

    def img(s): return Image.fromarray(s.a)

def rot(im, ang, w, h, ox, oy, ground):
    """gira o quadro e apoia o ponto mais baixo no chao (ground px acima do pivo)"""
    r = im.rotate(ang, Image.NEAREST, expand=True)
    r = r.crop(r.getbbox())
    o = Image.new('RGBA', (w, h))
    o.alpha_composite(r, (max(0, ox - r.width // 2), max(0, oy - ground - r.height)))
    return o

FONT = {}
_raw = """0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00
14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 3E5149453E 00427F4000 4261514946 2141454B31
1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414
0041221408 0201510906 324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A
7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E
7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543""".split()
for i, g in enumerate(_raw):
    FONT[chr(32 + i)] = [int(g[j:j + 2], 16) for j in range(0, 10, 2)]

def text(cv, x, y, t, c):
    for ch in t:
        for i, col in enumerate(FONT.get(ch, FONT[' '])):
            for r in range(7):
                if col >> r & 1:
                    cv.px(x + i, y + r, c)
        x += 6
