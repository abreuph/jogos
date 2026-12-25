"""Anima o Cassio com as pecas recortadas do desenho original (raw/walk_SE_2x4.png).
Uso: python animar_cassio.py      (precisa de Pillow e NumPy; grava em out/)
Nada e redesenhado: cabeca, tronco, bracos, pernas, tenis e Mac saem da imagem; aqui so se recorta, gira e junta."""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from pixel import Cv, ik, shift

AQUI = Path(__file__).resolve().parent; SAI = AQUI / 'out'
ALTURA = 64                     # altura no jogo (a mesma do Gabriel)
E = 2                          # pontos da folha por ponto do jogo
W, H, OX, OY = 128, 96, 60, 90
F = ALTURA / 58                # as poses foram escritas para 58 de altura
RAW = 489 / ALTURA             # pontos do desenho original por ponto do jogo
OUT = (14, 9, 14); PANO = (48, 46, 46); PELE = (253, 196, 148)

# ---------------------------------------------------------------- recorte das pecas
_im = Image.open(AQUI / 'raw' / 'walk_SE_2x4.png').convert('RGB')
def quadro_raw(c):
    a = np.array(_im.crop((c % 4 * 362, c // 4 * 543, c % 4 * 362 + 362, c // 4 * 543 + 543))).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; fora = (r > g + 60) & (b > g + 60) & (np.minimum(r, b) > 90)
    o = np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8); o[(r > g + 14) & (b > g + 14) & (g < 60) & ~fora, :3] = OUT
    o[fora] = 0; return o
def corta(a, *pols, menos=()):
    m = Image.new('L', (362, 543)); d = ImageDraw.Draw(m)
    for p in pols: d.polygon(p, fill=255)
    for p in menos: d.polygon(p, fill=0)
    o = a.copy(); o[np.array(m) == 0] = 0; return o
def pinta(a, pol, c):
    i = Image.fromarray(a); ImageDraw.Draw(i).polygon(pol, fill=(*c, 255)); return np.array(i)
def escuro(a, k): o = a.copy(); o[..., :3] = (o[..., :3] * k).astype(np.uint8); return o
Q0, Q2, Q3 = quadro_raw(0), quadro_raw(2), quadro_raw(3)
BRACO_E = [(222, 224), (246, 222), (300, 290), (290, 336), (250, 336), (240, 290), (222, 268)]      # braco solto
CORPO = corta(Q0, [(60, 152), (262, 152), (262, 224), (223, 224), (223, 309), (166, 309), (160, 323), (60, 323)])       # tronco + braco + Mac, inteiro
CABECA = corta(Q0, [(100, 0), (300, 0), (300, 146), (203, 146), (206, 160), (201, 170), (187, 170), (170, 158), (164, 146), (100, 146)])
def pisca(a):
    a = a.copy()
    for x0, x1 in ((185, 205), (220, 230)): a[92:106, x0:x1] = (*PELE, 255); a[99:103, x0 + 1:x1 - 1] = (120, 66, 50, 255)
    return a
CABECA_P = pisca(CABECA)
# tronco sem o braco direito e sem o Mac: o que estava escondido vira camiseta lisa
TRONCO = pinta(np.zeros_like(Q0), [(166, 158), (150, 168), (147, 190), (150, 230), (150, 314), (222, 314), (223, 180), (212, 160)], PANO)
_v = corta(Q0, [(168, 152), (215, 152), (223, 178), (223, 309), (207, 309), (205, 224), (166, 222), (166, 160)]); TRONCO[_v[..., 3] > 0] = _v[_v[..., 3] > 0]
MANGA = corta(Q0, [(176, 150), (140, 158), (100, 205), (98, 262), (134, 266), (131, 246), (141, 231), (152, 222), (163, 200), (164, 184), (176, 170)])      # manga listrada + braco
MANGA = pinta(MANGA, [(146, 166), (166, 166), (162, 196), (142, 196)], PANO); _m = corta(Q0, [(176, 150), (140, 158), (108, 205), (150, 222), (163, 200), (164, 184), (176, 170)]); MANGA[_m[..., 3] > 0] = _m[_m[..., 3] > 0]
MANGA_L = MANGA.copy(); _b = MANGA_L[..., :3].min(2) > 90; _b[222:] = False; MANGA_L[_b] = (*PANO, 255)
ANTE = corta(Q0, [(226, 236), (252, 232), (300, 290), (290, 336), (250, 336), (240, 296), (222, 262)])
def perna(q, x0, x1):
    q = q.copy(); q[301:331, x0:x1] = q[331, x0:x1]; q[:301] = 0; return q
_p, _l = perna(Q2, 131, 187), perna(Q3, 184, 232)
COXA = corta(_p, [(131, 290), (186, 290), (184, 402), (134, 402)]); CANELA = corta(_p, [(134, 382), (183, 382), (181, 470), (170, 466), (140, 474)])
TENIS = corta(Q2, [(138, 472), (160, 463), (183, 465), (183, 474), (196, 478), (206, 490), (206, 516), (138, 516)])
COXA_L = escuro(corta(_l, [(186, 290), (232, 290), (232, 402), (185, 402)]), .82); CANELA_L = escuro(corta(_l, [(185, 382), (232, 382), (230, 462), (206, 472), (184, 474)]), .82)
TENIS_L = escuro(corta(Q3, [(184, 474), (206, 470), (210, 456), (232, 456), (256, 482), (256, 512), (184, 512)]), .9)
# Mac inteiro: a parte escondida pela mao e completada com a mesma cor; a maca vem do desenho
MACT = np.zeros((90, 130, 4), np.uint8)
for y in range(8, 78):
    c = 212 - (y - 8) * 40 // 70; MACT[y, 8:120] = (c, c - 3, c - 5, 255)
MACT[8:12, 8:120, :3] = (244, 243, 241); MACT[74:78, 8:120, :3] = (150, 147, 146)
_a = Q0[253:281, 148:174]; _e = _a[..., :3].max(2) < 90; MACT[29:57, 51:77][_e] = _a[_e]

# ---------------------------------------------------------------- montagem
class Tela:
    """camadas em resolucao final; coordenadas das poses (y negativo = para cima)"""
    def __init__(s): s.a = np.zeros((H * E, W * E, 4), np.uint8)
    def P(s, p): return (p[0] * F * E + OX * E, p[1] * F * E + OY * E)
    def junta(s, l, contorno=True):
        if contorno:
            c = (l[..., 3] > 0) & (l[..., :3].max(2) > 36); o = shift(c, 1, 0) | shift(c, -1, 0) | shift(c, 0, 1) | shift(c, 0, -1); l[o & (l[..., 3] == 0)] = (*OUT, 255)
        m = l[..., 3] > 0; s.a[m] = l[m]
    def peca(s, src, p0, p1, A, B, larg=1, livre=None):
        """leva os pontos p0 e p1 do desenho para A e B (pose); larg = escala na largura"""
        A, B = s.P(A), s.P(B); u = np.array([p1[0] - p0[0], p1[1] - p0[1]], float); v = np.array([B[0] - A[0], B[1] - A[1]], float); L0, L1 = np.hypot(*u), np.hypot(*v)
        u /= L0; v /= L1 or 1; k = L1 / L0 if livre is None else livre; kl = E / RAW * larg
        ys, xs = np.nonzero(src[..., 3]); cs = [(x, y) for x in (xs.min(), xs.max() + 1) for y in (ys.min(), ys.max() + 1)]      # so calcula a area da peca
        at = [((x - p0[0]) * u[0] + (y - p0[1]) * u[1], -(x - p0[0]) * u[1] + (y - p0[1]) * u[0]) for x, y in cs]; fx = [A[0] + a * k * v[0] - b * kl * v[1] for a, b in at]; fy = [A[1] + a * k * v[1] + b * kl * v[0] for a, b in at]
        x0, x1, y0, y1 = max(0, int(min(fx)) - 1), min(W * E, int(max(fx)) + 2), max(0, int(min(fy)) - 1), min(H * E, int(max(fy)) + 2); o = np.zeros((H * E, W * E, 4), np.uint8)
        if x1 <= x0 or y1 <= y0: return o
        n = 4; X, Y = np.meshgrid((np.arange((x1 - x0) * n) + .5) / n + x0 - A[0], (np.arange((y1 - y0) * n) + .5) / n + y0 - A[1])
        t, w = (X * v[0] + Y * v[1]) / k, (-X * v[1] + Y * v[0]) / kl
        x = np.floor(p0[0] + t * u[0] - w * u[1]).astype(int); y = np.floor(p0[1] + t * u[1] + w * u[0]).astype(int)
        ok = (x >= 0) & (y >= 0) & (x < src.shape[1]) & (y < src.shape[0]); q = np.zeros((*x.shape, 4), np.uint8); q[ok] = src[y[ok], x[ok]]
        q = q.reshape(y1 - y0, n, x1 - x0, n, 4).transpose(0, 2, 1, 3, 4).reshape(y1 - y0, x1 - x0, n * n, 4); al = q[..., 3] > 0; cheio = al.sum(2) >= n * n / 2
        qq = q[cheio].astype(float); qq[~al[cheio]] = np.nan
        if len(qq):     # fica com a cor mais proxima da mediana: nao inventa tons
            md = np.nanmedian(qq, 1)[:, None]; d = np.nan_to_num(np.abs(qq - md).sum(2), nan=1e9); o[y0:y1, x0:x1][cheio] = qq[np.arange(len(qq)), d.argmin(1)].astype(np.uint8)
        return o
    def disco(s, l, c, r, cor):
        c = s.P(c); yy, xx = np.mgrid[0:H * E, 0:W * E]; m = (np.hypot(xx + .5 - c[0], yy + .5 - c[1]) <= r * F * E) & (l[..., 3] == 0); l[m] = (*cor, 255)
    # desenho simples para efeitos, na mesma escala
    def _cv(s): c = Cv(W * E, H * E, OX * E, OY * E); c.a = s.a; return c
    def _q(s, p): return (p[0] * F * E, p[1] * F * E)
    def limb(s, p, q, r0, r1, pal): c = s._cv(); c.limb(s._q(p), s._q(q), r0 * F * E, r1 * F * E, pal, ol=OUT); s.a = c.a
    def poly(s, pts, pal): c = s._cv(); c.poly([s._q(p) for p in pts], pal, ol=OUT); s.a = c.a
    def line(s, pts, cor):
        i = Image.fromarray(s.a); ImageDraw.Draw(i).line([s.P(p) for p in pts], fill=(*cor, 255), width=2); s.a = np.array(i)
    def px(s, x, y, cor, w=1, h=1): c = s._cv(); x, y = s._q((x, y)); c.px(x, y, cor, w * E, h * E); s.a = c.a
    def img(s): return Image.fromarray(s.a)
def por(*ls):
    o = ls[0]
    for l in ls[1:]: m = l[..., 3] > 0; o[m] = l[m]
    return o

L1, L2 = 9.95, 9.95
def perna_(cv, q, pe, ang, longe=False):
    alvo = (pe[0], pe[1] - 5.1); d = math.hypot(alvo[0] - q[0], alvo[1] - q[1]); k = min(1.18, max(1, d / (L1 + L2 - .1))); j, p = ik(q, alvo, L1 * k, L2 * k, -1)
    a, b, c = ((COXA_L, CANELA_L, TENIS_L) if longe else (COXA, CANELA, TENIS)); x = ((206, 206, 205) if longe else (160, 160, 162))
    l = cv.peca(a, (x[0], 312), (x[1], 391), q, j); m = cv.peca(b, (x[1], 391), (x[2], 470), j, p); s, co = math.sin(ang), math.cos(ang)
    t = cv.peca(c, (x[2], 470), (x[2], 512), p, (p[0] - s * 5.1, p[1] + co * 5.1)); l = por(m, l); cv.disco(l, j, 2.7, tuple(int(v * (.82 if longe else 1)) for v in PANO)); cv.junta(por(t, l))
def braco(cv, o, mao, sinal, longe=False):
    d = math.hypot(mao[0] - o[0], mao[1] - o[1]); A, B = 9.4, 8.6; k = min(1.12, max(1, d / (A + B - .1))); j, m = ik(o, mao, A * k, B * k, sinal); f = .86 if longe else 1
    l = cv.peca(escuro(MANGA_L if longe else MANGA, f), (150, 176), (118, 254), o, j); n = cv.peca(escuro(ANTE, f), (237, 248), (270, 312), j, m); cv.disco(n, j, 1.9, tuple(int(v * f) for v in PELE)); cv.junta(por(n, l)); return m
def braco_solto(cv, T, bal):
    """o braco esquerdo inteiro, como esta no desenho, balancando no ombro"""
    a = math.radians(bal); o = T((229, 200)); q = (o[0] + 10 * math.sin(a), o[1] + 10 * math.cos(a)); cv.junta(cv.peca(corta(Q0, BRACO_E), (229, 200), (229, 283), o, q))
SOV = 'sov'
def cas(hip=(0, -25), sho=(0, -41), hf=(3, -26), hb=(9, -30), ff=(-6, 0), fb=(7, 0), af=0, ab=0, head=(0, 0), cot=1, cotb=1, mac=None, macb=None, extra=None, bal=None, olho=True):
    cv = Tela(); inc = math.atan2(sho[0] - hip[0], hip[1] - sho[1]); u = 8.43      # pontos do desenho por ponto da pose
    def T(p, c=(184, 178), b=sho, g=inc): x, y = (p[0] - c[0]) / u, (p[1] - c[1]) / u; return (b[0] + x * math.cos(g) - y * math.sin(g), b[1] + x * math.sin(g) + y * math.cos(g))
    ombro_l, ombro = T((213, 186)), T((152, 178)); mb = None
    if bal is not None: braco_solto(cv, T, bal)
    else:
        mb = braco(cv, ombro_l, hb, cotb, True)
        if macb: macb(cv, mb)
    perna_(cv, (hip[0] + 2.6, hip[1] + .5), fb, ab, True); perna_(cv, (hip[0] - 2.6, hip[1] + .5), ff, af)
    k = math.hypot(sho[0] - hip[0], sho[1] - hip[1]) / 15.4; b = lambda p: (hip[0] + (T(p)[0] - hip[0]), T(p)[1])
    corpo = CORPO if mac == SOV else TRONCO; cv.junta(cv.peca(corpo, (184, 178), (184, 308), sho, (hip[0], hip[1] + .4)))
    g = inc * .35; n = T((186, 160)); n = (n[0] + head[0], n[1] + head[1]); cv.junta(cv.peca(CABECA if olho else CABECA_P, (186, 160), (186, 76), n, (n[0] + 84 / u * math.sin(g), n[1] - 84 / u * math.cos(g))))
    if mac != SOV:
        m = ik(ombro, hf, 9.4, 8.6, cot)[1]; d = math.hypot(hf[0] - ombro[0], hf[1] - ombro[1])
        if d > 18: k = min(1.12, d / 18); m = ik(ombro, hf, 9.4 * k, 8.6 * k, cot)[1]
        if mac: mac(cv, m)
        braco(cv, ombro, hf, cot)
    if extra: extra(cv)
    return cv.img()

MAC = ((140, 137, 136), (190, 187, 185), (240, 239, 237)); VCO = (120, 255, 150); az = (120, 226, 255); PRT = ((28, 24, 28), (48, 46, 46), (90, 86, 88))
def macf(cv, c, ang, w=16, h=11, i0=0):
    co, si = math.cos(ang), math.sin(ang); a = (c[0] + i0 * co, c[1] + i0 * si); cv.junta(cv.peca(MACT, (8, 43), (120, 43), a, (a[0] + w * co, a[1] + w * si), larg=h * 8.43 / 70))
def macfio(cv, c, ang, i0=-3, w=18): a = (c[0] + i0 * math.cos(ang), c[1] + i0 * math.sin(ang)); cv.limb(a, (a[0] + w * math.cos(ang), a[1] + w * math.sin(ang)), 1.1, 1.1, MAC)
def macab(cv, d, ab, at, w=14, brilho=VCO):
    q = lambda a, r=w: (d[0] + r * math.cos(a), d[1] + r * math.sin(a)); cv.limb(d, q(ab), 1, 1, MAC); cv.limb(d, q(at), 1, .9, MAC)
    s = 1 if math.sin(ab - at) > 0 else -1; nx, ny = -math.sin(at) * s * 1.3, math.cos(at) * s * 1.3; a, b = q(at, 2), q(at, w - 1); cv.line([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny)], brilho)
F_ = lambda g, **k: (lambda cv, m: macf(cv, m, math.radians(g), **k)); L_ = lambda g, **k: (lambda cv, m: macfio(cv, m, math.radians(g), **k)); A_ = lambda b, t, **k: (lambda cv, m: macab(cv, m, math.radians(b), math.radians(t), **k))
def pdrive(cv, c, ang=0):
    co, si = math.cos(ang), math.sin(ang); t = lambda x, y: (c[0] + x * co - y * si, c[1] + x * si + y * co)
    cv.poly([t(-5, -2), t(2, -2), t(2, 2), t(-5, 2)], ((20, 120, 70), (40, 204, 110), (170, 255, 190))); cv.poly([t(3, -1), t(6, -1), t(6, 1), t(3, 1)], PRT)
def rastro(c0, r, a0, a1, cor, esp=4):
    def f(cv):
        yy, xx = np.mgrid[0:H * E, 0:W * E]; x, y = (xx / E - OX) / F - c0[0], (yy / E - OY) / F - c0[1]; d = np.hypot(x, y); an = np.degrees(np.arctan2(y, x)); k = np.clip((an - a0) / (a1 - a0), 0, 1)
        cv.a[(an > a0) & (an < a1) & (d < r) & (d > r - esp * np.sin(k * math.pi)) & (cv.a[..., 3] == 0)] = (*cor, 255)
    return f
def rot(im, ang, chao):
    r = im.rotate(ang, Image.NEAREST, expand=True); r = r.crop(r.getbbox()); o = Image.new('RGBA', im.size); o.alpha_composite(r, (max(0, OX * E - r.width // 2), max(0, int((OY - chao * F) * E) - r.height))); return o
def sentado(k, enter=0):
    """de pernas cruzadas, Mac no colo"""
    cv = Tela()
    def seg(p, x, y0, y1, a, b): cv.junta(cv.peca(p, (x, y0), (x, y1), a, b))
    braco(cv, (5, -23), (13, -12 - (k == 0) * 1.6), 1, True)
    seg(COXA_L, 206, 312, 391, (3, -6.5), (14, -5)); seg(TENIS_L, 205, 470, 512, (-5, -4), (-7, 0)); seg(CANELA_L, 206, 391, 470, (14, -4), (-3, -3))
    seg(COXA, 160, 312, 391, (-3, -7), (9, -4.4)); cv.junta(cv.peca(TRONCO, (184, 178), (184, 308), (0, -23), (0, -7)))
    y = 0 if enter else k % 2 * .5; cv.junta(cv.peca(CABECA, (186, 160), (186, 76), (.3, -25 + y), (.6, -35 + y)))
    macab(cv, (20, -9), math.pi, math.radians(-68), 14); o = (-3.8, -23)
    braco(cv, o, (3, -47) if enter == 1 else (11, -11 - (k == 1) * 1.6), -1 if enter == 1 else 1)
    return cv.img()

# passada: contato, apoio, passagem, impulso, sai do chao, recolhe, passa, estende (a outra perna faz o mesmo 4 quadros depois)
ANDA = [(9.5, 0, -16), (4.6, 0, 0), (-.3, 0, 0), (-5.2, 0, 0), (-9.6, -1.2, 24), (-7, -4.6, 42), (1, -3.6, 12), (7.6, -1.8, -12)]
CORRE = [(9, 0, -6), (1, 0, 0), (-7.5, -.6, 18), (-13, -6, 58), (-11, -12, 80), (-2, -12, 52), (8, -8.5, 16), (12.5, -4, -12)]
RAD = math.radians
def anda(k):
    n, l = ANDA[k], ANDA[(k + 4) % 8]; y = (.6, .6, 0, 0)[k % 4]; c = math.cos(k * math.pi / 4)
    return cas(hip=(0, -24.8 + y), sho=(.6, -40.6 + y), ff=(n[0] - 2, n[1]), fb=(l[0] + 2, l[1]), af=RAD(n[2]), ab=RAD(l[2]), mac=SOV, bal=2 - 24 * -c)
def corre(k):
    n, l = CORRE[k], CORRE[(k + 4) % 8]; y = (0, 1, 0, -2)[k % 4]; c = math.cos(k * math.pi / 4)
    return cas(hip=(0, -23.6 + y), sho=(4.4, -39 + y), hb=(13 + 8 * c, -33 - 3 * c + y), ff=(n[0] - 1.5, n[1]), fb=(l[0] + 1.5, l[1]), af=RAD(n[2]), ab=RAD(l[2]), mac=SOV)
def parado(k): y = (0, 0, 0, .5, .5, .5, .5, 0)[k]; return cas(hip=(0, -25 + y * .3), sho=(0, -40.8 + y), ff=(-3.2, 0), fb=(3.6, 0), mac=SOV, bal=3, olho=k != 6)
cdor = cas(hip=(-1, -24), sho=(-5, -39), hb=(8, -34), ff=(-6, 0), fb=(8, 0), head=(-1, .6), mac=SOV)
def rosto():
    cv = Tela(); l = cv.peca(CABECA, (186, 160), (186, 76), (0, -20), (0, -30)); cv.junta(l); i = cv.img(); b = i.getbbox(); o = Image.new('RGBA', i.size); c = i.crop((b[0], b[1], b[2], b[1] + 44)); o.paste(c, (max(0, 24 - c.width // 2), 0)); return o

def poses():
    d = _poses(); d['bola'] = [d['parede'][0], *d['tela'][:3]]; return d      # abre o Mac, carrega e solta a bola de energia
def _poses():
    return dict(
    idle=[parado(k) for k in range(8)], walk=[anda(k) for k in range(8)], run=[corre(k) for k in range(8)],
    tapa=[cas(hip=(-1, -24), sho=(-4, -40), hf=(-17, -36), hb=(8, -32), ff=(-8, 0), fb=(8, 0), mac=F_(200)),
          cas(hip=(3, -24), sho=(6, -39), hf=(23, -37), hb=(-3, -30), ff=(-10, 0), fb=(11, 0), mac=F_(0, h=13), extra=rastro((4, -36), 45, -50, 25, az)),
          cas(hip=(2, -24), sho=(4, -40), hf=(16, -26), hb=(-2, -30), ff=(-9, 0), fb=(10, 0), mac=F_(50))],
    quina=[cas(hip=(-1, -23), sho=(-2, -39), hf=(-6, -31), hb=(9, -34), ff=(-9, 0), fb=(8, 0), mac=L_(0)),
           cas(hip=(5, -21), sho=(11, -35), hf=(29, -35), hb=(2, -28), ff=(-14, 0), fb=(15, 0), mac=L_(-3)), cas(hip=(3, -23), sho=(5, -38), hf=(17, -33), hb=(3, -28), ff=(-10, 0), fb=(11, 0), mac=L_(-20))],
    morde=[cas(hip=(1, -24), sho=(3, -39), hf=(16, -35), hb=(15, -32), ff=(-9, 0), fb=(9, 0), mac=A_(28, -62, w=17)),
           cas(hip=(4, -22), sho=(9, -37), hf=(23, -34), hb=(22, -32), ff=(-12, 0), fb=(13, 0), mac=A_(4, -10, w=18), extra=lambda cv: [cv.line([(43, -34 + k), (48, -34 + k * 2)], az) for k in (-5, 0, 5)]),
           cas(hip=(3, -23), sho=(6, -38), hf=(18, -33), hb=(17, -31), ff=(-10, 0), fb=(11, 0), mac=L_(5))],
    tela=[cas(hip=(-1, -23), sho=(-3, -39), hf=(8, -35), hb=(10, -34), ff=(-10, 0), fb=(9, 0), mac=A_(180, -80, brilho=az)),
          cas(hip=(-1, -22), sho=(-2, -38), hf=(17, -36), hb=(17, -40), ff=(-13, 0), fb=(11, 0), mac=lambda cv, m: (cv.limb((m[0] + 2, m[1] - 9), (m[0] + 2, m[1] + 8), 1.4, 1.4, MAC), cv.line([(m[0] + 4, m[1] - 9), (m[0] + 4, m[1] + 8)], (255, 255, 255)))),
          cas(hip=(-2, -22), sho=(-4, -38), hf=(15, -36), hb=(15, -40), ff=(-13, 0), fb=(11, 0), mac=lambda cv, m: (cv.limb((m[0] + 2, m[1] - 9), (m[0] + 2, m[1] + 8), 1.4, 1.4, MAC), cv.line([(m[0] + 4, m[1] - 9), (m[0] + 4, m[1] + 8)], az)))],
    parede=[cas(hf=(9, -30), hb=(13, -31), mac=A_(0, -70), **dict(ff=(-7, 0), fb=(7, 0))), cas(hip=(3, -22), sho=(6, -37), hf=(3, -26), hb=(26, -37), ff=(-11, 0), fb=(12, 0), mac=A_(0, -80, w=12)),
            cas(hip=(2, -23), sho=(4, -38), hf=(4, -27), hb=(18, -34), ff=(-9, 0), fb=(10, 0), mac=A_(0, -80, w=12))],
    crocs=[cas(hf=(3, -28), hb=(5, -34), mac=SOV), cas(hip=(-1, -24), sho=(-3, -40), hf=(2, -27), hb=(-14, -48), ff=(-6, 0), fb=(9, 0), cotb=-1, mac=SOV, macb=lambda cv, m: pdrive(cv, (m[0] - 2, m[1] - 3), -.6)),
           cas(hip=(3, -23), sho=(6, -38), hf=(4, -26), hb=(26, -37), ff=(-10, 0), fb=(11, 0), mac=SOV), cas(hip=(1, -24), sho=(3, -40), hf=(3, -27), hb=(15, -28), ff=(-8, 0), fb=(9, 0), mac=SOV)],
    skate=[cas(hip=(-2, -19), sho=(3, -33), hf=(-14, -40), hb=(19, -36), ff=(-9, -3), fb=(9, -3), cot=-1, extra=lambda cv: (cv.limb((-14, -1.5), (15, -1.5), 1.4, 1.4, MAC), [cv.line([(-20 - k * 5, -3 - k * 5), (-34 - k * 3, -3 - k * 5)], az) for k in range(4)]))],
    pulo=[cas(hip=(0, -27), sho=(1, -43), hf=(4, -29), hb=(11, -50), ff=(-6, -6), fb=(8, -12), af=.6, mac=SOV), cas(hip=(0, -27), sho=(1, -43), hf=(4, -29), hb=(14, -45), ff=(-6, -8), fb=(7, -5), af=.4, mac=SOV)],
    cooler=[cas(hip=(-4, -32), sho=(1, -46), hf=(2, -26), hb=(6, -27), ff=(-14, -20), fb=(-10, -14), af=.8, ab=.8, mac=lambda cv, m: (cv.limb((-9, -23), (13, -23), 1.6, 1.6, MAC), [cv.px(-8 + (j * 5 + k * 3) % 20, -20 + j * 3 % 14, (az, (255, 255, 255))[j % 2], 2, 3) for j in range(7)])) for k in (0, 1)],
    digita=[sentado(0), sentado(1)], enter=[sentado(0, 1), sentado(1, 2)],
    clona=[cas(hf=(9, -30), hb=(13, -32), mac=A_(0, -70), ff=(-7, 0), fb=(7, 0)), cas(hf=(9, -29), hb=(13, -33), mac=A_(0, -70), ff=(-7, 0), fb=(7, 0)), cas(hip=(0, -25), sho=(0, -41), hf=(-14, -52), hb=(15, -52), ff=(-9, 0), fb=(9, 0), cot=-1, cotb=1, mac=F_(-120))],
    dor=[cdor], voando=[rot(cdor, 55, 8)], caido=[rot(cdor, 88, -3)],
    levanta=[cas(hip=(-2, -15), sho=(4, -30), hf=(10, -6), hb=(13, -11), ff=(-8, 0), fb=(6, 0), head=(1, 1))],
    vitoria=[cas(hf=(-4, -60), hb=(8, -45), cot=-1, cotb=1, mac=F_(-60)), cas(hip=(0, -26), sho=(0, -42), hf=(-4, -62), hb=(8, -46), cot=-1, cotb=1, mac=F_(-60))])

if __name__ == '__main__':
    an = poses(); an['rosto'] = [rosto()]; q = [(a, f) for a, fs in an.items() for f in fs]; cols = 8; im = Image.new('RGBA', (cols * W * E, -(-len(q) // cols) * H * E)); idx = {}
    for i, (a, f) in enumerate(q): im.paste(f, (i % cols * W * E, i // cols * H * E)); idx.setdefault(a, []).append(i)
    im.save(SAI / 'cassio_jogo.png', optimize=True); (SAI / 'cassio_jogo.json').write_text(json.dumps(dict(w=W, h=H, ox=OX, oy=OY, e=E, cols=cols, anims=idx)), encoding='utf8')
    gif = []
    for k in range(24):
        g = Image.new('RGB', (3 * W * E, H * E), (112, 104, 126))
        for n, (a, v) in enumerate((('idle', k // 2), ('walk', k), ('run', k))): f = an[a][v % 8]; g.paste(f, (n * W * E, 0), f)
        gif.append(g.resize((g.width * 2, g.height * 2), 0))
    gif[0].save(SAI / 'cassio_animacao.gif', save_all=True, append_images=gif[1:], duration=90, loop=0); print('ok', im.size)
