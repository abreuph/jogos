"""Gera as folhas de sprites: golpes do PH, androides, chefe e objetos."""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image
from pixel import *

RAIZ = Path(__file__).resolve().parent.parent
PH_DIR = RAIZ.parent / 'PersonagensPH' / 'PH'
SAIDA = RAIZ / 'assets'
META = {}

def folha(nome, w, h, ox, oy, anims):
    quadros = [(a, f) for a, fs in anims.items() for f in fs]
    cols = max(1, min(12, 2400 // w))
    im = Image.new('RGBA', (cols * w, math.ceil(len(quadros) / cols) * h))
    idx = {}
    for i, (a, f) in enumerate(quadros):
        im.paste(f, (i % cols * w, i // cols * h))
        idx.setdefault(a, []).append(i)
    im.save(SAIDA / f'{nome}.png', optimize=True)
    META[nome] = dict(w=w, h=h, ox=ox, oy=oy, cols=cols, anims=idx)

# ------------------------------------------------------------------ PH
base = Image.open(PH_DIR / 'personagem_iso8_all.png').convert('RGBA')
def cel(r, c): return base.crop((c * 64, r * 64, c * 64 + 64, r * 64 + 64))

W, H, OX, OY = 104, 84, 50, 78
SKIN = ((196, 118, 72), (246, 180, 108), (255, 208, 142))
SHIRT = ((20, 13, 16), (30, 19, 21), (42, 28, 31))
RED = ((196, 10, 12), (236, 15, 12), (250, 24, 18))
SHORT = ((54, 41, 46), (72, 57, 65), (84, 68, 77))
CROC = ((44, 44, 48), (74, 74, 78), (112, 112, 114))
TAT = (74, 58, 54)

def cabeca(sem_oculos=False):
    a = np.array(cel(2, 0))
    a[22:] = 0
    im = Image.fromarray(a).copy()
    if sem_oculos:  # apaga a haste e a armacao, deixa o olho
        p = im.load()
        for x in (28, 29, 30, 33, 34, 35): p[x, 15] = (*SKIN[1], 255)
        for x in (31, 32): p[x, 15] = (95, 47, 54, 255)
        for x in range(35, 41): p[x, 14] = (*SKIN[1], 255)
        p[36, 15] = p[37, 15] = (255, 60, 50, 255)      # olho aceso
        p[36, 16] = (255, 200, 190, 255); p[37, 16] = (255, 60, 50, 255)
    return im

HEAD, HEAD2 = cabeca(), cabeca(True)

def epx(a):
    """dobra o desenho sem borrar (Scale2x)"""
    p = np.pad(a, ((1, 1), (1, 1), (0, 0))).view(np.uint32)[..., 0]; c, t, b, l, r = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    o = np.repeat(np.repeat(c, 2, 0), 2, 1); k = (t != b) & (l != r)
    for y, x, u, v in ((0, 0, t, l), (0, 1, t, r), (1, 0, b, l), (1, 1, b, r)): o[y::2, x::2] = np.where(k & (u == v), u, c)
    return o[..., None].copy().view(np.uint8)
CAB_K, CORPO_K, PE = .8, 1.075, 2          # cabeca 20% menor; o corpo cresce um pouco para a altura continuar 59
PW, PH_H, PX, PY = 114, 92, 55, 85
def monta(tras, cab, frente, pescoco):
    """junta corpo, cabeca (encolhida em volta do pescoco) e braco da frente, com 2 pontos da folha por ponto do jogo"""
    X, Y = (np.arange(PW * PE) + .5) / PE - PX, (np.arange(PH_H * PE) + .5) / PE - PY; X, Y = X / CORPO_K + OX, Y / CORPO_K + OY; o = Image.new('RGBA', (PW * PE, PH_H * PE))
    for im, k in ((tras, 1), (cab, CAB_K), (frente, 1)):
        a = np.array(im); a[a[..., 3] == 0] = 0; a = epx(epx(a)); x, y = [np.floor((c + (v - c) / k) * 4).astype(int) for v, c in ((X, pescoco[0]), (Y, pescoco[1]))]
        r = a[np.clip(y, 0, H * 4 - 1)][:, np.clip(x, 0, W * 4 - 1)].copy(); r[(y < 0) | (y >= H * 4)] = 0; r[:, (x < 0) | (x >= W * 4)] = 0; o.alpha_composite(Image.fromarray(r))
    return o
def croc(cv, ank, ang=0, descalco=False):
    c, s = math.cos(ang), math.sin(ang)
    t = lambda x, y: (ank[0] + x * c - y * s, ank[1] + x * s + y * c)
    if descalco:
        cv.poly([t(-2, -1), t(2, -1), t(6, 2), t(6, 3), t(-3, 3)], SKIN)
        return
    cv.poly([t(-3, 0), t(-2, -2), t(2, -2), t(5, 0), t(6, 1), t(6, 3), t(-3, 3)], CROC)
    cv.px(*t(3, 0), OUT); cv.px(*t(5, 1), OUT)
    cv.px(*t(-2, 0), (170, 170, 170))

def braco(cv, om, mao, sinal, tras=False):
    cot, m = ik(om, mao, 10, 11, sinal)
    sk = (SKIN[0], (222, 152, 92), SKIN[1]) if tras else SKIN
    meio = (om[0] + (cot[0] - om[0]) * .62, om[1] + (cot[1] - om[1]) * .62)
    cv.stamp(cv.m_limb(meio, cot, 2.2, 2.1) | cv.m_limb(cot, m, 2.1, 1.8), sk)
    for k in range(9):       # antebraco fechado de tatuagem, como no boneco parado
        f = k / 9; x, y = cot[0] + (m[0] - cot[0]) * f, cot[1] + (m[1] - cot[1]) * f
        cv.px(x + (-1, 1, 0)[k % 3], y + (0, -1, 1)[k % 3], TAT)
        if k % 2: cv.px(x + (1, 0, -1)[k % 3], y + (1, 1, -1)[k % 3], (108, 80, 66))
    mg = cv.stamp(cv.m_limb(om, meio, 3.3, 3), SHIRT)
    dx, dy = meio[0] - om[0], meio[1] - om[1]; L = math.hypot(dx, dy) or 1; al = ((cv.xx - OX - om[0]) * dx + (cv.yy - OY - om[1]) * dy) / L; at = ((cv.yy - OY - om[1]) * dx - (cv.xx - OX - om[0]) * dy) / L
    cv.paint(mg & (al > L + .4) & (al < L + 2.3), RED[1])                                       # barra vermelha da manga
    cv.paint(mg & (al < 2.2) & (np.floor(at + al * .5 + 9) % 3 == 0), RED[1])                       # listras do ombro
    cv.ell(m, 2.3, 2.2, sk)
    cv.px(m[0], m[1], TAT)
    return m

def chinelo(cv, a, ang):
    c, s = math.cos(ang), math.sin(ang); f = lambda x, y: (a[0] + x * c - y * s, a[1] + x * s + y * c)
    cv.poly([f(-3, 0), f(-2, -1), f(2, -1), f(5, 0), f(6, 1), f(6, 2), f(-3, 2)], ((58, 50, 53), (86, 81, 84), (98, 93, 95)))
    for x, y in ((1, 0), (3, 0), (4, 1), (0, 1)): cv.px(*f(x, y), (46, 40, 43))
    cv.px(*f(-2, 0), (153, 150, 149))
def perna(cv, q, pe, ang, tras=False, descalco=False):
    j, p = ik(q, (pe[0], pe[1] - 3), 9.5, 10.5, -1)
    cv.limb(j, p, 2.3, 1.9, SKIN if not tras else (SKIN[0], (222, 152, 92), SKIN[1]))
    croc(cv, p, ang, True) if descalco else chinelo(cv, (p[0], p[1] + 1), ang)
    sh = SHORT if not tras else tuple(tuple(int(v * .8) for v in c) for c in SHORT)
    jj = (j[0] + (p[0] - j[0]) * .22, j[1] + (p[1] - j[1]) * .22)
    cv.stamp(cv.m_limb(q, j, 3.8, 3.2) | cv.m_limb(j, jj, 3.2, 2.9), sh)

def ph(hip=(0, -21), sho=(0, -37), hf=(8, -26), hb=(9, -30), ff=(7, 0), fb=(-7, 0),
       af=0, ab=0, head=(0, 0), cot=1, cotb=1, sem=False, desc=False, extra=None, olha=0):
    cv = Cv(W, H, OX, OY)
    braco(cv, (sho[0] + 2, sho[1] + 1), hb, cotb, True)
    perna(cv, (hip[0] + 1, hip[1]), fb, ab, True)
    perna(cv, hip, ff, af, False, desc)
    # tronco: mesma largura, faixas e barra reta do boneco parado
    dx, dy = sho[0] - hip[0], sho[1] - hip[1]; L = math.hypot(dx, dy) or 1; ux, uy = dx / L, dy / L
    al = (cv.xx - OX - hip[0]) * ux + (cv.yy - OY - hip[1]) * uy + 1.5; at = (cv.yy - OY - hip[1]) * ux - (cv.xx - OX - hip[0]) * uy; k = al / (L + 2) * 18
    m = (al > 0) & (k < 18.6) & (np.abs(at) < np.where(k > 16.6, 4.4, 5.4)); cv.stamp(m, SHIRT, hl=0)
    faixa = ((k > .1) & (k < 2.2)) | ((k > 4.3) & (k < 6.4)) | ((k > 9.2) & (k < 12.2)) | ((k > 14) & (k < 16.4)); er = m & faixa
    cv.paint(er, RED[1]); cv.paint(er & ~shift(m, 1, 0), RED[0])
    c = (hip[0] + ux * (L * .8) - uy * 3, hip[1] + uy * (L * .8) + ux * 3); cv.px(c[0] - 1, c[1], (240, 240, 236), 2, 2)
    cb, fr = Cv(W, H, OX, OY), Cv(W, H, OX, OY); cb.paste(HEAD2 if sem else HEAD, sho[0] - 32 + head[0], sho[1] + 38 - 62 + head[1])
    if olha: cb.a = np.array(cb.img().rotate(olha, Image.NEAREST, center=(OX + sho[0] + head[0], OY + sho[1] - 2 + head[1])))
    braco(fr, (sho[0] - 2, sho[1] + 1), hf, cot)
    if extra:
        if getattr(extra, 'fundo', False): m = fr.a.copy(); fr.a[cv.a[..., 3] > 0] = cv.a[cv.a[..., 3] > 0]; b = fr.a.copy(); extra(fr); n = (fr.a != b).any(2); m[n] = fr.a[n]; fr.a = m
        else: extra(fr)
    return monta(cv.img(), cb.img(), fr.img(), (OX + sho[0] + head[0], OY + sho[1] - 1 + head[1]))

def orig(r):
    o = []
    for c in range(8):
        im = Image.new('RGBA', (W, H)); im.alpha_composite(cel(r, c), (OX - 32, OY - 62)); a = np.array(im)
        y = np.nonzero(((a[..., 0] > 150) & (a[..., 1] < 70) & (a[..., 3] > 0)).any(1))[0][0]; cab, tr = a.copy(), a.copy(); cab[y:] = 0; tr[:y] = 0; x = np.nonzero(a[y, :, 3])[0].mean()
        o.append(monta(Image.fromarray(tr), Image.fromarray(cab), Image.new('RGBA', (W, H)), (x + .5, y)))
    return o

def estica(nome, k, e=2):
    """aumenta um personagem k vezes, com e pontos da folha por ponto do jogo"""
    m = META[nome]; im = Image.open(SAIDA / f'{nome}.png').convert('RGBA'); n = max(max(v) for v in m['anims'].values()) + 1; c, w, h = m['cols'], m['w'], m['h']
    w2, h2, ox, oy = math.ceil(w * k) + 1, math.ceil(h * k) + 1, math.ceil(m['ox'] * k), math.ceil(m['oy'] * k); o = Image.new('RGBA', (c * w2 * e, -(-n // c) * h2 * e))
    X, Y = [np.floor((((np.arange(t * e) + .5) / e - q) / k + q0) * 4).astype(int) for t, q, q0 in ((w2, ox, m['ox']), (h2, oy, m['oy']))]
    for i in range(n):
        a = np.array(im.crop((i % c * w, i // c * h, i % c * w + w, i // c * h + h))); a[a[..., 3] == 0] = 0; a = epx(epx(a))
        r = a[np.clip(Y, 0, h * 4 - 1)][:, np.clip(X, 0, w * 4 - 1)].copy(); r[(Y < 0) | (Y >= h * 4)] = 0; r[:, (X < 0) | (X >= w * 4)] = 0; o.paste(Image.fromarray(r), (i % c * w2 * e, i // c * h2 * e))
    o.save(SAIDA / f'{nome}.png', optimize=True); META[nome] = dict(m, w=w2, h=h2, ox=ox, oy=oy, e=e)
def rastro(c0, r, a0, a1, cor=(255, 240, 200), esp=4):
    def f(cv):
        d = np.hypot(cv.xx - OX - c0[0], cv.yy - OY - c0[1])
        an = np.degrees(np.arctan2(cv.yy - OY - c0[1], cv.xx - OX - c0[0]))
        k = np.clip((an - a0) / (a1 - a0), 0, 1)
        m = (an > a0) & (an < a1) & (d < r) & (d > r - esp * np.sin(k * math.pi)) & (cv.a[..., 3] == 0)
        cv.paint(m, cor)
    f.fundo = True
    return f

def oculos(x, y):
    def f(cv):
        cv.px(x, y, (16, 14, 18), 7, 1); cv.px(x, y, (16, 14, 18), 1, 3); cv.px(x + 6, y, (16, 14, 18), 1, 3)
        cv.px(x + 1, y + 1, (190, 220, 236), 5, 2)
    return f

def naMao(x, y):
    return lambda cv: (croc(cv, (x, y), -.5))

def gira(im, a): return rot(im, a, PW * PE, PH_H * PE, PX * PE, PY * PE, 10 * PE)
guarda = dict(hf=(9, -33), hb=(12, -36), ff=(-6, 0), fb=(7, 0))
hurt = ph(hip=(-1, -21), sho=(-5, -35), hf=(4, -28), hb=(8, -31), ff=(-5, 0), fb=(8, 0), head=(-2, 1))
giro = ph(hip=(0, -24), sho=(-4, -38), hf=(-16, -36), hb=(12, -40), ff=(22, -26), fb=(-1, 0), af=-.2,
          extra=rastro((0, -26), 34, -50, 80))
anims = dict(
    idle=orig(2), walk=orig(10), run=orig(18),
    jab=[ph(**{**guarda, 'hf': (3, -34)}), ph(**{**guarda, 'sho': (3, -37), 'hf': (6, -32), 'hb': (25, -37)}),
         ph(**guarda)],
    direto=[ph(**{**guarda, 'sho': (-2, -37), 'hf': (-9, -33)}),
            ph(hip=(2, -21), sho=(6, -36), hf=(27, -37), hb=(9, -31), ff=(-9, 0), fb=(10, 0)),
            ph(**{**guarda, 'sho': (3, -37), 'hf': (14, -34)})],
    chute=[ph(hip=(0, -23), sho=(-3, -38), hf=(4, -30), hb=(9, -36), ff=(8, -14), fb=(-3, 0)),
           *[ph(hip=(2, -23), sho=(-6 - k % 2, -37 + k % 2), hf=(-15 - k % 2 * 3, -28), hb=(8, -42), ff=(26, z), fb=(-3, 0), af=-1.2) for k, z in enumerate((-30, -23, -34, -20, -28))],
           ph(hip=(0, -23), sho=(-3, -38), hf=(4, -30), hb=(9, -36), ff=(10, -10), fb=(-3, 0))],
    gancho=[ph(hip=(0, -16), sho=(3, -30), hf=(4, -15), hb=(11, -30), ff=(-8, 0), fb=(8, 0)),
            ph(hip=(2, -24), sho=(4, -40), hf=(15, -56), hb=(4, -30), ff=(12, -13), fb=(-2, 0), af=.5, cot=1,
               extra=rastro((4, -36), 26, -75, 50)),
            ph(hip=(2, -24), sho=(3, -40), hf=(10, -58), hb=(5, -29), ff=(10, -10), fb=(-2, 0), af=.7)],
    rajada=[ph(**guarda), *[ph(hip=(1, -21), sho=(4 if k % 2 else 2, -37), ff=(-7, 0), fb=(9, 0), **(dict(hf=(26, z), hb=(9, -33)) if k % 2 else dict(hf=(3, -32), hb=(26, z)))) for k, z in enumerate((-40, -33, -44, -29, -38, -35))], ph(**guarda)],
    embaixa=[ph(hip=(0, -21), sho=(-2, -37), hf=(-12, -32), hb=(12, -36), ff=(3, 0), fb=(-5, 0)), ph(hip=(0, -23), sho=(-4, -38), hf=(-15, -34), hb=(11, -40), ff=(11, -15), fb=(-3, 0), af=.4),
             ph(hip=(0, -22), sho=(-6, -36), hf=(-18, -36), hb=(8, -44), ff=(24, -24), fb=(-3, 0), af=-.7)],
    golaco=[ph(hip=(-1, -21), sho=(3, -36), hf=(14, -40), hb=(-12, -40), ff=(-19, -12), fb=(5, 0), af=1.1), ph(hip=(-1, -21), sho=(4, -36), hf=(16, -42), hb=(-12, -42), ff=(-21, -16), fb=(5, 0), af=1.4),
            ph(hip=(1, -22), sho=(-5, -37), hf=(-19, -40), hb=(12, -42), ff=(25, -18), fb=(-2, 0), af=-.5), ph(hip=(1, -23), sho=(-7, -37), hf=(-21, -36), hb=(8, -48), ff=(22, -32), fb=(-2, 0), af=-1)],
    ciranda=[ph(hf=(7, -28), hb=(3, -31), ff=(-7, 0), fb=(7, 0)), ph(hip=(0, -20), sho=(0, -36), hf=(-20, -40), hb=(20, -42), ff=(-9, 0), fb=(9, 0), cot=-1)],
    bicicleta=[gira(ph(hip=(0, -23), sho=(-3, -38), hf=(-15, -30), hb=(12, -44), ff=(12, -14), fb=(-4, -3), af=.2), 55), gira(ph(hip=(0, -23), sho=(-5, -38), hf=(-18, -32), hb=(10, -46), ff=(25, -24), fb=(-3, -4), af=-.6), 85)],
    joelho=[ph(hip=(0, -21), sho=(-1, -36), hf=(12, -34), hb=(14, -36)),
            ph(hip=(4, -25), sho=(2, -40), hf=(8, -28), hb=(12, -30), ff=(8, -14), fb=(-3, 0), af=.6)],
    giratorio=[ph(hip=(0, -19), sho=(-2, -34), hf=(-10, -30), hb=(8, -34), ff=(-9, 0), fb=(6, 0)), giro,
               giro.transpose(Image.FLIP_LEFT_RIGHT).transform(giro.size, Image.AFFINE, (1, 0, PW * PE - 1 - 2 * PX * PE, 0, 1, 0)), giro,
               ph(**guarda)],
    ombrada=[ph(hip=(-2, -20), sho=(8, -33), hf=(14, -28), hb=(16, -30), ff=(-14, 0), fb=(9, 0), ab=0)],
    pulo=[ph(hip=(0, -24), sho=(1, -39), hf=(8, -44), hb=(-6, -44), ff=(-6, -5), fb=(7, -10), af=.6),
          ph(hip=(0, -24), sho=(1, -39), hf=(-10, -40), hb=(12, -42), ff=(-6, -7), fb=(7, -4), af=.4)],
    voadora=[ph(hip=(0, -26), sho=(-9, -36), hf=(-18, -30), hb=(2, -40), ff=(22, -20), fb=(4, -14), af=-.1)],
    mergulho=[ph(hip=(-2, -27), sho=(5, -38), hf=(16, -22), hb=(10, -46), ff=(-12, -16), fb=(-4, -12), af=.8, ab=.8)],
    crocs=[ph(hip=(-1, -21), sho=(3, -34), hf=(8, -14), hb=(12, -30), ff=(7, -9), fb=(-3, 0), af=-.2),
           ph(hip=(-1, -22), sho=(-4, -37), hf=(-17, -46), hb=(10, -36), ff=(8, 0), fb=(-7, 0), cot=1, desc=True, extra=naMao(-17, -50)),
           ph(hip=(2, -21), sho=(6, -35), hf=(25, -36), hb=(-4, -30), ff=(10, 0), fb=(-10, 0), desc=True),
           ph(hip=(1, -22), sho=(4, -36), hf=(17, -26), hb=(0, -28), ff=(9, 0), fb=(-8, 0), desc=True)],
    laser=[ph(hf=(10, -45), hb=(9, -30), cot=1),
           ph(sho=(-1, -37), hf=(13, -36), hb=(5, -27), sem=True, extra=oculos(13, -39), ff=(8, 0), fb=(-8, 0)),
           ph(hip=(0, -21), sho=(2, -36), hf=(-8, -25), hb=(5, -27), sem=True, extra=oculos(-14, -25), ff=(10, 0), fb=(-10, 0), head=(1, 0)),
           ph(hip=(1, -20), sho=(-4, -35), hf=(-15, -20), hb=(8, -22), sem=True, extra=oculos(-20, -19), ff=(11, 0), fb=(-11, 0), olha=28)],
    dor=[hurt],
    voando=[rot(hurt, 55, PW * PE, PH_H * PE, PX * PE, PY * PE, 8 * PE)],
    caido=[rot(hurt, 88, PW * PE, PH_H * PE, PX * PE, PY * PE, -4 * PE)],
    levanta=[ph(hip=(-2, -13), sho=(4, -27), hf=(11, -5), hb=(13, -10), ff=(-8, 0), fb=(6, 0), head=(1, 1))],
    vitoria=[ph(hf=(-6, -56), hb=(6, -56), cot=-1, cotb=1), ph(hf=(-7, -58), hb=(8, -58), hip=(0, -23), sho=(0, -38), cot=-1)],
)
folha('ph', PW * PE, PH_H * PE, PX, PY, anims); META['ph'].update(w=PW, h=PH_H, e=PE)

# ------------------------------------------------------------------ ANDROIDES
def ciclo(n, amp, lift, y=0):
    o = []
    for i in range(n):
        a = i / n * 2 * math.pi
        o.append(((amp * math.cos(a), y - max(0, lift * math.sin(a))), (amp * math.cos(a + math.pi), y - max(0, lift * math.sin(a + math.pi))),
                  abs(math.sin(a)), math.cos(a)))
    return o

JUNTA = ((30, 30, 42), (56, 58, 76), (92, 96, 118))
MAG = (255, 48, 110)

def olho(cv, x, y, w, c, h=1):
    cv.px(x - 1, y, tuple(v // 2 for v in c), w + 2, h); cv.px(x, y, c, w, h); cv.px(x + w - 1, y, (255, 236, 236), 1, 1)

# --- Sucata: magro, coluna a mostra, uma antena
ACO = ((86, 104, 132), (142, 164, 190), (206, 222, 234))
def sucata(hip=(0, -24), sho=(1, -41), hf=(10, -30), hb=(11, -33), ff=(6, 0), fb=(-6, 0), head=(0, 0), cot=1):
    cv = Cv(96, 80, 46, 74)
    def arm(s, h, pal):
        e, m = ik(s, h, 11, 12, cot)
        cv.limb(s, e, 1.6, 1.5, JUNTA); cv.limb(e, m, 1.6, 1.3, JUNTA)
        cv.plate(e, m, [(.1, -3), (.8, -2), (.8, 2), (.1, 3)], pal)
        cv.ell(s, 3.4, 3.2, pal); cv.ell(m, 2.6, 2.6, JUNTA); cv.px(m[0] + 2, m[1] - 1, ACO[2]); cv.px(m[0] + 2, m[1] + 1, ACO[2])
    def leg(q, f, pal):
        j, p = ik(q, (f[0], f[1] - 2), 12, 12, -1)
        cv.limb(q, j, 2, 1.6, JUNTA); cv.limb(j, p, 1.6, 1.4, JUNTA)
        cv.plate(j, p, [(-.1, -3), (.8, -2), (.8, 2), (-.1, 3)], pal)
        cv.poly([(p[0] - 3, p[1]), (p[0] + 1, p[1] - 2), (p[0] + 6, p[1] + 2), (p[0] - 3, p[1] + 2)], pal)
    esc = ((62, 74, 98), (96, 112, 138), (142, 164, 190))
    arm((sho[0] + 3, sho[1] + 1), hb, esc); leg((hip[0] + 2, hip[1]), fb, esc)
    cv.limb(sho, hip, 1.8, 1.8, JUNTA)
    for i in range(4): cv.px(hip[0] - 2 + (sho[0] - hip[0]) * i / 5, hip[1] - 2 - i * 2, ACO[1], 4, 1)
    cv.poly([(hip[0] - 5, hip[1] - 2), (hip[0] + 5, hip[1] - 2), (hip[0] + 3, hip[1] + 3), (hip[0] - 3, hip[1] + 3)], ACO)
    leg((hip[0] - 1, hip[1]), ff, ACO)
    cv.poly([(sho[0] - 6, sho[1] - 2), (sho[0] + 6, sho[1] - 2), (sho[0] + 7, sho[1] + 5), (sho[0] + 2, sho[1] + 10), (sho[0] - 4, sho[1] + 8)], ACO)
    cv.px(sho[0] + 3, sho[1] + 2, MAG, 2, 2); cv.line([(sho[0] - 4, sho[1] + 3), (sho[0], sho[1] + 5)], ACO[0])
    hx, hy = sho[0] + 1 + head[0], sho[1] - 9 + head[1]
    cv.limb((hx, hy), sho, 1.4, 1.4, JUNTA)
    cv.line([(hx - 4, hy - 5), (hx - 7, hy - 12)], OUT); cv.px(hx - 7, hy - 13, MAG, 2, 2)
    cv.poly([(hx - 6, hy - 4), (hx - 2, hy - 7), (hx + 4, hy - 6), (hx + 6, hy - 2), (hx + 5, hy + 3), (hx + 1, hy + 5), (hx - 4, hy + 3)], ACO)
    cv.px(hx, hy - 2, OUT, 7, 3); olho(cv, hx + 2, hy - 1, 3, MAG); cv.px(hx + 1, hy + 3, OUT, 3, 1)
    arm((sho[0] - 3, sho[1] + 1), hf, ACO)
    return cv.img()

def comuns(f, w, h, ox, oy, hurtk, chao=0):
    d = f(**hurtk)
    return dict(dor=[d], voando=[rot(d, 55, w, h, ox, oy, 8)], caido=[rot(d, 88, w, h, ox, oy, chao)])

folha('sucata', 96, 80, 46, 74, dict(
    idle=[sucata(sho=(1, -41 + b), hf=(10, -30 + b), hb=(12, -33 + b)) for b in (0, 0, 1, 1)],
    walk=[sucata(hip=(0, -24 - u), sho=(2, -41 - u), ff=a, fb=b, hf=(8 - 4 * c, -30), hb=(10 + 4 * c, -32)) for a, b, u, c in ciclo(8, 9, 5)],
    prepara=[sucata(hip=(-2, -23), sho=(-4, -39), hf=(-15, -36), hb=(8, -34), ff=(-8, 0), fb=(7, 0))],
    ataca=[sucata(hip=(3, -22), sho=(8, -37), hf=(31, -36), hb=(6, -28), ff=(-10, 0), fb=(11, 0))],
    **comuns(sucata, 96, 80, 46, 74, dict(hip=(-1, -23), sho=(-6, -38), hf=(6, -26), hb=(10, -30), ff=(-5, 0), fb=(8, 0), head=(-3, 1)))))

# --- Lamina: curvado, laranja, bracos de lamina, pernas invertidas
LAR = ((160, 66, 22), (232, 122, 34), (255, 190, 84))
FIO = ((130, 150, 170), (206, 222, 232), (255, 255, 255))
AMA = (255, 238, 90)
def lamina(hip=(-4, -20), sho=(6, -31), hf=(16, -22), hb=(18, -26), ff=(4, 0), fb=(-8, 0), lf=(.9, .1), lb=(.9, 0), rast=None):
    cv = Cv(120, 72, 52, 66)
    def arm(s, h, d, pal):
        e, m = ik(s, h, 8, 8, 1)
        cv.limb(s, e, 1.8, 1.6, JUNTA); cv.limb(e, m, 2.6, 2.2, pal)
        L = math.hypot(*d); d = (d[0] / L, d[1] / L); n = (-d[1], d[0])
        P = lambda a, b: (m[0] + d[0] * a + n[0] * b, m[1] + d[1] * a + n[1] * b)
        cv.poly([P(-3, -2), P(14, -3), P(23, 1), P(12, 2), P(-3, 2)], FIO)
        cv.ell(s, 3.4, 3.4, pal)
    def leg(q, f, pal):
        j, p = ik(q, (f[0] - 1, f[1] - 8), 9, 9, -1)
        cv.limb(q, j, 3.4, 2.2, pal); cv.limb(j, p, 1.7, 1.4, JUNTA); cv.limb(p, (f[0] + 2, f[1] - 1), 1.4, 1.2, JUNTA)
        cv.poly([(f[0] - 1, f[1] - 2), (f[0] + 6, f[1]), (f[0] - 1, f[1])], pal)
    esc = ((104, 44, 24), (164, 78, 28), (206, 110, 44))
    arm((sho[0] + 2, sho[1]), hb, lb, esc); leg((hip[0] + 2, hip[1]), fb, esc)
    cv.poly([(hip[0] - 4, hip[1] - 4), (sho[0] - 5, sho[1] - 6), (sho[0] + 5, sho[1] - 3), (sho[0] + 4, sho[1] + 5), (hip[0] + 5, hip[1] + 2), (hip[0] - 2, hip[1] + 3)], LAR)
    for i in range(3):  # espinhos nas costas
        x, y = hip[0] - 3 + (sho[0] - hip[0] - 4) * i / 2, hip[1] - 5 + (sho[1] - hip[1]) * i / 2
        cv.poly([(x - 1, y + 2), (x - 6, y - 5), (x + 3, y)], FIO)
    leg(hip, ff, LAR)
    hx, hy = sho[0] + 8, sho[1] - 5
    cv.poly([(hx - 6, hy - 3), (hx - 1, hy - 5), (hx + 8, hy + 1), (hx + 4, hy + 4), (hx - 4, hy + 4)], LAR)
    cv.poly([(hx - 4, hy - 4), (hx - 12, hy - 9), (hx - 1, hy - 5)], LAR)
    cv.px(hx, hy - 1, OUT, 6, 2); olho(cv, hx + 2, hy, 3, AMA)
    arm((sho[0] - 2, sho[1] + 1), hf, lf, LAR)
    if rast:
        d = np.hypot((cv.xx - 52 - 14), (cv.yy - 66 + 26) * 1.2); k = (d < 36) & (d > 31) & (cv.xx > 74) & (cv.a[..., 3] == 0)
        cv.paint(k, (255, 246, 200))
    return cv.img()
folha('lamina', 120, 72, 52, 66, dict(
    idle=[lamina(sho=(6, -31 + b), hf=(14, -22 + b), hb=(17, -26 + b), lf=(.5, -.8), lb=(.6, -.7)) for b in (0, 1, 1, 0)],
    walk=[lamina(hip=(-4, -20 - u), sho=(7, -30 - u), ff=(a[0] - 2, a[1]), fb=(b[0] - 2, b[1]), hf=(4, -22), hb=(8, -24), lf=(-1, -.25), lb=(-1, -.45)) for a, b, u, c in ciclo(6, 12, 7)],
    prepara=[lamina(hip=(-7, -17), sho=(1, -27), hf=(-8, -34), hb=(4, -38), lf=(-.6, -.9), lb=(-.3, -1), ff=(2, 0), fb=(-14, 0))],
    ataca=[lamina(hip=(2, -18), sho=(13, -27), hf=(27, -23), hb=(27, -31), lf=(1, .15), lb=(1, -.1), ff=(-12, 0), fb=(14, 0), rast=1)],
    **comuns(lamina, 120, 72, 52, 66, dict(hip=(-3, -20), sho=(-2, -34), hf=(4, -22), hb=(12, -28), lf=(.4, 1), lb=(.8, .8)))))

# --- Bruto: largo, verde-ferrugem, sem pescoco, punhos-martelo
VER = ((44, 66, 58), (80, 112, 90), (134, 166, 124))
FER = ((104, 54, 40), (156, 88, 58), (204, 134, 88))
VRM = (255, 70, 40)
def bruto(hip=(0, -24), sho=(2, -48), hf=(18, -20), hb=(24, -24), ff=(9, 0), fb=(-9, 0), cot=1):
    cv = Cv(150, 108, 70, 100)
    def arm(s, h, pal):
        e, m = ik(s, h, 15, 16, cot)
        cv.limb(s, e, 4, 4, JUNTA); cv.limb(e, m, 5, 6, pal)
        cv.poly([(m[0] - 8, m[1] - 7), (m[0] + 6, m[1] - 8), (m[0] + 9, m[1] - 4), (m[0] + 9, m[1] + 5), (m[0] + 5, m[1] + 8), (m[0] - 7, m[1] + 7)], FER, hl=2, sh=2)
        for i in (-4, 0, 4): cv.px(m[0] + 5, m[1] + i, OUT, 4, 1)
        cv.ell(s, 9, 8, pal, hl=2, sh=2); cv.px(s[0] - 1, s[1] - 1, OUT, 2, 2)
    def leg(q, f, pal):
        j, p = ik(q, (f[0], f[1] - 5), 11, 11, -1)
        cv.limb(q, j, 6, 5, pal, sh=2); cv.limb(j, p, 5, 5.5, JUNTA)
        cv.poly([(p[0] - 7, p[1] - 2), (p[0] + 5, p[1] - 3), (p[0] + 10, p[1] + 2), (p[0] + 10, p[1] + 5), (p[0] - 7, p[1] + 5)], pal, sh=2)
    esc = ((32, 48, 46), (56, 80, 70), (84, 116, 94))
    arm((sho[0] + 10, sho[1] + 2), hb, esc); leg((hip[0] + 5, hip[1]), fb, esc)
    leg((hip[0] - 4, hip[1]), ff, VER)
    x, y = sho; a, b = hip
    cv.poly([(x - 17, y - 6), (x - 8, y - 14), (x + 8, y - 14), (x + 17, y - 5), (x + 15, y + 12), (a + 9, b + 2), (a - 9, b + 2), (x - 15, y + 12)], VER, hl=2, sh=3)
    cv.poly([(x + 1, y + 2), (x + 13, y + 2), (x + 11, y + 13), (x + 3, y + 13)], FER)
    for i in range(3): cv.px(x + 4, y + 5 + i * 3, (255, 160, 50), 6, 1)
    cv.line([(x - 12, y + 8), (x - 4, y + 12)], VER[0]); cv.line([(x - 9, y - 9), (x - 3, y - 4)], VER[0])
    for i in range(3): cv.px(x - 11 + i * 4, y - 3, OUT)
    cv.limb((x - 12, y - 12), (x - 14, y - 23), 2.4, 2.8, JUNTA); cv.limb((x - 5, y - 14), (x - 6, y - 22), 2, 2.4, JUNTA)
    cv.poly([(x + 3, y - 13), (x + 5, y - 19), (x + 12, y - 19), (x + 15, y - 13), (x + 14, y - 7), (x + 5, y - 7)], FER)
    cv.px(x + 8, y - 15, OUT, 7, 3); olho(cv, x + 9, y - 14, 5, VRM)
    arm((sho[0] - 9, sho[1]), hf, VER)
    return cv.img()
folha('bruto', 150, 108, 70, 100, dict(
    idle=[bruto(sho=(2, -48 + b), hf=(14, -18 + b), hb=(26, -22 + b)) for b in (0, 0, 1, 1)],
    walk=[bruto(hip=(0, -24 - u), sho=(3, -48 - u * 1.5), ff=(a[0] - 3, a[1]), fb=(b[0] + 3, b[1]), hf=(12 - c * 6, -19), hb=(24 + c * 6, -22)) for a, b, u, c in ciclo(8, 9, 4)],
    prepara=[bruto(hip=(-3, -23), sho=(-5, -48), hf=(-10, -80), hb=(6, -82), cot=-1, ff=(-10, 0), fb=(9, 0))],
    ataca=[bruto(hip=(4, -19), sho=(14, -39), hf=(33, -8), hb=(40, -10), ff=(-12, 0), fb=(13, 0), cot=-1)],
    **comuns(bruto, 150, 108, 70, 100, dict(hip=(-2, -23), sho=(-7, -45), hf=(8, -26), hb=(18, -28)), -2)))

# --- Vigia: drone voador
BRA = ((120, 128, 160), (196, 204, 222), (246, 250, 255))
CIA = (70, 236, 255)
def vigia(t=0, arma=0, brilho=0, inc=0):
    cv = Cv(64, 48, 32, 24)
    y = inc
    for lx in (-15, 15):
        cv.limb((0, y - 3), (lx, y - 9), 1.6, 1.4, JUNTA)
        cv.ell((lx, y - 9), 2.6, 3, BRA)
        w = (9, 5, 2, 6)[t % 4]
        cv.px(lx - w, y - 13, (226, 236, 246), w * 2 + 1, 1)
    cv.ell((0, y), 10, 8.5, BRA, hl=2, sh=2)
    cv.poly([(-9, y - 1), (9, y - 1), (7, y + 2), (-7, y + 2)], JUNTA, ol=None)
    cv.ell((5, y), 4, 4, JUNTA); cv.ell((6, y), 2.4, 2.4, (CIA, CIA, (255, 255, 255)) if not brilho else ((255, 255, 255),) * 3, ol=None)
    cv.limb((0, y + 9), (10 - arma, y + 11), 2, 1.6, JUNTA); cv.px(11 - arma, y + 10, CIA if brilho else OUT, 3, 2)
    cv.line([(-4, y + 9), (-7, y + 15)], OUT); cv.line([(-1, y + 10), (-2, y + 14)], OUT)
    return cv.img()
folha('vigia', 64, 48, 32, 24, dict(idle=[vigia(i) for i in range(4)], walk=[vigia(i) for i in range(4)],
    prepara=[vigia(0, 0, 1), vigia(1, 0, 0)], ataca=[vigia(2, 4, 1)],
    dor=[vigia(1).rotate(20)], voando=[vigia(1).rotate(50)], caido=[vigia(2).rotate(120)]))

# ------------------------------------------------------------------ CHEFE: COLOSSO
ROX = ((52, 44, 82), (92, 84, 132), (150, 146, 192))
ROE = ((36, 30, 60), (62, 54, 94), (92, 84, 132))
OSS = ((150, 120, 86), (220, 192, 138), (255, 238, 196))
VAZ = ((24, 20, 34), (44, 40, 58), (72, 68, 90))
def colosso(hip=(0, -58), sho=(4, -104), hf=(34, -52), hb=(48, -58), ff=(-20, 0), fb=(20, 0), cot=1, nucleo=1, boca=0, dano=0):
    cv = Cv(240, 176, 104, 168)
    def arm(s, h, pal, claro):
        e, m = ik(s, h, 32, 34, cot)
        cv.limb(s, e, 6, 6, VAZ); 
        cv.limb((s[0] - 3, s[1] + 4), (e[0] - 3, e[1]), 1.5, 1.5, ((120, 24, 40), (190, 40, 50), (240, 90, 80)))
        cv.plate(s, e, [(.25, -8), (.85, -7), (.9, 6), (.3, 8)], pal, hl=2, sh=2)
        cv.ell(e, 7, 7, VAZ); cv.ell(e, 3, 3, claro)
        cv.plate(e, m, [(.08, -8), (.75, -12), (.9, -9), (.9, 9), (.75, 11), (.08, 7)], pal, hl=2, sh=3)
        cv.plate(e, m, [(.3, -4), (.7, -5), (.7, 0), (.3, 0)], claro)
        L = math.hypot(m[0] - e[0], m[1] - e[1]) or 1; d = ((m[0] - e[0]) / L, (m[1] - e[1]) / L); n = (-d[1], d[0])
        P = lambda a, b: (m[0] + d[0] * a + n[0] * b, m[1] + d[1] * a + n[1] * b)
        cv.poly([P(-3, -9), P(7, -11), P(13, -8), P(14, 7), P(8, 11), P(-3, 8)], VAZ, hl=2, sh=2)
        for k in (-6, -1, 4): cv.poly([P(8, k - 2), P(16, k - 2), P(17, k + 2), P(8, k + 2)], pal)
    def leg(q, f, pal, claro):
        j, p = ik(q, (f[0], f[1] - 12), 25, 25, -1)
        cv.limb(q, j, 8, 6, VAZ); cv.plate(q, j, [(.0, -10), (.8, -9), (.9, 8), (.0, 10)], pal, hl=2, sh=2)
        cv.limb(j, p, 6, 6, VAZ); cv.plate(j, p, [(.05, -9), (.6, -13), (1, -11), (1, 11), (.05, 8)], pal, hl=2, sh=3)
        cv.ell(j, 7, 7, claro, hl=2, sh=2); cv.px(j[0] - 1, j[1] - 1, OUT, 3, 3)
        cv.poly([(p[0] - 15, p[1] + 3), (p[0] - 9, p[1] - 4), (p[0] + 9, p[1] - 4), (p[0] + 20, p[1] + 5), (p[0] + 20, p[1] + 12), (p[0] - 15, p[1] + 12)], pal, hl=2, sh=2)
        for k in (4, 10, 16): cv.line([(p[0] + k, p[1] + 5), (p[0] + k, p[1] + 11)], OUT)
    arm((sho[0] + 26, sho[1] + 6), hb, ROE, ROX); leg((hip[0] + 11, hip[1]), fb, ROE, ROX)
    a, b = hip; x, y = sho
    cv.limb((x, y + 20), hip, 11, 9, VAZ, sh=3)
    for i in range(4): cv.px(a - 8 + (x - a) * i / 5, b - 8 - i * 5, ROX[0], 17, 2)
    cv.poly([(a - 17, b - 5), (a + 17, b - 5), (a + 13, b + 8), (a, b + 13), (a - 13, b + 8)], ROX, hl=2, sh=2)
    leg((hip[0] - 10, hip[1]), ff, ROX, OSS)
    # escapamentos
    for k in (-28, -19): cv.limb((x + k, y - 4), (x + k - 5, y - 30), 3.5, 4.5, VAZ); cv.px(x + k - 8, y - 33, (255, 130, 40), 6, 2)
    cv.poly([(x - 32, y - 6), (x - 20, y - 16), (x + 22, y - 16), (x + 34, y - 4), (x + 30, y + 16), (x + 16, y + 30), (x - 12, y + 30), (x - 28, y + 16)], ROX, hl=3, sh=4)
    cv.poly([(x - 26, y - 4), (x - 16, y - 11), (x - 2, y - 11), (x - 6, y + 4), (x - 22, y + 8)], ROX, ol=ROX[0])
    cv.poly([(x + 10, y - 11), (x + 21, y - 11), (x + 29, y - 2), (x + 26, y + 9), (x + 16, y + 3)], OSS)
    cv.line([(x - 20, y + 14), (x - 8, y + 22), (x - 8, y + 28)], ROX[0])
    for px_, py_ in ((-24, 0), (-20, 12), (-10, -8), (22, 14)): cv.px(x + px_, y + py_, OUT, 2, 2)
    cv.poly([(x - 14, y + 16), (x - 9, y + 10), (x - 5, y + 18), (x - 12, y + 22)], ((120, 70, 40), (150, 92, 50), (190, 120, 66)), ol=None)
    # reator no peito
    nc = {0: ((60, 20, 40), (96, 30, 54), (130, 50, 70)), 1: ((200, 24, 70), MAG, (255, 160, 190)), 2: ((255, 120, 160), (255, 220, 230), (255, 255, 255))}[nucleo]
    cv.ell((x + 7, y + 13), 10, 10, VAZ, hl=2, sh=2); cv.ell((x + 7, y + 13), 6.5, 6.5, nc, ol=None, hl=2, sh=2)
    # cabeca: cranio de osso com mandibula
    hx, hy = x + 10, y - 24
    cv.limb((hx - 2, hy + 6), (x + 4, y - 12), 6, 7, VAZ)
    cv.poly([(hx - 9, hy + 7), (hx + 12, hy + 6 + boca), (hx + 10, hy + 12 + boca), (hx - 4, hy + 13 + boca)], VAZ)
    cv.poly([(hx - 13, hy - 4), (hx - 8, hy - 13), (hx + 4, hy - 15), (hx + 13, hy - 9), (hx + 15, hy), (hx + 12, hy + 6), (hx - 6, hy + 7), (hx - 12, hy + 3)], OSS, hl=2, sh=2)
    cv.poly([(hx - 10, hy - 10), (hx - 20, hy - 19), (hx - 4, hy - 14)], VAZ); cv.poly([(hx + 4, hy - 15), (hx + 5, hy - 25), (hx + 11, hy - 10)], VAZ)
    cv.poly([(hx + 1, hy - 5), (hx + 14, hy - 4), (hx + 13, hy + 1), (hx + 3, hy + 1)], VAZ, ol=None)
    olho(cv, hx + 6, hy - 3, 5, MAG, 3)
    for i in range(5): cv.px(hx - 1 + i * 3, hy + 4, OUT, 1, 3)
    if dano:
        cv.line([(hx - 6, hy - 12), (hx - 2, hy - 6), (hx - 5, hy - 1)], OUT); cv.line([(x - 26, y + 4), (x - 16, y + 2), (x - 12, y + 9)], OUT)
    arm((sho[0] - 26, sho[1] + 4), hf, ROX, OSS)
    cv.ell((sho[0] - 26, sho[1] + 2), 15, 13, ROX, hl=3, sh=3)
    cv.poly([(sho[0] - 38, sho[1] - 6), (sho[0] - 44, sho[1] - 24), (sho[0] - 27, sho[1] - 11)], OSS, hl=2)
    cv.px(sho[0] - 28, sho[1] + 1, OUT, 3, 3)
    return cv.img()
desl = dict(hip=(0, -40), sho=(16, -78), hf=(20, -12), hb=(52, -14), ff=(-26, 0), fb=(24, 0), nucleo=0, dano=1, boca=4)
folha('colosso', 240, 176, 104, 168, dict(
    idle=[colosso(sho=(4, -104 + b), hf=(6, -46 + b), hb=(50, -54 + b)) for b in (0, 1, 2, 1)],
    walk=[colosso(hip=(0, -58 - u * 2), sho=(6, -104 - u * 3), ff=(a[0] - 8, a[1]), fb=(b[0] + 8, b[1]), hf=(4 - c * 10, -48), hb=(48 + c * 10, -54)) for a, b, u, c in ciclo(8, 20, 9)],
    prepara=[colosso(hip=(-4, -56), sho=(-8, -102), hf=(-62, -112), hb=(38, -70), ff=(-28, 0), fb=(20, 0), boca=3)],
    ataca=[colosso(hip=(16, -50), sho=(38, -84), hf=(90, -40), hb=(30, -44), ff=(-30, 0), fb=(32, 0), cot=-1, boca=5)],
    ergue=[colosso(hip=(-4, -62), sho=(-4, -108), hf=(-40, -140), hb=(48, -140), cot=-1, ff=(-20, 0), fb=(26, -26), boca=4)],
    pisa=[colosso(hip=(4, -48), sho=(10, -90), hf=(-8, -30), hb=(60, -34), ff=(-26, 0), fb=(28, 0), boca=5)],
    carrega=[colosso(hip=(-2, -56), sho=(-2, -102), hf=(-46, -58), hb=(52, -70), nucleo=n, ff=(-26, 0), fb=(24, 0)) for n in (1, 2)],
    raio=[colosso(hip=(-4, -56), sho=(-6, -100), hf=(-52, -62), hb=(46, -76), nucleo=2, ff=(-28, 0), fb=(24, 0), boca=5)],
    dor=[colosso(hip=(-4, -56), sho=(-6, -100), hf=(-10, -46), hb=(42, -50), ff=(-24, 0), fb=(20, 0), nucleo=0, boca=3, dano=1)],
    destruido=[colosso(**desl)]))

# ------------------------------------------------------------------ GABRIEL
gbase = Image.open(PH_DIR.parent / 'Motoqueiro' / 'motoqueiro_iso8_all.png').convert('RGBA')
def gcel(r, c): return gbase.crop((c * 64, r * 64, c * 64 + 64, r * 64 + 64))
GSK = ((206, 128, 90), (252, 182, 134), (255, 214, 174))
JAQ = ((28, 26, 28), (60, 58, 60), (108, 106, 108))
JAT = ((20, 18, 20), (42, 40, 42), (70, 68, 70))
JNS = ((32, 42, 72), (52, 70, 110), (82, 106, 154))
JNT = ((24, 30, 54), (38, 52, 84), (56, 74, 112))
BOT = ((20, 16, 18), (46, 42, 44), (84, 80, 82))
LJ = (254, 131, 16)
PRT = ((96, 98, 112), (160, 164, 178), (226, 230, 238))
_g = np.array(gcel(2, 0)); _g[19:] = 0
GHEAD = Image.fromarray(_g).copy()

def capacete(cv, c, ang=0, r=6.5):
    """capacete integral preto, viseira azul e faixa laranja"""
    cv.ell(c, r, r * .95, ((14, 13, 16), (36, 34, 40), (84, 82, 92)), hl=1, sh=1)
    co, si = math.cos(ang), math.sin(ang); k = r / 6.5
    t = lambda x, y: (c[0] + (x * co - y * si) * k, c[1] + (x * si + y * co) * k)
    cv.poly([t(0, -2), t(6, -2), t(6, 2), t(1, 2)], ((44, 70, 120), (80, 124, 190), (170, 206, 240)), ol=None)
    cv.line([t(-4, -3), t(-1, -4.5), t(3, -4.5)], LJ)

def gbraco(cv, om, mao, sinal, tras=False):
    cot, m = ik(om, mao, 10.5, 11, sinal)
    p = JAT if tras else JAQ
    cv.stamp(cv.m_limb(om, cot, 4, 3.3) | cv.m_limb(cot, m, 3.3, 2.8), p)
    cv.px(cot[0] - 1, cot[1], p[0], 3, 1)
    cv.ell(m, 3, 2.8, (GSK[0], (226, 150, 108), GSK[1]) if tras else GSK)
    return m

def gperna(cv, q, pe, ang, tras=False):
    j, p = ik(q, (pe[0], pe[1] - 3), 10, 10.5, -1)
    cv.stamp(cv.m_limb(q, j, 4.6, 4) | cv.m_limb(j, p, 4, 3.2), JNT if tras else JNS)
    c, s = math.cos(ang), math.sin(ang); t = lambda x, y: (p[0] + x * c - y * s, p[1] + x * s + y * c)
    cv.poly([t(-3, -4), t(2, -4), t(3, 0), t(6, 1), t(6, 3), t(-3, 3)], BOT)
    cv.px(*t(4, 1), BOT[2])

def chamas(cv, c, ang, r, k=0):
    """o capacete pega fogo: linguas para tras do giro (ang em radianos)"""
    for cor, f in (((200, 48, 24), 1), ((255, 130, 30), .72), ((255, 226, 110), .42)):
        for i, (d, l) in enumerate(((-1.0, 2.1), (-.5, 2.5), (0, 2.2), (.5, 2.6), (1.0, 2.0))):
            a = ang + d + (.12 if (i + k) % 2 else -.12); q = r * (1 + (l - 1 + (.35 if (i + k) % 2 else 0)) * f); w = .34 * f + .1
            cv.poly([(c[0] + r * .7 * math.cos(a - w * 2), c[1] + r * .7 * math.sin(a - w * 2)), (c[0] + q * math.cos(a), c[1] + q * math.sin(a) - 2 * f), (c[0] + r * .7 * math.cos(a + w * 2), c[1] + r * .7 * math.sin(a + w * 2))], (cor, cor, cor), ol=None)

def gab(hip=(0, -22), sho=(0, -38), hf=(0, -24), hb=(12, -32), ff=(-6, 0), fb=(7, 0), af=0, ab=0, head=(0, 0),
        cot=1, cotb=1, cap='braco', extra=None, cv=None, fl=(0, 10), fogo=None):
    """cap: braco (debaixo do braco), mao, tras (na outra mao), cabeca ou None"""
    novo = cv is None
    if novo: cv = Cv(W, H, OX, OY)
    mb = gbraco(cv, (sho[0] + 3, sho[1] + 1), hb, cotb, True)
    if cap == 'tras': capacete(cv, (mb[0] + 4, mb[1]), 0)
    gperna(cv, (hip[0] + 1, hip[1]), fb, ab, True); gperna(cv, (hip[0] - 1, hip[1]), ff, af)
    m = cv.stamp(cv.m_limb((sho[0], sho[1] + 2), (hip[0], hip[1] - 2), 7.6, 6.6), JAQ, sh=2)
    dx, dy = hip[0] - sho[0], hip[1] - sho[1]
    cv.line([(sho[0] + 5, sho[1] - 1), (sho[0] + 5 + dx, sho[1] + dy)], (200, 198, 200))
    cv.line([(hip[0] - 6, hip[1] + 1), (hip[0] + 5, hip[1] + 1)], OUT)
    if cap == 'cabeca':
        cv.limb((sho[0], sho[1] - 2), (sho[0] + head[0], sho[1] - 8 + head[1]), 3, 3, GSK)
        capacete(cv, (sho[0] + 1 + head[0], sho[1] - 12 + head[1]), 0, 9)
    else:
        cv.paste(GHEAD, sho[0] - 32 + head[0], sho[1] + 40 - 62 + head[1])
    if cap == 'mao' and fogo is not None: chamas(cv, (hf[0] - 4, hf[1]), math.radians(fogo), 6.5)
    if cap == 'braco': capacete(cv, (sho[0] + 3 + dx * .6, sho[1] + 12))
    mf = gbraco(cv, (sho[0] - 3, sho[1] + 2), hf, cot)
    if cap == 'mao':
        a = math.atan2(mf[1] - sho[1], mf[0] - sho[0]); capacete(cv, (mf[0] + 5 * math.cos(a), mf[1] + 5 * math.sin(a)), a)
        cv.ell(mf, 2.6, 2.4, GSK)
    if cap == 'alca':      # capacete girando preso pela alca: fl = (angulo em graus, distancia)
        a = math.radians(fl[0]); c = (mf[0] + fl[1] * math.cos(a), mf[1] + fl[1] * math.sin(a))
        cv.line([mf, c], (210, 206, 214)); cv.line([(mf[0], mf[1] + 1), (c[0], c[1] + 1)], OUT)
        if fogo is not None: chamas(cv, c, a + math.radians(fogo), 7.2, int(fl[0]) // 10)
        capacete(cv, c, a, 7.2)
    if extra: extra(cv)
    return cv.img() if novo else None

def gorig(r, sem=False):
    o = []
    for c in range(8):
        a = np.array(gcel(r, c)).astype(int)
        if sem:   # versao sem capacete: a area da viseira e da faixa vira jaqueta
            y = np.arange(64)[:, None]
            m = (y > 21) & (y < 41) & (a[..., 3] > 0) & ((a[..., 2] > a[..., 0] + 14) | ((a[..., 0] > 190) & (a[..., 2] < 70)))
            v = np.where((np.add.outer(np.arange(64), np.arange(64)) % 5) == 0, 70, 46); a[m, :3] = np.stack([v, v - 2, v], -1)[m]
        im = Image.new('RGBA', (W, H)); im.alpha_composite(Image.fromarray(a.astype(np.uint8)), (OX - 32, OY - 62)); o.append(im)
    return o

def elipse_rastro(c, rx, ry, cor=(255, 190, 110)):
    def f(cv):
        d = ((cv.xx - OX - c[0]) / rx) ** 2 + ((cv.yy - OY - c[1]) / ry) ** 2
        cv.paint((d < 1) & (((cv.xx - OX - c[0]) / (rx - 2)) ** 2 + ((cv.yy - OY - c[1]) / max(1, ry - 2)) ** 2 >= 1) & (cv.a[..., 3] == 0), cor)
    return f

def ganims(tem):
    """Estilo do Gabriel: capacete girando pela alca, agarroes e quedas (o PH e quem soca e chuta)."""
    C, A, K = ('braco', 'alca', 'cabeca') if tem else (None, None, None)
    G = lambda **k: gab(**{'cap': C, **k}); F = lambda ang, dist=11, **k: gab(**{'cap': A, 'fl': (ang, dist), **k})
    arco = (255, 190, 110)
    vira = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT).transform((W, H), Image.AFFINE, (1, 0, W - 1 - 2 * OX, 0, 1, 0))
    d = G(hip=(-1, -21), sho=(-6, -36), hf=(-4, -24), hb=(8, -30), ff=(-5, 0), fb=(8, 0), head=(-2, 1))
    moinho = [F(g, 6 + 11 * abs(math.cos(math.radians(g))), hip=(0, -22), sho=(0, -38), hf=(3, -60), hb=(11, -30), ff=(-9, 0), fb=(9, 0), cot=-1, fogo=-60,
                extra=elipse_rastro((3, -59), 27, 8, (255, 130, 30))) for g in (0, 20, 160, 200)]
    lar = gab(hip=(2, -21), sho=(4, -37), hf=(27, -40), hb=(-9, -30), ff=(-11, 0), fb=(11, 0), cap=None, extra=rastro((0, -38), 34, -40, 45, arco))
    ergue = gab(hip=(0, -21), sho=(0, -37), hf=(8, -60), hb=(12, -59), ff=(-9, 0), fb=(9, 0), cot=-1, cotb=1, cap=None)
    reto = lambda hf, hb, cap: gab(hip=(0, -23), sho=(0, -40), hf=hf, hb=hb, ff=(-3, 0), fb=(3, -1), cot=-1, cap=cap)
    voo = rot(reto((-7, -20), (7, -20), K), -82, W, H, OX, OY, 14)
    return dict(
        idle=gorig(2, not tem), walk=gorig(10, not tem), run=gorig(18, not tem),
        soco1=[G(hip=(-2, -21), sho=(-4, -37), hf=(8, -33), hb=(-3, -35), ff=(-9, 0), fb=(7, 0)),
               G(hip=(4, -20), sho=(9, -36), hf=(14, -29), hb=(33, -39), ff=(-12, 0), fb=(13, 0), head=(1, 1), cotb=-1),
               G(hip=(2, -21), sho=(4, -37), hf=(12, -31), hb=(19, -37), ff=(-10, 0), fb=(11, 0))],
        soco2=[gab(hip=(-1, -20), sho=(-3, -36), hf=(-13, -32), hb=(10, -34), ff=(-9, 0), fb=(8, 0), cap='tras' if tem else None),
               gab(hip=(6, -19), sho=(12, -35), hf=(34, -40), hb=(-2, -24), ff=(-13, 0), fb=(14, 0), head=(1, 1), cot=-1, cap='tras' if tem else None),
               gab(hip=(3, -20), sho=(6, -36), hf=(20, -34), hb=(2, -26), ff=(-10, 0), fb=(11, 0), cap='tras' if tem else None)],
        moinho=[F(170, hip=(0, -21), hf=(-10, -52), hb=(11, -30), ff=(-9, 0), fb=(9, 0), cot=-1, fogo=-60), *moinho, moinho[0], moinho[1]],
        marreta=[F(215, 12, hip=(0, -23), sho=(-2, -40), hf=(-8, -61), hb=(2, -60), ff=(-7, 0), fb=(7, 0), cot=-1, cotb=-1, fogo=70),
                 F(52, 13, hip=(3, -17), sho=(10, -30), hf=(25, -17), hb=(22, -19), ff=(-10, 0), fb=(10, 0), cot=-1, fogo=-110, extra=rastro((6, -32), 42, -85, 40, (255, 130, 30), 7)),
                 F(48, 13, hip=(3, -16), sho=(10, -29), hf=(24, -15), hb=(21, -17), ff=(-10, 0), fb=(10, 0), cot=-1, fogo=-130)],
        lariat=[G(hip=(-2, -21), sho=(-5, -37), hf=(-20, -36), hb=(8, -30), ff=(-9, 0), fb=(7, 0), cap=None), lar, vira(lar), G(hip=(1, -21), sho=(3, -37), hf=(14, -28), cap=None)],
        lariat_c=[lar],
        carrinho=[gab(hip=(-6, -9), sho=(-16, -21), hf=(-25, -5), hb=(-4, -20), ff=(18, -2), fb=(12, 0), af=-.3, cap=None, extra=rastro((-4, -6), 34, -20, 30, arco))],
        agarra=[gab(hip=(-1, -20), sho=(-1, -36), hf=(4, -30), hb=(8, -34), ff=(-9, 0), fb=(8, 0), cap=None),
                gab(hip=(4, -19), sho=(10, -34), hf=(27, -30), hb=(28, -38), ff=(-11, 0), fb=(12, 0), cot=-1, cap=None), gab(hip=(2, -20), sho=(5, -35), hf=(18, -30), hb=(20, -35), ff=(-9, 0), fb=(10, 0), cap=None)],
        segura=[gab(hip=(-1, -20), sho=(0, -36), hf=(16, -34), hb=(18, -39), ff=(-11, 0), fb=(9, 0), cap=None)],
        testada=[gab(hip=(-3, -20), sho=(-6, -36), hf=(14, -34), hb=(16, -39), ff=(-11, 0), fb=(8, 0), head=(-4, 0), cap=K), gab(hip=(2, -20), sho=(5, -35), hf=(17, -32), hb=(19, -37), ff=(-11, 0), fb=(9, 0), head=(7, 3), cap=K)],
        ergue=[ergue], ponte=[rot(ergue, 74, W, H, OX, OY, -2)],
        joga=[gab(hip=(3, -20), sho=(8, -35), hf=(26, -42), hb=(28, -37), ff=(-11, 0), fb=(11, 0), cot=-1, cap=None)],
        foguete=[gab(hip=(-2, -17), sho=(1, -32), hf=(9, -44), hb=(12, -42), ff=(-10, 0), fb=(8, 0), cap=K), voo, gab(hip=(-2, -14), sho=(6, -27), hf=(15, -6), hb=(17, -8), ff=(-12, 0), fb=(5, 0), cap=K)],
        boliche=[gab(hip=(-1, -19), sho=(0, -34), hf=(-19, -25), hb=(12, -28), ff=(-9, 0), fb=(9, 0), cap='mao' if tem else None, fogo=180),
                 gab(hip=(3, -14), sho=(11, -26), hf=(26, -7), hb=(-3, -24), ff=(-14, 0), fb=(11, 0), cot=-1, cap=None), gab(hip=(3, -15), sho=(9, -28), hf=(24, -22), hb=(-3, -24), ff=(-13, 0), fb=(11, 0), cot=-1, cap=None)],
        pulo=[G(hip=(0, -24), sho=(1, -40), hb=(10, -46), ff=(-6, -5), fb=(7, -10), af=.6), G(hip=(0, -24), sho=(1, -40), hb=(14, -42), ff=(-6, -7), fb=(7, -4), af=.4)],
        helice=[F(g, 6 + 11 * abs(math.cos(math.radians(g))), hip=(0, -25), sho=(0, -40), hf=(3, -62), hb=(10, -32), ff=(-5, -8), fb=(7, -12), cot=-1, fogo=-60, extra=elipse_rastro((3, -61), 27, 8, (255, 130, 30))) for g in (0, 20, 160, 200)],
        peixinho=[rot(reto((-9, -58), (9, -58), C), -84, W, H, OX, OY, 6)],
        assobia=[G(hb=(8, -44), cotb=1), G(hb=(9, -46), sho=(0, -39), hip=(0, -22))],
        dor=[d], voando=[rot(d, 55, W, H, OX, OY, 8)], caido=[rot(d, 88, W, H, OX, OY, -4)],
        levanta=[G(hip=(-2, -13), sho=(4, -28), hf=(9, -8), hb=(13, -10), ff=(-8, 0), fb=(6, 0), head=(1, 1), cap=None)],
        vitoria=[F(-90, 11, hf=(-2, -58), hb=(8, -26), cot=-1), F(-70, 11, hf=(-2, -59), hb=(8, -27), sho=(0, -39), cot=-1)])

_t = ganims(True); _s = ganims(False)
folha('gabriel', W, H, OX, OY, {**_t, **{k + '_s': v for k, v in _s.items()}})
estica('gabriel', 1.1)      # o Gabriel e alto; so o PH e baixinho

# --- a moto: naked preta e laranja
MW, MH, MX, MY = 120, 100, 56, 92
def moto(fase=0, piloto=True, fogo=False, sho=(2, -43)):
    cv = Cv(MW, MH, MX, MY); LAR_ = ((150, 66, 8), LJ, (255, 190, 96))
    def roda(x):
        cv.ell((x, -9), 8.6, 8.6, ((14, 12, 16), (34, 32, 38), (62, 60, 68))); cv.ell((x, -9), 5.4, 5.4, ((40, 38, 48), (58, 56, 68), (90, 88, 104)))
        for k in range(2):
            a = fase * .78 + k * math.pi / 2; cv.line([(x - 4.4 * math.cos(a), -9 - 4.4 * math.sin(a)), (x + 4.4 * math.cos(a), -9 + 4.4 * math.sin(a))], LJ)
        cv.px(x, -9, PRT[2])
    if piloto: gperna(cv, (-6, -27), (5, -8), 0, True)
    cv.limb((-20, -9), (-4, -14), 1.3, 1.6, PRT); roda(-20); roda(21)
    cv.limb((21, -9), (13, -30), 1.2, 1.4, PRT)
    cv.poly([(13, -18), (21, -21), (28, -17), (25, -16), (20, -18), (14, -15)], LAR_)
    cv.limb((-7, -12), (-23, -16), 1.8, 2.4, PRT); cv.px(-27, -17, OUT, 2, 3)
    cv.poly([(-9, -21), (9, -22), (10, -12), (6, -6), (-6, -6), (-10, -12)], ((40, 40, 50), (74, 74, 88), (124, 126, 142)))
    for k in range(3): cv.line([(0, -19 + k * 3), (7, -20 + k * 3)], (30, 28, 38))
    cv.ell((-3, -10), 3, 3, PRT)
    cv.poly([(-24, -30), (-9, -27), (0, -26), (0, -22), (-10, -22), (-21, -27)], ((16, 14, 18), (38, 36, 42), (70, 68, 76)))
    cv.poly([(-25, -30), (-17, -27), (-14, -23), (-22, -25)], LAR_); cv.px(-26, -30, (255, 40, 40), 2, 2)
    cv.poly([(-2, -27), (2, -32), (10, -32), (14, -27), (11, -22), (0, -22)], LAR_); cv.line([(1, -25), (11, -26)], OUT)
    cv.limb((13, -30), (11, -35), 1, 1, JUNTA); cv.limb((11, -35), (8, -35), .9, .9, JUNTA)
    cv.ell((17, -29), 3.2, 3.2, JUNTA); cv.ell((18, -29), 2, 2.3, ((240, 220, 150), (255, 246, 200), (255, 255, 255)), ol=None)
    if piloto:      # mesmo tamanho de corpo do Gabriel a pe
        s, h = sho, (-7, -28)
        gbraco(cv, (s[0] + 3, s[1] + 2), (12, -35), 1, True)
        cv.stamp(cv.m_limb((s[0], s[1] + 2), (h[0], h[1] - 2), 7.4, 6.4), JAQ, sh=2)
        cv.line([(s[0] + 5, s[1]), (h[0] + 6, h[1] - 1)], (200, 198, 200))
        cv.limb((s[0] + 1, s[1] - 3), (s[0] + 3, s[1] - 6), 3, 3, GSK); capacete(cv, (s[0] + 4, s[1] - 10), .1, 8.4)
        gperna(cv, h, (0, -7), 0); gbraco(cv, (s[0] - 2, s[1] + 3), (13, -34), 1)
    if fogo:
        for k in range(6): cv.ell((-31 - k * 3, -4 - (k * 5 + fase * 3) % 10), 3.4 - k * .4, 3 - k * .3, ((224, 86, 44), (255, 176, 60), (255, 242, 176)), ol=None)
    return cv.img()
def empina(f, g): return moto(f).rotate(g, Image.NEAREST, center=(MX - 20, MY - 9))
folha('moto', MW, MH, MX, MY, dict(anda=[moto(f) for f in (0, 1)], turbo=[moto(f, fogo=True) for f in (0, 1)], vazia=[moto(f, False) for f in (0, 1)],
    empina=[empina(0, 14), empina(1, 30), empina(0, 34), empina(1, 14)], queima=[moto(0, sho=(3, -42)), moto(1, sho=(3, -42))]))

# ------------------------------------------------------------------ NOVOS ANDROIDES (desenho nosso)
CAR = ((112, 20, 36), (182, 36, 48), (240, 92, 78)); CAE = ((70, 16, 32), (118, 28, 42), (158, 52, 58))
VRD = (150, 255, 90)
# --- Raptor: ataca de cima; sem bracos, pernas de ave, cauda e bico
def raptor(corpo=(0, -34), cab=(17, -44), ff=(5, 0), fb=(-5, 0), cauda=(-25, -40), boca=0):
    cv = Cv(112, 84, 52, 76); x, y = corpo
    def leg(q, f, pal, junta):
        j, p = ik(q, (f[0] - 5, f[1] - 11), 13, 13, -1)
        cv.limb(q, j, 5.4, 3, pal, sh=2); cv.limb(j, p, 2.6, 1.8, junta); cv.plate(j, p, [(.1, -3), (.75, -2), (.75, 2), (.1, 3)], pal)
        cv.limb(p, (f[0], f[1] - 2), 1.7, 1.5, junta)
        cv.poly([(f[0] - 2, f[1] - 3), (f[0] + 4, f[1] - 3), (f[0] + 9, f[1]), (f[0] - 3, f[1])], pal); cv.px(f[0] + 8, f[1] - 1, (240, 240, 230), 2, 1)
    leg((x + 2, y + 4), fb, CAE, JUNTA)
    pts = [(x - 8 + (cauda[0] - x + 8) * t, y + (cauda[1] - y) * t + 5 * math.sin(t * 3)) for t in (0, .35, .7, 1)]
    for i in range(3): cv.limb(pts[i], pts[i + 1], 3.6 - i, 2.8 - i * .8, JUNTA if i % 2 else CAR)
    cv.poly([(pts[3][0] + 2, pts[3][1] - 2), (pts[3][0] - 8, pts[3][1] - 5), (pts[3][0] + 1, pts[3][1] + 2)], FIO)
    cv.limb((x + 7, y - 4), (cab[0] - 4, cab[1] + 2), 3.4, 2.6, JUNTA)
    cv.poly([(x - 12, y - 2), (x - 6, y - 9), (x + 6, y - 9), (x + 12, y - 3), (x + 9, y + 6), (x - 6, y + 7)], CAR, hl=2, sh=2)
    for k in range(3): cv.poly([(x - 8 + k * 6, y - 7), (x - 13 + k * 6, y - 17 + k), (x - 3 + k * 6, y - 8)], ACO)
    cv.line([(x - 6, y + 1), (x + 6, y + 2)], CAR[0]); cv.px(x - 1, y - 3, VRD, 4, 2)
    leg((x - 1, y + 4), ff, CAR, JUNTA)
    a, b = cab
    cv.poly([(a - 3, b + 2 + boca), (a + 11, b + 3 + boca), (a + 3, b + 6 + boca), (a - 4, b + 5)], JUNTA)
    cv.poly([(a - 7, b - 3), (a - 1, b - 7), (a + 6, b - 4), (a + 16, b + 2), (a + 5, b + 3), (a - 5, b + 3)], CAR, hl=1, sh=1)
    cv.poly([(a - 5, b - 4), (a - 15, b - 11), (a, b - 7)], ACO); cv.px(a, b - 3, OUT, 6, 3); olho(cv, a + 2, b - 2, 3, VRD)
    return cv.img()
rd = dict(corpo=(-3, -34), cab=(9, -50), ff=(6, 0), fb=(-4, 0), cauda=(-26, -28), boca=3)
folha('raptor', 112, 84, 52, 76, dict(
    idle=[raptor(corpo=(0, -34 + b), cab=(17, -44 + b), cauda=(-25, -40 + 2 * b)) for b in (0, 1, 1, 0)],
    walk=[raptor(corpo=(1, -34 - u), cab=(19, -43 - u + abs(c)), ff=a, fb=b, cauda=(-25, -40 + 3 * c)) for a, b, u, c in ciclo(8, 12, 8)],
    prepara=[raptor(corpo=(-4, -23), cab=(14, -28), ff=(4, 0), fb=(-6, 0), cauda=(-28, -38), boca=2)],
    ataca=[raptor(corpo=(0, -40), cab=(16, -48), ff=(20, -14), fb=(15, -20), cauda=(-24, -52), boca=5)],
    **comuns(raptor, 112, 84, 52, 76, rd)))

# --- Artilheiro: corcunda amarelo com canhao no lugar do braco
AMR = ((146, 96, 22), (222, 166, 44), (255, 222, 112)); AME = ((98, 64, 24), (150, 108, 34), (190, 146, 60))
def artilheiro(hip=(-2, -21), sho=(0, -42), can=(25, -30), ff=(8, 0), fb=(-9, 0), brilho=0, rec=0):
    cv = Cv(136, 92, 60, 84); x, y = sho
    def leg(q, f, pal):
        j, p = ik(q, (f[0], f[1] - 5), 10, 10, -1); cv.limb(q, j, 5, 4.4, JUNTA); cv.plate(j, p, [(-.2, -6), (.9, -6), (.9, 6), (-.2, 6)], pal, sh=2)
        cv.poly([(p[0] - 8, p[1]), (p[0] - 4, p[1] - 3), (p[0] + 5, p[1] - 3), (p[0] + 10, p[1] + 2), (p[0] + 10, p[1] + 5), (p[0] - 8, p[1] + 5)], pal)
    leg((hip[0] + 4, hip[1]), fb, AME)
    cv.ell((x - 15, y + 1), 9, 11, ((40, 42, 56), (72, 76, 96), (118, 124, 148)), hl=2, sh=2)      # tambor de municao
    for k in (-6, 0, 6): cv.line([(x - 22, y + 1 + k), (x - 9, y + 1 + k)], OUT)
    leg((hip[0] - 4, hip[1]), ff, AMR)
    cv.poly([(x - 14, y - 4), (x - 5, y - 13), (x + 9, y - 11), (x + 17, y - 1), (x + 13, y + 13), (hip[0] + 8, hip[1] + 2), (hip[0] - 9, hip[1] + 2), (x - 13, y + 10)], AMR, hl=2, sh=3)
    m = cv.m_poly([(x - 11, y + 8), (x + 12, y + 8), (x + 10, y + 14), (x - 10, y + 14)]); cv.paint(m & ((cv.xx + cv.yy) % 8 < 4), OUT)      # faixa de perigo
    cv.poly([(x + 4, y - 9), (x + 8, y - 15), (x + 16, y - 13), (x + 19, y - 6), (x + 14, y - 3), (x + 6, y - 4)], ((40, 42, 56), (72, 76, 96), (118, 124, 148)))
    cv.px(x + 10, y - 11, OUT, 8, 4); olho(cv, x + 12, y - 10, 5, (70, 236, 255), 2)
    s = (x + 2, y + 3); c = (can[0] - rec, can[1])                                                   # canhao
    cv.limb(s, ((s[0] + c[0]) / 2, (s[1] + c[1]) / 2 + 2), 5, 5, JUNTA)
    cv.plate(s, c, [(.25, -8), (.8, -8), (.8, 8), (.25, 8)], ((40, 42, 56), (72, 76, 96), (118, 124, 148)), hl=2, sh=2)
    cv.plate(s, c, [(.8, -6), (1.15, -6), (1.15, 6), (.8, 6)], AMR); cv.plate(s, c, [(1.15, -7), (1.3, -7), (1.3, 7), (1.15, 7)], JUNTA)
    dx, dy = c[0] - s[0], c[1] - s[1]; boca = (s[0] + dx * 1.3, s[1] + dy * 1.3)
    cv.ell(boca, 1.8, 4, ((255, 255, 255),) * 3 if brilho else ((190, 60, 20), (255, 140, 40), (255, 220, 120)), ol=None)
    if brilho > 1: cv.poly([(boca[0] + 2, boca[1] - 6), (boca[0] + 9, boca[1] - 2), (boca[0] + 17, boca[1]), (boca[0] + 9, boca[1] + 3), (boca[0] + 2, boca[1] + 6)], ((255, 150, 40), (255, 226, 120), (255, 255, 255)), ol=None)
    cv.ell((x, y + 1), 7.5, 7, AMR, hl=2, sh=2); cv.px(x - 1, y, OUT, 2, 2)
    return cv.img()
folha('artilheiro', 136, 92, 60, 84, dict(
    idle=[artilheiro(sho=(0, -42 + b), can=(25, -30 + b)) for b in (0, 0, 1, 1)],
    walk=[artilheiro(hip=(-2, -21 - u), sho=(1, -42 - u), can=(25, -30 - u + c), ff=(a[0] - 2, a[1]), fb=(b[0] + 2, b[1])) for a, b, u, c in ciclo(8, 8, 4)],
    prepara=[artilheiro(hip=(-3, -18), sho=(-2, -38), can=(26, -33), ff=(-12, 0), fb=(11, 0), brilho=b) for b in (0, 1)],
    ataca=[artilheiro(hip=(-5, -18), sho=(-6, -38), can=(24, -34), ff=(-12, 0), fb=(11, 0), brilho=2, rec=5)],
    **comuns(artilheiro, 136, 92, 60, 84, dict(hip=(-3, -20), sho=(-7, -40), can=(18, -22)), -2)))

# --- Escorpiao: rasteiro, seis patas, ferrao luminoso
TEA = ((14, 74, 84), (28, 136, 140), (106, 214, 200)); TEE = ((10, 48, 60), (18, 86, 94), (50, 130, 134))
def escorpiao(c=(0, -12), fase=0, ferrao=(4, -40), cauda=(-20, -30), garra=0):
    cv = Cv(112, 64, 52, 56); x, y = c
    def pata(px_, k, pal):
        f = (px_ * 2 + 4 * math.cos(fase + k), -max(0, 3 * math.sin(fase + k))); j = (px_ * 1.55, y + 1)
        cv.limb((px_ * .8, y + 4), j, 2, 1.6, pal); cv.limb(j, f, 1.6, .8, JUNTA)
    for k, p_ in enumerate((-13, -1, 11)): pata(p_ + 3, k * 2.1 + 3, TEE)
    p0, p1, p2 = (x - 12, y - 2), cauda, ((cauda[0] + ferrao[0]) / 2 - 3, min(cauda[1], ferrao[1]) - 5)                           # cauda arqueada
    for a_, b_, r_ in ((p0, p1, 4), (p1, p2, 3.4), (p2, ferrao, 2.8)): cv.limb(a_, b_, r_, r_ - .6, TEA); cv.ell(b_, 2, 2, JUNTA)
    cv.poly([(ferrao[0] - 3, ferrao[1] - 3), (ferrao[0] + 4, ferrao[1] - 2), (ferrao[0] + 9, ferrao[1] + 5), (ferrao[0], ferrao[1] + 3)], ((190, 40, 130), (255, 84, 180), (255, 190, 226)))
    cv.poly([(x - 16, y), (x - 10, y - 9), (x + 5, y - 10), (x + 14, y - 4), (x + 15, y + 2), (x + 9, y + 6), (x - 11, y + 6)], TEA, hl=2, sh=2)
    for k in (-7, -1, 5): cv.line([(x + k, y - 8), (x + k - 1, y + 3)], TEA[0])
    cv.px(x + 7, y - 4, OUT, 7, 4); olho(cv, x + 8, y - 3, 4, (255, 84, 180), 2)
    for k, p_ in enumerate((-12, 0, 11)): pata(p_, k * 2.1, TEA)
    g_ = (x + 19 + garra, y + 1); cv.limb((x + 11, y + 2), g_, 2, 1.8, JUNTA)
    cv.poly([(g_[0] - 1, g_[1] - 4), (g_[0] + 8, g_[1] - 4), (g_[0] + 4, g_[1]), (g_[0] + 8, g_[1] + 3), (g_[0] - 1, g_[1] + 3)], TEA)
    return cv.img()
folha('escorpiao', 112, 64, 52, 56, dict(
    idle=[escorpiao(c=(0, -12 + b * .5), ferrao=(4 + b, -40 + b)) for b in (0, 1, 2, 1)],
    walk=[escorpiao(fase=k * 1.047, ferrao=(4, -40 + k % 2)) for k in range(6)],
    prepara=[escorpiao(c=(-3, -10), ferrao=(-14, -44), cauda=(-26, -28), garra=-3)],
    ataca=[escorpiao(c=(4, -12), ferrao=(30, -24), cauda=(-12, -34), garra=3)],
    **comuns(escorpiao, 112, 64, 52, 56, dict(c=(-2, -13), ferrao=(-12, -36), cauda=(-24, -24)))))

# ------------------------------------------------------------------ CASSIO (hacker do MacBook)
# folha pronta, feita em pixel_chars/adidas_macbook/animar_cassio.py com as pecas do desenho original
CAS = Path(__file__).resolve().parent / 'fontes' / 'cassio'
Image.open(CAS / 'cassio_jogo.png').save(SAIDA / 'cassio.png'); META['cassio'] = json.loads((CAS / 'cassio_jogo.json').read_text(encoding='utf8'))
MAC = ((128, 124, 124), (186, 181, 178), (236, 234, 230)); VCO = (120, 255, 150)
def macf(cv, c, ang, w=16, h=11, i0=0):
    """Mac fechado visto pela tampa; c = borda na mao"""
    co, si = math.cos(ang), math.sin(ang); t = lambda x, y: (c[0] + x * co - y * si, c[1] + x * si + y * co)
    cv.poly([t(i0, -h / 2), t(i0 + w, -h / 2), t(i0 + w, h / 2), t(i0, h / 2)], MAC, hl=1, sh=1)
    x, y = t(i0 + w / 2, 0); cv.px(x - 1, y - 1, (60, 58, 62), 3, 3)
az = (120, 226, 255)
def pdrive(cv, c, ang=0):
    co, si = math.cos(ang), math.sin(ang); t = lambda x, y: (c[0] + x * co - y * si, c[1] + x * si + y * co)
    cv.poly([t(-5, -2), t(2, -2), t(2, 2), t(-5, 2)], ((20, 120, 70), (40, 204, 110), (170, 255, 190))); cv.poly([t(3, -1), t(6, -1), t(6, 1), t(3, 1)], PRT)

# ------------------------------------------------------------------ BRENO e os mini agentes (pixel_chars/breno/animar_breno.py)
BRE = Path(__file__).resolve().parent / 'fontes' / 'breno'
for _n in ('breno', 'agente'): Image.open(BRE / f'{_n}_jogo.png').save(SAIDA / f'{_n}.png'); META[_n] = json.loads((BRE / f'{_n}_jogo.json').read_text(encoding='utf8'))
def cabecinha(cv, x, y, c=((24, 120, 70), (52, 208, 120), (170, 255, 200))):
    cv.limb((x, y - 5), (x, y - 8), .6, .6, MAC); cv.ell((x, y - 9), 1.4, 1.4, c); cv.stamp(cv.m_limb((x - 3, y), (x + 3, y), 4.6, 4.6), ((150, 156, 172), (214, 220, 230), (250, 252, 255)))
    cv.px(x - 5, y - 2, (18, 22, 34), 11, 5); cv.px(x - 3, y - 1, c[2], 2, 3); cv.px(x + 2, y - 1, c[2], 2, 3)

# ------------------------------------------------------------------ OBJETOS E ITENS
def obj(f):
    cv = Cv(48, 48, 24, 44); f(cv); return cv.img()
MAD = ((104, 62, 36), (160, 104, 58), (208, 150, 90))
AZU = ((30, 70, 110), (52, 116, 168), (110, 176, 214))
def caixa(cv):
    cv.poly([(-13, -24), (13, -24), (13, 0), (-13, 0)], MAD, hl=1, sh=2)
    for y in (-17, -9): cv.line([(-13, y), (13, y)], MAD[0])
    cv.line([(-11, -2), (11, -22)], MAD[2]); cv.line([(-10, -1), (12, -21)], MAD[0])
def tambor(cv):
    cv.poly([(-10, -28), (10, -28), (10, -2), (7, 0), (-7, 0), (-10, -2)], AZU, hl=2, sh=3)
    for y in (-20, -10): cv.line([(-10, y), (10, y)], OUT)
    cv.ell((0, -28), 10, 3, AZU); cv.poly([(-4, -17), (0, -18), (4, -17), (3, -12), (-3, -12)], ((190, 150, 20), (250, 206, 50), (255, 236, 140)), ol=None)
def quebrado(pal):
    def f(cv):
        for x, y, a in ((-12, -3, 5), (-4, -5, 7), (5, -3, 6), (12, -2, 4)): cv.poly([(x - a, 0), (x - 2, y - 3), (x + a, y)], pal)
    return f
def coxinha(cv):
    cv.poly([(0, -17), (3, -12), (7, -6), (5, 0), (-5, 0), (-7, -6), (-3, -12)], ((166, 86, 24), (222, 138, 44), (255, 196, 96)), hl=2, sh=2)
    for x, y in ((-2, -8), (2, -5), (-3, -3), (1, -11)): cv.px(x, y, (180, 100, 30))
def acai(cv):
    cv.poly([(-9, -9), (9, -9), (6, 0), (-6, 0)], BRA); cv.ell((0, -10), 8.5, 4, ((60, 16, 74), (98, 32, 112), (150, 70, 160)))
    for x in (-5, 0): cv.ell((x, -12), 2, 2, ((200, 160, 50), (250, 220, 110), (255, 244, 180)), ol=None)
    cv.px(4, -12, (230, 40, 50), 3, 3)
def pilha(cv):
    cv.poly([(-5, -15), (5, -15), (5, 0), (-5, 0)], ((20, 120, 90), (40, 204, 140), (150, 255, 200))); cv.px(-2, -18, BRA[1], 5, 2)
    cv.poly([(1, -13), (-3, -7), (0, -7), (-1, -2), (3, -9), (0, -9)], ((255, 255, 255),) * 3, ol=None)
def pedestal(g):
    def f(cv):
        cv.ell((0, -13), 14, 14, ((40, 26, 70), (60, 40, 100), (110, 84, 170)), ol=(255, 214, 90)); g(cv)
    return f
def p_soco(cv):
    cv.poly([(-7, -18), (4, -18), (7, -15), (7, -8), (4, -6), (-7, -6)], ((190, 130, 20), (250, 196, 50), (255, 240, 150)))
    for y in (-15, -12, -9): cv.px(3, y, OUT, 4, 1)
def p_crocs(cv):
    cv.poly([(-9, -9), (-7, -15), (0, -15), (6, -12), (9, -8), (9, -5), (-9, -5)], CROC, sh=2)
    for x, y in ((0, -12), (3, -10), (0, -9), (6, -8)): cv.px(x, y, OUT)
    cv.poly([(-9, -12), (-14, -10), (-10, -8), (-14, -6), (-9, -5)], ((230, 70, 20), (255, 150, 30), (255, 230, 110)), ol=None)
def p_lente(cv):
    cv.ell((-5, -13), 4.5, 4.5, RED, ol=OUT); cv.ell((6, -13), 4.5, 4.5, RED, ol=OUT); cv.px(-1, -14, OUT, 3, 1)
    cv.px(-7, -15, (255, 220, 220), 2, 1); cv.px(4, -15, (255, 220, 220), 2, 1)
def p_reator(cv):
    cv.ell((0, -13), 8, 8, VAZ); cv.ell((0, -13), 4, 4, RED)
    for a in range(0, 360, 60): cv.px(6 * math.cos(math.radians(a)), -13 + 6 * math.sin(math.radians(a)), (255, 200, 80), 1, 1)
def crocsolta(a):
    def f(cv):
        cv.ox, cv.oy = 24, 24; croc(cv, (-2, -1), a)
    return f
def missil(cv):
    cv.ox, cv.oy = 24, 24
    cv.poly([(-7, -3), (4, -3), (9, 0), (4, 3), (-7, 3)], OSS); cv.poly([(-7, -3), (-11, -6), (-4, -3)], RED); cv.poly([(-7, 3), (-11, 6), (-4, 3)], RED)
def rosto(cv):
    cv.ox, cv.oy = 0, 0; cv.paste(cel(1, 0).crop((18, 2, 42, 24)), 0, 0)
def p_capacete(cv):
    capacete(cv, (1, -14), 0, 7.5)
    cv.poly([(-7, -17), (-13, -14), (-9, -12), (-13, -9), (-6, -8)], ((230, 70, 20), (255, 150, 30), (255, 230, 110)), ol=None)
def p_nitro(cv):
    cv.poly([(-4, -19), (4, -19), (6, -16), (6, -5), (-6, -5), (-6, -16)], ((20, 80, 160), (50, 150, 240), (170, 226, 255)), sh=2); cv.px(-2, -22, PRT[1], 5, 3)
    text(cv, -2, -15, 'N', (255, 255, 255))
def capsolto(a):
    def f(cv):
        cv.ox, cv.oy = 24, 24; capacete(cv, (0, 0), a)
    return f
def rosto_g(cv):
    cv.ox, cv.oy = 0, 0; cv.paste(gcel(1, 0).crop((18, 1, 42, 23)), 0, 0)
EXP = ((130, 22, 24), (206, 44, 36), (255, 110, 74))
def explosivo(cv):
    cv.poly([(-10, -28), (10, -28), (10, -2), (7, 0), (-7, 0), (-10, -2)], EXP, hl=2, sh=3)
    for y in (-21, -8): cv.line([(-10, y), (10, y)], OUT)
    cv.ell((0, -28), 10, 3, EXP)
    cv.poly([(0, -20), (4, -14), (3, -10), (-3, -10), (-4, -14)], ((250, 190, 40), (255, 226, 90), (255, 250, 200)), ol=OUT)
def p_capa(cv): macf(cv, (-9, -13), 0, 18, 13); cv.px(-9, -19, (255, 214, 90), 3, 3); cv.px(7, -19, (255, 214, 90), 3, 3); cv.px(-9, -9, (255, 214, 90), 3, 3); cv.px(7, -9, (255, 214, 90), 3, 3)
def p_virus(cv):
    for k in range(8): cv.limb((0, -13), (9 * math.cos(k * .785), -13 + 9 * math.sin(k * .785)), 1, 1.2, ((20, 110, 50), (60, 220, 100), (180, 255, 190)))
    cv.ell((0, -13), 5.5, 5.5, ((20, 110, 50), (60, 220, 100), (180, 255, 190)), hl=2, sh=2); cv.px(-3, -14, OUT, 2, 2); cv.px(2, -14, OUT, 2, 2)
def p_chip(cv):
    for k in range(-6, 8, 3): cv.px(k - 1, -23, PRT[1], 1, 20); cv.px(-10, -13 + k - 1, PRT[1], 20, 1)
    cv.poly([(-7, -20), (7, -20), (7, -6), (-7, -6)], ((24, 24, 34), (44, 44, 60), (90, 90, 116)), sh=2); text(cv, -5, -16, 'M9', VCO)
def usb(a):
    def f(cv): cv.ox, cv.oy = 24, 24; pdrive(cv, (0, 0), a)
    return f
def bug(k):
    def f(cv):
        for x in (-4, 0, 4): cv.line([(x, -4), (x - 3 + 2 * ((x // 4 + k) % 2), 0)], OUT); cv.line([(x, -5), (x + 2, -10 + (x // 4 + k) % 2)], OUT)
        cv.ell((0, -5), 6, 4, ((30, 120, 50), (90, 220, 90), (200, 255, 170))); cv.ell((6, -5), 2.6, 2.6, ((130, 24, 40), (230, 50, 60), (255, 150, 140))); cv.px(-2, -7, OUT, 2, 2); cv.px(-4, -4, OUT, 2, 1)
    return f
def p_modelo(cv):
    for k in (-6, 0, 6): cv.poly([(k - 3, -2), (k, -9 - (k == 0) * 2), (k + 3, -2)], ((200, 60, 20), (255, 140, 40), (255, 226, 110)))
    cabecinha(cv, 0, -13)
def p_agente4(cv): cabecinha(cv, -3, -12, ((24, 104, 156), (64, 190, 250), (190, 240, 255))); cv.px(6, -20, (255, 214, 90), 2, 8); cv.px(3, -17, (255, 214, 90), 8, 2)
def p_contexto(cv):
    for k in range(3): cv.poly([(-9 + k * 2, -20 + k * 4), (5 + k * 2, -20 + k * 4), (5 + k * 2, -10 + k * 3), (-9 + k * 2, -10 + k * 3)], ((30, 90, 60), (70, 200, 130), (190, 255, 220)))
    for y in (-10, -8, -6): cv.px(-3, y, (20, 60, 40), 9, 1)
def agentinho(cv): cabecinha(cv, 0, -20)
folha('obj', 48, 48, 24, 44, dict(agentinho=[obj(agentinho)], modelo=[obj(pedestal(p_modelo))], agente4=[obj(pedestal(p_agente4))], contexto=[obj(pedestal(p_contexto))], caixa=[obj(caixa)], caixa_q=[obj(quebrado(MAD))], tambor=[obj(tambor)], tambor_q=[obj(quebrado(AZU))], explosivo=[obj(explosivo)], explosivo_q=[obj(quebrado(EXP))],
    coxinha=[obj(coxinha)], acai=[obj(acai)], pilha=[obj(pilha)], soco=[obj(pedestal(p_soco))], crocs=[obj(pedestal(p_crocs))],
    lente=[obj(pedestal(p_lente))], reator=[obj(pedestal(p_reator))], croc=[obj(crocsolta(i * math.pi / 4)) for i in range(8)],
    missil=[obj(missil)], rosto=[obj(rosto)], rosto_g=[obj(rosto_g)], capa=[obj(pedestal(p_capa))], virus=[obj(pedestal(p_virus))], chip=[obj(pedestal(p_chip))], pendrive=[obj(usb(i * math.pi / 4)) for i in range(8)], bug=[obj(bug(0)), obj(bug(1))], carbono=[obj(pedestal(p_capacete))], nitro=[obj(pedestal(p_nitro))], capacete=[obj(capsolto(i * math.pi / 4)) for i in range(8)]))

(SAIDA / 'sprites.js').write_text('// gerado por ferramentas/gerar_personagens.py\nconst SPRITES = ' + json.dumps(META) + ';\nconst FONTE = ' + json.dumps(FONT) + ';\n', encoding='utf8')
