"""Gera o cenario da fase 1: ceu, horizonte, predios em ruina e a rua."""
import math, random
from pathlib import Path
import numpy as np
from PIL import Image
from pixel import *
A = Path(__file__).resolve().parent.parent / 'assets'
R = random.Random(64)
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
CHAO, FASE = 136, 3760

# --- ceu: por do sol toxico com pontilhado
W, H = 384, 150
cores = [(26, 18, 52), (48, 26, 76), (88, 36, 92), (142, 50, 92), (204, 78, 76), (244, 128, 68), (255, 186, 92)]
cv = Cv(W, H)
v = np.clip(cv.yy / (H - 12), 0, .999) ** 1.15 * (len(cores) - 1)
i = np.floor(v + BAY[cv.yy % 4, cv.xx % 4]).astype(int).clip(0, 6)
cv.a[..., :3] = np.array(cores, np.uint8)[i]; cv.a[..., 3] = 255
cv.paint(cv.m_ell((268, 92), 27, 27), (255, 214, 120)); cv.paint(cv.m_ell((268, 92), 23, 23), (255, 238, 170))
for y, x0, w in ((80, 236, 60), (88, 252, 50), (96, 238, 66), (103, 246, 40)): cv.px(x0, y, (220, 92, 76), w, 2)
for _ in range(26):
    x, y, w = R.randrange(-20, W), R.randrange(8, 74), R.randrange(24, 80)
    c = cores[min(5, 1 + y // 22)]
    for k in range(3): cv.px(x + k * 5, y + k, c, max(2, w - k * 12), 1)
for _ in range(34): cv.px(R.randrange(W), R.randrange(34), (180, 150, 200))
cv.img().convert('RGB').save(A / 'ceu.png')

# --- horizonte com androides gigantes ao longe
W = 768; cv = Cv(W, H)
def ruina(x, w, h, c, base):
    pts = [(x, base)] + [(x + w * k / 6, base - h + R.choice((0, 0, 5, 12, 20)) * (R.random() < .7)) for k in range(7)] + [(x + w, base)]
    cv.paint(cv.m_poly(pts), c)
x = -10
while x < W - 34:
    w = R.randrange(16, 42); ruina(x, w, R.randrange(30, 84), (104, 42, 88), H); x += w - 2
def gigante(x, y, k, c):
    P = lambda a, b: (x + a * k, y + b * k)
    for q in ([(-9, 0), (-3, 0), (-1, -22), (-8, -22)], [(6, 0), (12, 0), (8, -22), (1, -22)], [(-11, -22), (-15, -44), (14, -46), (10, -20)],
              [(-4, -44), (-4, -54), (5, -55), (7, -45)], [(-15, -44), (-22, -28), (-18, -14), (-14, -28)], [(13, -45), (24, -36), (32, -40), (30, -32), (20, -28)]):
        cv.paint(cv.m_poly([P(*p) for p in q]), c)
    cv.px(*P(1, -50), (255, 70, 110), 3, 1); cv.px(*P(3, -34), (255, 70, 110), 2, 2)
gigante(210, H, 1.75, (80, 32, 80)); gigante(610, H, 1.35, (90, 36, 84))
x = -14
while x < W - 40:
    w = R.randrange(20, 50); h = R.randrange(18, 58); ruina(x, w, h, (62, 28, 72), H)
    for _ in range(w * h // 170): cv.px(x + R.randrange(3, w - 3), H - R.randrange(4, max(5, h - 14)), R.choice(((255, 160, 70), (120, 50, 90), (120, 50, 90))), 2, 2)
    x += w - 3
cv.img().save(A / 'horizonte.png')

# --- predios do primeiro plano
cv = Cv(FASE, CHAO + 4)
TIJ = [((58, 38, 60), (88, 56, 74), (118, 78, 88)), ((46, 48, 74), (70, 72, 100), (100, 102, 130)),
       ((66, 50, 58), (100, 76, 76), (134, 104, 94)), ((40, 54, 68), (60, 80, 94), (88, 112, 122))]
PRE = (22, 15, 32)
def janela(x, y, w, h, pal, estado):
    cv.px(x - 1, y - 1, pal[0], w + 2, h + 2); cv.px(x - 1, y + h + 1, pal[2], w + 2, 1)
    cv.px(x, y, PRE, w, h)
    if estado == 'fogo':
        cv.px(x, y, (120, 34, 40), w, h)
        for i in range(w):
            k = int(h * (.4 + .5 * R.random())); cv.px(x + i, y + h - k, (240, 110, 40), 1, k); cv.px(x + i, y + h - k // 2, (255, 206, 90), 1, k // 2)
        for k in range(8): cv.px(x + R.randrange(-1, w), y - 2 - k, pal[0], 2, 1)
    elif estado == 'luz':
        cv.px(x, y, (214, 160, 84), w, h); cv.px(x + w // 2, y, pal[0], 1, h)
    elif estado == 'vidro':
        cv.px(x, y, (50, 56, 92), w, h); cv.line([(x, y + h - 1), (x + w - 1, y)], (110, 120, 160)); cv.line([(x + 2, y), (x + w - 2, y + h - 1)], PRE)
    elif estado == 'tabua':
        cv.line([(x - 1, y + 2), (x + w, y + h - 4)], (130, 86, 58)); cv.line([(x - 1, y + 3), (x + w, y + h - 3)], (92, 58, 44))
def entulho(x, w, h, pal, base=CHAO + 3):
    for _ in range(int(w * h / 14)):
        a = R.randrange(3, 9); t = R.random(); px = x + t * w; py = base - R.random() * h * math.sin(t * math.pi)
        cv.poly([(px - a, py + 2), (px - a / 2, py - a * .7), (px + a / 2, py - a * .5), (px + a, py + 2)], pal)
def toldo(x, y, w, c1, c2):
    for k in range(w):
        c = c1 if (k // 5) % 2 else c2
        if R.random() < .06: continue
        cv.px(x + k, y, c, 1, 8 + (k % 5 in (1, 2, 3)))
    cv.px(x, y, OUT, w, 1)
def predio(x, w, h, pal, letreiro=None, neon=(255, 80, 120), rombo=False):
    topo = CHAO - h
    n = w // 7; pts = [(x, CHAO + 3)]
    q = R.randrange(1, 3)
    for k in range(n + 1):
        alt = R.choice((0, 0, 3, 6)) + (R.randrange(8, 30) if (k > n * .62) == (q == 1) and rombo else 0)
        pts.append((x + w * k / n, topo + alt))
    pts.append((x + w, CHAO + 3)); m = cv.stamp(cv.m_poly(pts), pal, hl=2, sh=3)
    t = m & (cv.yy % 4 == 0) & ((cv.xx + cv.yy * 3) % 11 < 7); cv.paint(t & (np.random.RandomState(x + 99).rand(*m.shape) < .45), pal[0])
    antes = cv.a.copy()
    for y in range(topo + 14, CHAO - 50, 23):
        cv.px(x, y + 17, pal[2], w, 1); cv.px(x, y + 18, pal[0], w, 1)
        for xx in range(x + 8, x + w - 13, 18): janela(xx, y, 10, 13, pal, R.choice(('', '', 'vidro', 'tabua', 'fogo', 'luz', '')))
    # rachaduras e buracos
    for _ in range(w // 40):
        a, b = x + R.randrange(8, w - 8), topo + R.randrange(24, max(26, h - 46)); p = [(a, b)]
        for _ in range(6): a += R.randrange(-6, 7); b += R.randrange(3, 8); p.append((a, b))
        cv.line(p, pal[0]); cv.line([(u + 1, z) for u, z in p], PRE)
    if rombo:
        a, b = x + w * R.uniform(.3, .6), topo + h * .42
        bur = [(a + math.cos(k * .7) * R.uniform(9, 17), b + math.sin(k * .7) * R.uniform(8, 14)) for k in range(9)]
        cv.poly(bur, (PRE, PRE, PRE), ol=pal[2])
        for k in range(4): cv.line([(a - 8 + k * 5, b - 10), (a - 6 + k * 5, b - 2 + R.randrange(5))], (130, 90, 70))
    cv.a[~m] = antes[~m]
    # terreo: loja
    y = CHAO - 40
    cv.px(x + 3, y, pal[0], w - 6, 43)
    for xx in range(x + 7, x + w - 26, 34):
        tipo = R.choice(('grade', 'vitrine', 'vitrine', 'porta'))
        cv.px(xx, y + 12, PRE, 28, 31)
        if tipo == 'grade':
            for k in range(13, 43, 3): cv.px(xx, y + k, (104, 100, 124), 28, 1); cv.px(xx, y + k + 1, (66, 62, 86), 28, 1)
            cv.poly([(xx + 8, y + 42), (xx + 11, y + 28), (xx + 20, y + 31), (xx + 22, y + 42)], (PRE,) * 3, ol=(140, 134, 160))
        elif tipo == 'vitrine':
            cv.px(xx + 1, y + 14, (54, 50, 88), 26, 20)
            cv.poly([(xx + 4, y + 33), (xx + 9, y + 18), (xx + 14, y + 25), (xx + 20, y + 16), (xx + 24, y + 33)], (PRE,) * 3, ol=(128, 140, 180))
            cv.px(xx, y + 34, pal[1], 28, 9); cv.px(xx, y + 34, pal[2], 28, 1)
        else:
            cv.px(xx + 7, y + 15, (110, 62, 48), 14, 28); cv.px(xx + 9, y + 18, (74, 40, 40), 10, 9); cv.px(xx + 18, y + 31, (230, 190, 90), 1, 2)
    if letreiro:
        c1, c2 = R.choice((((214, 60, 60), (236, 220, 200)), ((50, 120, 130), (230, 214, 180)), ((206, 140, 40), (90, 44, 52))))
        toldo(x + 5, y + 2, w - 10, c1, c2)
        lw = len(letreiro) * 6 + 8; lx = x + (w - lw) // 2
        cv.poly([(lx, y - 12), (lx + lw, y - 12), (lx + lw, y), (lx, y)], ((20, 14, 30), (34, 24, 46), (70, 56, 84)))
        text(cv, lx + 5, y - 9, letreiro, neon)
        q = R.randrange(1, len(letreiro) - 1); text(cv, lx + 5 + q * 6, y - 9, letreiro[q], tuple(c // 3 for c in neon))

nomes = ['PADARIA', 'FARMACIA', 'BOTECO', 'HOTEL', 'CINEMA', 'MERCADO', 'LAN HOUSE', 'BARBEARIA', 'PASTELARIA', 'OFICINA', 'BANCA', 'ACADEMIA', 'DISCOS', 'LOTERICA']
neons = [(255, 86, 128), (90, 230, 240), (255, 206, 84), (140, 240, 130)]
x, k = -6, 0
while x < 1130:
    w = R.randrange(92, 168); h = R.randrange(92, 152)
    if k % 4 == 3:
        entulho(x + 4, w - 40, 30, TIJ[k % 4]); x += R.randrange(54, 84)   # vao com o horizonte visivel
    predio(x, w, min(h, 134), TIJ[(k * 3 + k // 4) % 4], nomes[k % len(nomes)], neons[k % 4], rombo=k % 2 == 1)
    if R.random() < .7: entulho(x + w - 34, 58, 17, TIJ[(k * 3) % 4])
    x += w + R.choice((0, 2, 4)); k += 1
CON = ((58, 52, 72), (92, 84, 106), (130, 122, 142))
MET = ((26, 32, 50), (46, 56, 80), (80, 94, 124))
VDE = (110, 240, 130)
def poste(xx):
    t = R.randrange(-9, 10); pl = ((34, 32, 48), (62, 60, 80), (104, 102, 124))
    cv.limb((xx, CHAO + 2), (xx + t, 56), 1.7, 1.2, pl); cv.limb((xx + t, 56), (xx + t + 17, 53), 1.2, 1, pl)
    cv.poly([(xx + t + 12, 53), (xx + t + 24, 52), (xx + t + 22, 57), (xx + t + 13, 57)], ((60, 58, 78), (100, 98, 120), (160, 158, 176)))
for xx in (120, 406, 692, 978, 3130, 3700): poste(xx)

# --- zona 2: viaduto caido (1230 a 2400)
def tela_arame(x0, x1):
    m = np.zeros((cv.h, cv.w), bool); m[CHAO - 30:CHAO + 2, x0:x1] = True
    cv.paint(m & (((cv.xx + cv.yy) % 6 == 0) | ((cv.xx - cv.yy) % 6 == 0)), (84, 74, 104))
    for xx in range(x0, x1, 40): cv.px(xx, CHAO - 34, (120, 112, 138), 2, 37)
tela_arame(1236, 1500); tela_arame(1820, 2110)
def laje(x0, x1, q0, q1):
    """pista do viaduto; q0/q1: inclinacao da ponta quebrada"""
    pts = [(x0 + q0, 30), (x1 - q1, 30)] + ([(x1 - q1 + 5, 36), (x1 - 3, 41), (x1, 54)] if q1 else [(x1, 54)]) + ([(x0, 54), (x0 + 4, 42), (x0 + q0 - 4, 36)] if q0 else [(x0, 54)])
    cv.poly(pts, CON, hl=2, sh=4); cv.px(x0 + q0 + 2, 44, CON[0], x1 - x0 - q0 - q1 - 4, 2)
    for xx in range(x0 + q0 + 4, x1 - q1 - 14, 22): cv.px(xx, 20, (120, 112, 138), 2, 10); cv.px(xx, 20, (150, 142, 164), 22, 2)
    for xx in range(x0 + 12, x1 - 12, 30): cv.px(xx, 48, (70, 62, 84), 14, 2)
    for bx, on in ((x0, q0), (x1 - 2, q1)):
        if on:
            for k in range(4): cv.line([(bx, 40 + k * 4), (bx + R.randrange(-9, 10), 50 + k * 5)], (150, 86, 60))      # vergalhoes
def pilar(x, txt=None, cor=(255, 86, 128)):
    cv.poly([(x - 20, 54), (x + 20, 54), (x + 13, 66), (x - 13, 66)], CON, hl=1, sh=2)
    cv.poly([(x - 12, 66), (x + 12, 66), (x + 12, CHAO + 3), (x - 12, CHAO + 3)], CON, hl=2, sh=4)
    for k in range(3): a_ = R.randrange(72, 118); cv.line([(x - 9 + k * 6, a_), (x - 12 + k * 7, a_ + 9)], CON[0])
    cv.poly([(x - 16, CHAO - 6), (x + 16, CHAO - 6), (x + 16, CHAO + 3), (x - 16, CHAO + 3)], CON)
    if txt:
        for k, ch in enumerate(txt): text(cv, x - 2, 72 + k * 9, ch, cor)
laje(1222, 1660, 0, 16); laje(1806, 2404, 18, 0)
for xx, t_, c_ in ((1290, None, 0), (1424, 'CASSIO', (90, 230, 240)), (1558, 'RESISTA'[:6], (255, 86, 128)), (1880, 'LUTE', (255, 206, 84)), (2020, None, 0), (2160, 'PH', (255, 80, 60)), (2300, 'GABI', (254, 150, 50))):
    pilar(xx, t_, c_)
# onibus pendurado na ponta do viaduto
def onibus(x, y, ang):
    c, s_ = math.cos(ang), math.sin(ang); T = lambda a, b: (x + a * c - b * s_, y + a * s_ + b * c)
    AM = ((140, 84, 22), (222, 150, 40), (255, 214, 110))
    cv.poly([T(0, -26), T(82, -26), T(86, -18), T(86, 0), T(0, 0)], AM, hl=2, sh=3)
    for k in range(5): cv.poly([T(5 + k * 14, -22), T(16 + k * 14, -22), T(16 + k * 14, -12), T(5 + k * 14, -12)], ((20, 16, 34), (34, 30, 56), (90, 100, 140)), ol=OUT)
    cv.poly([T(76, -23), T(84, -20), T(84, -10), T(76, -10)], ((40, 44, 80), (70, 84, 130), (150, 170, 210)))
    cv.line([T(2, -7), T(84, -7)], (150, 40, 40)); cv.line([T(2, -6), T(84, -6)], (150, 40, 40))
    for a_ in (16, 66): cv.ell(T(a_, 1), 6.5, 6.5, ((18, 14, 24), (36, 32, 44), (58, 54, 68))); cv.ell(T(a_, 1), 2.5, 2.5, PRT, ol=None)
PRT = ((96, 98, 112), (160, 164, 178), (226, 230, 238))
onibus(1612, 28, .5)
entulho(1650, 170, 40, CON); entulho(1690, 90, 58, CON)
cv.poly([(1712, CHAO + 3), (1724, 92), (1752, 80), (1766, 88), (1748, CHAO + 3)], CON, hl=2, sh=4)
# placa de transito
for xx in (1960, 2076): cv.px(xx, 54, (104, 102, 124), 3, 12)
cv.poly([(1946, 64), (2092, 64), (2092, 88), (1946, 88)], ((14, 70, 52), (24, 104, 74), (90, 170, 130)), hl=1, sh=2); cv.poly([(1949, 67), (2089, 67), (2089, 85), (1949, 85)], ((24, 104, 74),) * 3, ol=(210, 226, 214))
text(cv, 1958, 73, 'CODE.EXE   900 M', (236, 244, 238))

# --- zona 3: fabrica (2400 a 3080)
cv.poly([(2404, 34), (3076, 34), (3076, CHAO + 3), (2404, CHAO + 3)], MET, hl=2, sh=3)
for xx in range(2404, 3076, 48):
    cv.px(xx, 36, MET[0], 2, CHAO - 34); cv.px(xx + 2, 36, MET[2], 1, CHAO - 34)
    for yy in (40, 62, 104): cv.px(xx + 6, yy, MET[2], 2, 2); cv.px(xx + 42, yy, MET[2], 2, 2)
for xx in range(2420, 3060, 96): cv.poly([(xx, 34), (xx + 6, 14), (xx + 26, 14), (xx + 32, 34)], MET, hl=1, sh=2); cv.px(xx + 7, 12, (255, 130, 50), 18, 2)
for yy, c_ in ((50, ((130, 56, 24), (196, 92, 36), (246, 150, 78))), (57, ((60, 64, 84), (100, 106, 130), (160, 168, 190)))):
    cv.limb((2410, yy), (3070, yy), 2, 2, c_)
    for xx in range(2440, 3060, 120): cv.poly([(xx, yy - 4), (xx + 6, yy - 4), (xx + 6, yy + 4), (xx, yy + 4)], c_)
def tanque(x):
    """androide sendo montado dentro do vidro verde"""
    cv.poly([(x, 68), (x + 34, 68), (x + 34, CHAO + 2), (x, CHAO + 2)], ((14, 40, 40), (22, 74, 62), (60, 150, 110)), hl=1, sh=1)
    v = np.zeros((cv.h, cv.w), bool); v[74:CHAO - 4, x + 3:x + 32] = True
    cv.paint(v, (30, 104, 78)); cv.paint(v & ((cv.yy + cv.xx) % 9 == 0), (54, 150, 104)); cv.paint(v & (cv.yy > CHAO - 18), (24, 84, 68))
    k = (12, 38, 40); c_ = x + 17
    cv.paint(v & cv.m_ell((c_, 86), 5, 5), k); cv.paint(v & cv.m_poly([(c_ - 8, 93), (c_ + 8, 93), (c_ + 5, 110), (c_ - 5, 110)]), k)
    for d_ in (-1, 1): cv.paint(v & cv.m_limb((c_ + d_ * 8, 95), (c_ + d_ * 9, 112), 2, 1.6), k); cv.paint(v & cv.m_limb((c_ + d_ * 3, 110), (c_ + d_ * 4, 128), 2.2, 2), k)
    cv.px(c_ - 1, 85, (255, 60, 120), 4, 1); cv.px(x + 5, 76, (150, 240, 190), 2, 40)
    for _ in range(5): cv.px(x + R.randrange(5, 30), R.randrange(76, 126), (150, 240, 190))
    cv.px(x - 2, 66, MET[2], 38, 4); cv.px(x - 2, CHAO - 3, MET[0], 38, 6)
def terminal(x, w=62):
    cv.poly([(x, 70), (x + w, 70), (x + w, 112), (x, 112)], ((10, 12, 20), (14, 22, 26), (70, 84, 104)), hl=2, sh=0)
    for yy in range(75, 108, 4):
        xx = x + 5
        while xx < x + w - 8:
            n_ = R.randrange(2, 9)
            if R.random() < .75: cv.px(xx, yy, R.choice((VDE, (50, 150, 80), (50, 150, 80))), min(n_, x + w - 5 - xx), 2)
            xx += n_ + 2
def portao(x):
    cv.poly([(x, 72), (x + 64, 72), (x + 64, CHAO + 3), (x, CHAO + 3)], ((16, 14, 26), (24, 22, 38), (60, 60, 84)))
    for yy in range(80, CHAO, 7): cv.px(x + 4, yy, (44, 44, 64), 56, 1)
    m = np.zeros((cv.h, cv.w), bool); m[70:78, x - 3:x + 67] = True; m[72:CHAO + 3, x - 3:x + 2] = True; m[72:CHAO + 3, x + 62:x + 67] = True
    cv.paint(m, (232, 180, 44)); cv.paint(m & ((cv.xx + cv.yy) % 10 < 5), (30, 24, 34))
    cv.px(x + 28, 64, (255, 60, 60), 8, 4)
for k, xx in enumerate((2420, 2466, 2512)): tanque(xx)
terminal(2560); portao(2634); terminal(2712); tanque(2788); tanque(2834); portao(2884); terminal(2960); tanque(3034)
cv.poly([(2560, 6), (2710, 6), (2710, 32), (2560, 32)], ((8, 20, 16), (12, 32, 24), (60, 120, 84)), hl=1, sh=1)
for dx_ in range(8): 
    for i_, col in enumerate(FONT['CODE.EXE'[dx_]]):
        for r_ in range(7):
            if col >> r_ & 1: cv.px(2566 + dx_ * 18 + i_ * 3, 9 + r_ * 3, VDE, 3, 3)

# --- praca do chefe: telao quebrado
for xx in range(3096, FASE, 74):
    hh = R.randrange(20, 50)
    cv.poly([(xx, CHAO + 3), (xx + 2, CHAO - hh), (xx + 12, CHAO - hh - 9), (xx + 19, CHAO - hh + 3), (xx + 22, CHAO + 3)], CON, hl=2, sh=3)
    cv.line([(xx + 10, CHAO - hh - 7), (xx + 7, CHAO - hh - 20)], (120, 74, 60)); cv.line([(xx + 14, CHAO - hh - 5), (xx + 19, CHAO - hh - 17)], (120, 74, 60))
    entulho(xx + 14, 62, 18, CON)
for xx in (3440, 3566): cv.poly([(xx, 90), (xx + 8, 90), (xx + 8, CHAO + 3), (xx, CHAO + 3)], MET, sh=2)
cv.poly([(3416, 36), (3596, 30), (3600, 92), (3420, 96)], ((8, 14, 18), (12, 24, 22), (74, 90, 110)), hl=3, sh=2)
text(cv, 3436, 46, 'CODE.EXE INICIADO', VDE); text(cv, 3436, 60, 'CIDADE: APAGADA', (60, 170, 90)); text(cv, 3436, 74, 'HUMANOS: 4', (255, 80, 110))
cv.poly([(3560, 28), (3604, 26), (3604, 58), (3584, 52), (3578, 40)], (PRE,) * 3, ol=(74, 90, 110))
for a_, b_ in (((3578, 40), (3556, 62)), ((3556, 62), (3562, 84)), ((3584, 52), (3574, 78))): cv.line([a_, b_], (120, 140, 160))
cv.img().save(A / 'predios.png', optimize=True)

# --- rua
RH = 216 - CHAO
cv = Cv(FASE, RH); rs = np.random.RandomState(9)
asf = [(52, 46, 66), (60, 54, 74), (68, 62, 82)]
n = rs.rand(RH, FASE)
cv.a[..., :3] = np.array(asf, np.uint8)[np.where(n < .08, 0, np.where(n > .94, 2, 1))]; cv.a[..., 3] = 255
cv.px(0, 0, (112, 102, 118), FASE, 13)                      # calcada
for xx in range(0, FASE, 22): cv.line([(xx + 6, 0), (xx, 12)], (84, 76, 94))
cv.px(0, 6, (92, 84, 102), FASE, 1); cv.px(0, 0, (60, 50, 72), FASE, 2)
cv.px(0, 13, (152, 142, 152), FASE, 1); cv.px(0, 14, (76, 68, 86), FASE, 3); cv.px(0, 17, (38, 32, 50), FASE, 2)
for xx in range(20, FASE, 74): cv.poly([(xx, 45), (xx + 36, 45), (xx + 33, 49), (xx - 3, 49)], ((150, 124, 66), (180, 150, 78), (180, 150, 78)), ol=None)
cv.paint((n > .72) & (cv.yy > 44) & (cv.yy < 50), asf[1])
for _ in range(150):                                       # rachaduras
    a, b = R.randrange(FASE), R.randrange(20, RH - 4); p = [(a, b)]
    for _ in range(R.randrange(3, 8)): a += R.randrange(-14, 15); b += R.randrange(-4, 6); p.append((a, max(19, b)))
    cv.line(p, (34, 28, 46))
for _ in range(26):                                        # crateras
    a, b, r = R.randrange(FASE), R.randrange(28, RH - 8), R.randrange(9, 24)
    cv.paint(cv.m_ell((a, b), r + 2, r * .34 + 1.5), (86, 78, 98)); cv.paint(cv.m_ell((a, b + 1), r, r * .34), (34, 28, 44)); cv.paint(cv.m_ell((a + 1, b + 2), r * .7, r * .2), (24, 18, 34))
for _ in range(520):                                       # detritos
    a, b = R.randrange(FASE), R.randrange(3, RH - 3); c = R.choice(((104, 94, 112), (86, 72, 84), (134, 124, 136), (120, 80, 64)))
    w = R.randrange(1, 5); cv.px(a, b, c, w, 2); cv.px(a, b + 2, (34, 28, 46), w + 1, 1)
for _ in range(12):                                        # oleo
    a, b = R.randrange(FASE), R.randrange(24, RH - 8); cv.paint(cv.m_ell((a, b), R.randrange(12, 26), 3), (30, 24, 46)); cv.px(a - 6, b - 1, (96, 70, 130), 8, 1)
z = (cv.xx >= 2404) & (cv.xx < 3076)
liso = z & (cv.yy > 18); cv.a[liso, :3] = (cv.a[liso, :3] * .55 + np.array((40, 50, 74)) * .45).astype(np.uint8)
cv.paint(liso & ((cv.xx + (cv.yy - 18) // 2) % 56 == 0), (30, 34, 52)); cv.paint(liso & ((cv.yy - 18) % 16 == 0), (30, 34, 52)); cv.paint(liso & ((cv.yy - 18) % 16 == 1), (74, 84, 112))
fx = z & (cv.yy >= 20) & (cv.yy < 25); cv.paint(fx, (200, 152, 44)); cv.paint(fx & ((cv.xx + cv.yy) % 14 < 7), (36, 28, 40))
sb = (cv.xx > 1222) & (cv.xx < 2404) & (cv.yy > 26) & (cv.yy < 50) & ~((cv.xx > 1655) & (cv.xx < 1810)); cv.a[sb, :3] = (cv.a[sb, :3] * .72).astype(np.uint8)   # sombra do viaduto
cv.img().convert('RGB').save(A / 'rua.png', optimize=True)

# --- carros destruidos (passam na frente, em paralaxe) e no fundo
def carro(pal, w=96):
    cv = Cv(110, 52, 6, 46)
    cv.poly([(4, -8), (6, -20), (24, -23), (36, -35), (66, -35), (78, -22), (94, -18), (97, -6), (92, -2), (6, -2)], pal, hl=2, sh=3)
    cv.poly([(29, -23), (38, -32), (50, -32), (50, -23)], (PRE,) * 3, ol=pal[2]); cv.poly([(54, -32), (64, -32), (73, -23), (54, -23)], (PRE,) * 3, ol=pal[2])
    cv.line([(40, -24), (45, -31)], (120, 130, 170)); cv.line([(52, -22), (52, -5)], pal[0])
    for a, b, w_ in ((14, -14, 9), (60, -12, 12), (80, -15, 7), (30, -8, 10)): cv.px(a, b, (130, 72, 46), w_, 3); cv.px(a + 2, b + 3, (92, 48, 38), w_ - 3, 1)
    for a in (21, 77): cv.ell((a, -4), 7.5, 7.5, ((18, 14, 24), (36, 32, 44), (58, 54, 68))); cv.ell((a, -4), 3, 3, ((80, 76, 92), (120, 116, 132), (170, 166, 180)), ol=None)
    cv.px(92, -15, (255, 220, 140), 3, 3)
    return cv.img()
for i, p in enumerate((((92, 34, 44), (142, 50, 54), (196, 84, 74)), ((34, 66, 88), (50, 100, 122), (92, 150, 164)), ((120, 92, 40), (180, 142, 58), (232, 200, 104)))):
    carro(p).save(A / f'carro{i}.png')
