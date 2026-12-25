"""Pecas de cenario em pixel art, na mesma escala e paleta da primeira fase (1 ponto por unidade, contorno e 3 tons)."""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI.parent)); from pixel import *
W, H, CHAO = 1560, 146, 136
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
PRE = (22, 15, 32); PEDRA = ((62, 58, 78), (98, 92, 112), (140, 134, 152)); FERRO = ((26, 28, 42), (46, 50, 68), (84, 90, 112)); OURO = (255, 206, 110)
def mix(a, b, k): return tuple(int(u * (1 - k) + v * k) for u, v in zip(a, b))
def tom(p, c, k): return tuple(mix(t, c, k) for t in p)
def ceu(cv, cores, fim, e=1.1):
    v = np.clip(cv.yy / fim, 0, .999) ** e * (len(cores) - 1); i = np.floor(v + BAY[cv.yy % 4, cv.xx % 4]).astype(int).clip(0, len(cores) - 1); cv.a[..., :3] = np.array(cores, np.uint8)[i]; cv.a[..., 3] = 255
def nuvens(cv, R, n, y0, y1, cor, luz=None, lim_=None):
    for _ in range(n):
        x, y, w = R.randrange(-40, cv.w), R.randrange(y0, y1), R.randrange(50, 150); m = np.zeros((cv.h, cv.w), bool)
        for k in range(6): u = x + w * k / 5; m |= cv.m_ell((u, y), w * .16, 3 + 5 * math.sin(math.pi * (k + .5) / 6) * R.uniform(.6, 1.2))
        m &= cv.yy <= y + 2; cv.paint(m, cor)
        if luz: cv.paint(m & ~shift(m, 0, 1), luz)
def fumaca(cv, R, x, y, n=9, cor=((44, 38, 56), (62, 54, 74), (82, 72, 92))):
    for k in range(n): r = 3 + k * 1.3; cv.ell((x + k * 5 + R.uniform(-3, 3), y - k * 7.5), r * 1.2, r, cor, ol=None, hl=2, sh=2)
def fogo(cv, R, x, y, r=7):
    for k, c in ((1, (206, 70, 40)), (.68, (255, 150, 50)), (.36, (255, 236, 150))):
        for i in range(-2, 3): h = r * (1.9 - abs(i) * .5) * k * R.uniform(.8, 1.2); u = x + i * r * .42 * k; cv.paint(cv.m_poly([(u - r * .3 * k, y), (u, y - h), (u + r * .3 * k, y)]), c)
def torre(cv, R, x, w, h, pal, base=CHAO, luz=.3, neon=None):
    """predio moderno ao longe"""
    cv.poly([(x, base), (x, base - h), (x + w, base - h), (x + w, base)], pal, hl=2, sh=3)
    for y in range(int(base - h + 5), base - 8, 6):
        cv.px(x + 3, y + 4, pal[0], w - 6, 1)
        for u in range(int(x + 4), int(x + w - 6), 6): q = R.random(); cv.px(u, y, (236, 190, 110) if q < luz * .6 else (150, 170, 190) if q < luz else pal[0], 4, 3)
    if R.random() < .5: cv.px(x + w * .3, base - h - 5, pal[0], w * .3, 5)
    if neon: u, v = x + w // 2, base - h + 14; cv.poly([(u - 7, v - 6), (u + 7, v - 6), (u + 7, v + 6), (u - 7, v + 6)], (PRE,) * 3, ol=neon); cv.line([(u - 4, v + 3), (u, v - 3), (u + 4, v + 3), (u - 4, v + 3)], neon)
def arco(cv, x, y, w, h, est, borda):
    """janela em arco com moldura clara"""
    c = {'': PRE, 'luz': (238, 184, 96), 'fogo': (240, 110, 44), 'vidro': (60, 70, 104)}[est]; m = cv.m_poly([(x, y + w // 2), (x + w - 1, y + w // 2), (x + w - 1, y + h), (x, y + h)]) | (cv.m_ell((x + (w - 1) / 2, y + w / 2), w / 2, w / 2) & (cv.yy <= y + cv.oy + w // 2))
    cv.paint(m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, -1), borda); cv.paint(m, c)
    if est != '': cv.px(x + w // 2, y + 1, borda, 1, h); cv.px(x, y + h // 2, borda, w, 1)
    if est == 'fogo': cv.px(x + 1, y + h - 4, (255, 220, 110), w - 2, 4)
def casarao(cv, R, x, w, h, pal, base=CHAO, ruina=0, sac=True, porta=True):
    """sobrado colonial do centro de Manaus: platibanda, janelas em arco, sacadas"""
    BR = ((150, 136, 150), (206, 194, 198), (244, 236, 230)); t = base - h; pts = [(x, base), (x, t)]
    if ruina: k = w * .55; pts += [(x + k, t), (x + k + 5, t + 14), (x + k + 14, t + 11), (x + k + 18, t + 32), (x + w - 8, t + 28), (x + w - 3, t + 46), (x + w, t + 50)]
    else: pts += [(x + w, t)]
    m = cv.stamp(cv.m_poly(pts + [(x + w, base)]), pal, hl=2, sh=3); antes = cv.a.copy(); andar = 34; n = max(2, (w - 8) // 17); passo = (w - 8) / n
    cv.paint(m & (cv.yy % 5 == 0) & (((cv.xx * 7 + cv.yy * 3) % 23) < 4), pal[0])
    for y in range(int(t + 14), base - 24, andar):
        for i in range(n):
            u = round(x + 4 + passo * (i + .5) - 5); terreo = y + andar > base - 24; est = R.choice(('', 'luz', 'vidro', 'fogo' if ruina else 'luz', ''))
            if terreo and porta: arco(cv, u, y + 3, 11, base - y - 4, '' if est in ('fogo', 'vidro') else est, BR[1])
            else:
                arco(cv, u, y, 10, 20, est, BR[1])
                if sac: cv.px(u - 2, y + 21, BR[1], 14, 2); [cv.px(u - 2 + k * 2, y + 14, FERRO[0], 1, 7) for k in range(7)]; cv.px(u - 2, y + 13, FERRO[0], 14, 1)
        cv.px(x, y + andar - 6, BR[1], w, 2); cv.px(x, y + andar - 4, BR[0], w, 1)
    cv.px(x, t + 5, BR[1], w, 3); cv.px(x, t + 8, BR[0], w, 1); cv.px(x, base - 5, PEDRA[0], w, 5)
    for u in (x, x + w - 4): cv.px(u, t + 9, BR[1], 4, h - 14); cv.px(u + 3, t + 9, BR[0], 1, h - 14)
    if ruina:
        for _ in range(3):
            a, b = x + R.randrange(8, w - 8), t + R.randrange(20, h - 30); p = [(a, b)]
            for _ in range(6): a += R.randrange(-5, 6); b += R.randrange(3, 8); p.append((a, b))
            cv.line(p, PRE)
        c = (x + w * .3, t + h * .4); cv.poly([(c[0] + math.cos(k * .7) * R.uniform(8, 14), c[1] + math.sin(k * .7) * R.uniform(8, 13)) for k in range(9)], (PRE,) * 3, ol=pal[2])
    cv.a[~m] = antes[~m]
    if not ruina:
        cv.px(x - 2, t - 3, BR[1], w + 4, 4); cv.px(x - 2, t + 1, BR[0], w + 4, 1); [cv.px(x + 2 + k * (w - 6) / 4, t - 7, BR[1], 3, 4) for k in range(5)]
        if w > 60: c = x + w / 2; cv.stamp(cv.m_ell((c, t - 3), 15, 9) & (cv.yy <= t + cv.oy - 3), BR); cv.ell((c, t - 6), 3, 3, pal, ol=None)
def entulho(cv, R, x, w, h, pal, base=CHAO):
    for _ in range(int(w * h / 14)):
        a = R.randrange(3, 9); t = R.random(); u, v = x + t * w, base - R.random() * h * math.sin(t * math.pi); cv.poly([(u - a, v + 2), (u - a / 2, v - a * .7), (u + a / 2, v - a * .5), (u + a, v + 2)], pal)
VDA = ((18, 46, 40), (34, 76, 54), (72, 118, 66))
def arvore(cv, R, x, y, r, pal=VDA, tr=((40, 28, 34), (72, 50, 46), (110, 80, 60))):
    cv.limb((x, y), (x, y - r * 1.1), r * .15 + 1, r * .11 + 1, tr)
    for u, v, k in ((-.6, -1.3, .62), (.65, -1.25, .6), (0, -1.75, .75), (-.25, -1.15, .5), (.3, -1.35, .5)): cv.ell((x + u * r, y + v * r), r * k, r * k * .74, pal, hl=2, sh=3)
    for _ in range(int(r * 2)): u, v = x + R.uniform(-.9, .9) * r, y + R.uniform(-2.2, -1) * r; (cv.a[int(v), int(u) % cv.w, 1] == pal[1][1]) and cv.px(u, v, R.choice((pal[0], pal[2])), 2, 1)
def palmeira(cv, x, y, h, tomb=6, pal=((20, 60, 48), (38, 104, 62), (98, 156, 78)), k=1.):
    tr = ((60, 42, 40), (104, 76, 60), (150, 116, 84)); p = [(x + tomb * (i / 6) ** 1.6, y - h * i / 6) for i in range(7)]
    for i in range(6): cv.limb(p[i], p[i + 1], 3.2 * k - i * .2, 3 * k - i * .2, tr)
    for i in range(1, int(h / 5)): f = i * 5 / h; cv.px(x + tomb * f ** 1.6 - 2, y - h * f, tr[0], 5 if k > .8 else 3, 1)
    c = p[-1]
    for a, L in ((200, 30), (160, 27), (225, 24), (340, 30), (20, 27), (315, 24), (268, 18), (130, 17), (50, 17)):
        t = math.radians(a); q = [(c[0] + math.cos(t) * L * k * s, c[1] + math.sin(t) * L * k * s * .62 + 13 * k * s * s) for s in (0, .33, .66, 1)]
        for i in range(3): cv.limb(q[i], q[i + 1], (3 - i * .7) * k, (2.4 - i * .8) * k, pal)
    for u in (-2, 2): cv.ell((c[0] + u * k, c[1] + 3), 2.2 * k, 2.2 * k, ((90, 60, 30), (150, 100, 46), (200, 150, 80)))
def lampiao(cv, x, y, h=62, d=1):
    cv.limb((x, y), (x, y - h), 1.6, 1.2, FERRO); cv.poly([(x - 5, y), (x - 3, y - 9), (x + 3, y - 9), (x + 5, y)], FERRO)
    for s in ((-1, 1) if d == 0 else (d,)):
        cv.line([(x, y - h), (x + 3 * s, y - h - 6), (x + 9 * s, y - h - 7), (x + 13 * s, y - h - 2)], FERRO[1]); cv.line([(x, y - h + 1), (x + 3 * s, y - h - 5), (x + 9 * s, y - h - 6), (x + 12 * s, y - h - 2)], OUT)
        c = (x + 13 * s, y - h + 3); cv.poly([(c[0] - 4, c[1] - 4), (c[0] + 4, c[1] - 4), (c[0] + 3, c[1] + 5), (c[0] - 3, c[1] + 5)], ((206, 140, 60), OURO, (255, 246, 206))); cv.px(c[0] - 5, c[1] - 6, FERRO[1], 11, 2)
def iate(cv, x, y, k=1., pal=((96, 100, 124), (170, 174, 192), (226, 230, 240)), vid=(60, 30, 50)):
    P = lambda u, v: (x + u * k, y + v * k); cv.poly([P(0, -13), P(84, -15), P(100, -19), P(86, 0), P(6, 0)], pal, hl=2, sh=3); cv.poly([P(8, -13), P(14, -23), P(62, -24), P(74, -15)], pal, hl=2, sh=2); cv.poly([P(18, -23), P(24, -32), P(48, -33), P(56, -24)], pal, hl=2, sh=2)
    for a in ([(17, -16), (20, -21), (58, -22), (65, -16)], [(26, -25), (29, -30), (45, -30), (50, -25)]): cv.poly([P(*q) for q in a], (vid, mix(vid, (255, 80, 60), .35), (255, 120, 90)), ol=None)
    cv.line([P(34, -32), P(38, -43)], OUT); cv.px(*P(34, -42), pal[2], 8 * k, 1); cv.line([P(10, -7), P(88, -10)], (214, 60, 60))
def barco(cv, x, y, k=1., cor=((40, 60, 96), (64, 96, 140), (120, 154, 190))):
    """regional de dois andares, tipico do rio"""
    B = ((130, 126, 146), (200, 194, 204), (240, 236, 236)); P = lambda u, v: (x + u * k, y + v * k); cv.poly([P(-4, -11), P(70, -10), P(80, -14), P(72, 0), P(4, 0)], cor, hl=1, sh=2)
    for v in (-22, -33): cv.poly([P(4, v), P(62 + (v + 33) * .5, v), P(62 + (v + 33) * .5, v + 11), P(4, v + 11)], B, hl=1, sh=2); [cv.px(*P(8 + i * 9, v + 3), PRE if i % 3 else (238, 184, 96), max(1, 5 * k), max(1, 5 * k)) for i in range(6)]
    cv.poly([P(1, -36), P(66, -36), P(68, -33), P(1, -33)], cor)
def agua(cv, R, y0, cores, refl, n=260, x0=0, x1=None):
    x1 = x1 or cv.w; k = np.clip((cv.yy - y0) / (cv.h - y0), 0, .99) * (len(cores) - 1); i = np.floor(k + BAY[cv.yy % 4, cv.xx % 4]).astype(int).clip(0, len(cores) - 1); m = (cv.yy >= y0) & (cv.xx >= x0) & (cv.xx < x1); cv.a[m, :3] = np.array(cores, np.uint8)[i][m]
    for _ in range(n): v = y0 + int((cv.h - y0) * R.random() ** 1.3); cv.px(R.randrange(x0, x1), v, R.choice(refl), R.randrange(3, 6 + (v - y0) // 2), 1)
def conteiner(cv, x, y, w, h, pal):
    cv.poly([(x, y - h), (x + w, y - h), (x + w, y), (x, y)], pal, hl=1, sh=2); [cv.px(u, y - h + 3, pal[0], 1, h - 5) for u in range(int(x + 4), int(x + w - 2), 4)]
def guindaste(cv, x, y, k=1., pal=((120, 72, 26), (200, 128, 40), (250, 196, 96))):
    P = lambda u, v: (x + u * k, y + v * k)
    for a, b in (((0, 0), (6, -72)), ((34, 0), (28, -72)), ((3, -36), (31, -36)), ((3, -36), (28, -70)), ((-22, -72), (92, -72)), ((14, -72), (18, -100)), ((18, -100), (90, -73)), ((18, -100), (-20, -73))): cv.limb(P(*a), P(*b), 1.7 * k, 1.5 * k, pal)
    cv.poly([P(36, -70), P(50, -70), P(50, -58), P(36, -58)], pal, sh=2); cv.px(*P(39, -67), PRE, 8 * k, 5 * k); cv.line([P(74, -70), P(74, -34)], OUT); conteiner(cv, *P(62, -24), 24 * k, 10 * k, ((40, 60, 96), (60, 94, 140), (110, 150, 190)))
def longe(a, k=.86, cor=(58, 44, 88), m=.12): b = a.copy(); b[..., :3] = np.clip(a[..., :3] * k * (1 - m) + np.array(cor) * m, 0, 255).astype(np.uint8); return b
def salva(cv, nome, **k):
    im = Image.fromarray(longe(cv.a, **k) if k.get('k', 1) else cv.a); im = im.convert('RGB') if nome[0] == 'f' else im.crop(im.getbbox()); im.save(AQUI / 'out' / f'{nome}.png', optimize=True); print(nome, im.size)
