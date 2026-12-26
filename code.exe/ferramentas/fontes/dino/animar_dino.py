"""Monta a folha do Dino, os objetos da live e os icones dele.
Uso: python animar_dino.py      (precisa de Pillow e NumPy; grava em out/)
raw/ref1.png e o desenho oficial, feito da foto (base.py, ajuste.py, corpo.py). Parado, andando e correndo: pecas recortadas dele, como no Cassio.
Golpes: poses de raw/poses/, feitas do mesmo desenho por gerar_poses.py."""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
AQUI = Path(__file__).resolve().parent; SAI = AQUI / 'out'; sys.path.insert(0, str(AQUI.parent / 'adidas_macbook'))
import animar_cassio as A
from pixel import Cv, ik, shift
ALTURA = 58; RAW = 993 / ALTURA                      # altura do PH; pontos do desenho por ponto do jogo
A.F = 1; A.RAW = RAW
E, W, H, OX, OY, OUT, Tela, por, RAD = A.E, A.W, A.H, A.OX, A.OY, A.OUT, A.Tela, A.por, A.RAD
CAMISA = (58, 57, 66); JEANS = (68, 66, 76); PELE = (252, 196, 124)

# ---------------------------------------------------------------- recorte
def limpa(p):
    """tira o fundo magenta, inclusive o que vazou no contorno"""
    im = Image.open(p).convert('RGB'); a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mg = np.minimum(r, b) - g; fora = (mg > 70) & (np.minimum(r, b) > 110)
    for _ in range(3): v = shift(fora, 1, 0) | shift(fora, -1, 0) | shift(fora, 0, 1) | shift(fora, 0, -1); fora |= v & (mg > 34)
    o = np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8); v = fora.copy()
    for _ in range(4): v = shift(v, 1, 0) | shift(v, -1, 0) | shift(v, 0, 1) | shift(v, 0, -1)
    o[v & ~fora & (mg > 8), :3] = OUT
    o[fora] = 0; return gorro(tinge(o))
def gorro(a, k=1.45):
    """o rosto bordado do gorro cresce um pouco para continuar legivel no tamanho do jogo"""
    c = a[..., :3].astype(int); v = a[..., 3] > 0; ys, xs = np.nonzero(v); h = ys.min(); verm = v & (c[..., 0] > 165) & (c[..., 1] < 70) & (c[..., 2] < 70); verm[h + 230:] = False
    if verm.sum() < 60: return a
    y, x = np.nonzero(verm); mx, my = np.median(x), np.median(y); y0, y1, x0, x1 = int(my - 34), int(my + 62), int(mx - 62), int(mx + 62); b = v & (c.min(2) > 150); b[:y0] = b[y1:] = False; b[:, :x0] = b[:, x1:] = False; z = np.zeros_like(verm); z[y0:y1, x0:x1] = verm[y0:y1, x0:x1]; sel = z | b
    y, x = np.nonzero(sel); cy, cx = (y.min() + y.max()) / 2, (x.min() + x.max()) / 2; o = a.copy(); limpo = o[sel]; o[sel] = (*OUT, 255); H0, W0 = sel.shape; Y, X = np.mgrid[0:H0, 0:W0]; sy, sx = np.round((Y - cy) / k + cy).astype(int), np.round((X - cx) / k + cx).astype(int); ok = (sy >= 0) & (sx >= 0) & (sy < H0) & (sx < W0); m = np.zeros_like(sel); m[ok] = sel[sy[ok], sx[ok]]
    pele = (c[..., 0] > 150) & (c[..., 1] > 90) & (c[..., 1] < 225) & ~b; m &= v & ~pele; o[m] = a[sy[m], sx[m]]; return o
def tinge(o):
    """a roupa preta ganha um tom de carvao e o cabelo um marrom, para as dobras aparecerem no tamanho do jogo; contorno continua escuro"""
    a = o[..., :3].astype(float); mx, mn = a.max(2), a.min(2); vis = o[..., 3] > 0; pano = vis & (mx - mn < 20) & (mx > 13) & (mx < 100); v = np.clip(36 + (mx - 13) * .95, 0, 110)
    a[pano] = (v[..., None] * np.array([.97, .94, 1.1]))[pano]; cab = vis & (a[..., 0] > a[..., 2] + 11) & (mx < 92) & (mx > 26) & ~pano; a[cab] = np.clip(a[cab] * 1.75 + (8, 3, 4), 0, 130); o[..., :3] = np.clip(a, 0, 255).astype(np.uint8); return o
R = limpa(AQUI / 'raw' / 'ref1.png')
def corta(*pols, src=None, menos=()):
    m = Image.new('L', (768, 1088)); d = ImageDraw.Draw(m)
    for p in pols: d.polygon(p, fill=255)
    for p in menos: d.polygon(p, fill=0)
    o = (R if src is None else src).copy(); o[np.array(m) == 0] = 0; return o
def pinta(a, pol, c): i = Image.fromarray(a); ImageDraw.Draw(i).polygon(pol, fill=(*c, 255)); return np.array(i)
escuro = A.escuro; VAZIO = np.zeros_like(R)
POL_CAB = [(200, 20), (560, 20), (560, 340), (466, 340), (461, 320), (430, 323), (428, 344), (385, 341), (354, 334), (302, 322), (240, 312), (200, 300)]
CABECA = corta(POL_CAB)
def pisca(a):
    a = a.copy()
    for x0, x1 in ((403, 436), (465, 484)): a[182:206, x0:x1] = (*PELE, 255); a[192:200, x0:x1] = (60, 36, 34, 255)
    return a
CABECA_P = pisca(CABECA)
POL_MANGA = [(330, 335), (262, 338), (222, 400), (222, 476), (322, 478), (340, 440), (341, 402), (334, 372)]
MANGA = por(corta([(228, 440), (318, 440), (318, 560), (228, 560)]), corta(POL_MANGA)); ANTE = corta([(226, 520), (314, 520), (318, 624), (354, 634), (356, 720), (250, 720)])
def sem_jeans(a): a = a.copy(); a[(np.ptp(a[..., :3].astype(int), 2) < 24) & (a[..., 0] > 34) & (a[..., 0] < 110)] = 0; return a
ANTE = sem_jeans(ANTE)
TRONCO = pinta(VAZIO, [(335, 318), (292, 342), (292, 420), (300, 630), (345, 640), (400, 400), (400, 330)], tuple(int(v * .8) for v in CAMISA))
_t = corta([(330, 318), (425, 343), (470, 322), (490, 380), (482, 400), (483, 456), (483, 520), (483, 600), (478, 645), (330, 645), (306, 600), (306, 480), (322, 478), (340, 440), (341, 402), (330, 372)], [(330, 300), (440, 300), (440, 345), (330, 345)]); TRONCO[_t[..., 3] > 0] = _t[_t[..., 3] > 0]
TRONCO[(np.arange(1088)[:, None] > 400) & (TRONCO[..., 0].astype(int) > TRONCO[..., 1].astype(int) + 14)] = 0
_p = corta([(284, 640), (420, 640), (412, 700), (386, 850), (384, 990), (284, 990)]); _p[640:736, 270:414] = _p[738, 270:414]
COXA, CANELA = corta([(284, 620), (420, 620), (400, 850), (284, 850)], src=_p), corta([(284, 790), (400, 790), (386, 975), (284, 985)], src=_p); TENIS = corta([(284, 972), (340, 972), (372, 955), (440, 975), (440, 1050), (284, 1050)], menos=[[(388, 950), (445, 950), (445, 1004), (428, 1000), (405, 978), (388, 962)]])
_l = corta([(414, 690), (500, 640), (490, 800), (470, 930), (384, 952), (384, 850)]); _l[630:700, 408:482] = _l[701, 408:482]
COXA_L, CANELA_L = escuro(corta([(370, 620), (500, 620), (500, 840), (370, 840)], src=_l), .84), escuro(corta([(370, 780), (500, 780), (480, 932), (384, 955)], src=_l), .84); TENIS_L = escuro(corta([(384, 950), (440, 938), (456, 918), (530, 930), (530, 1000), (384, 1000)], menos=[[(376, 958), (400, 964), (428, 990), (434, 1012), (376, 1012)]]), .92)

# ---------------------------------------------------------------- corpo articulado (medidas do desenho)
C1, C2, PE = 9.6, 8.8, 4.4
def perna(cv, q, pe, ang, longe=False):
    s, co = math.sin(ang), math.cos(ang); alvo = (pe[0], pe[1] - PE); d = math.hypot(alvo[0] - q[0], alvo[1] - q[1]); k = min(1.16, max(1, d / (C1 + C2 - .05))); j, p = ik(q, alvo, C1 * k, C2 * k, -1)
    a, b, c, x = (COXA_L, CANELA_L, TENIS_L, ((444, 640), (430, 800), (424, 925), (424, 990))) if longe else (COXA, CANELA, TENIS, ((346, 655), (340, 815), (338, 962), (338, 1040)))
    l = cv.peca(a, x[0], x[1], q, j); m = cv.peca(b, x[1], x[2], j, p); t = cv.peca(c, x[2], x[3], p, (p[0] - s * PE, p[1] + co * PE)); l = por(m, l); cv.disco(l, j, 2.5, tuple(int(v * (.84 if longe else 1)) for v in JEANS)); cv.junta(por(t, l))
def braco(cv, o, a1, a2, longe=False):
    """a1 = giro do braco no ombro, a2 = dobra do cotovelo (graus, positivo = para a frente)"""
    f = .84 if longe else 1; a, b = RAD(a1), RAD(a1 + a2); j = (o[0] + 8.9 * math.sin(a), o[1] + 8.9 * math.cos(a)); m = (j[0] + 7.4 * math.sin(b), j[1] + 7.4 * math.cos(b))
    n = cv.peca(escuro(ANTE, f), (272, 535), (302, 660), j, m); cv.disco(n, j, 2.1, tuple(int(v * f) for v in PELE)); l = cv.peca(escuro(MANGA, f), (288, 385), (272, 535), o, j); cv.junta(por(n, l))
def din(y=0, inc=0, x=0, bf=(0, 4), bb=(0, 4), ff=(-2.6, 0), fb=(3, 0), af=0, ab=0, cab=0, olho=1):
    cv = Tela(); hip = (0, -23.2 + y); g = RAD(inc); T = lambda p: (hip[0] + ((p[0] - 390) * math.cos(g) - (p[1] - 650) * math.sin(g)) / RAW, hip[1] + ((p[0] - 390) * math.sin(g) + (p[1] - 650) * math.cos(g)) / RAW)
    braco(cv, T((470, 385)), *bb, True); perna(cv, (hip[0] + 3, hip[1]), fb, ab, True); perna(cv, (hip[0] - 2.6, hip[1] + .3), ff, af)
    cv.junta(cv.peca(TRONCO, (390, 330), (390, 640), T((390, 330)), T((390, 640)))); n = T((388, 325)); n = (n[0], n[1] + cab); h = g * .4; cv.junta(cv.peca(CABECA if olho else CABECA_P, (388, 325), (388, 100), n, (n[0] + 225 / RAW * math.sin(h), n[1] - 225 / RAW * math.cos(h))))
    braco(cv, T((288, 385)), *bf); return cv.img()
def anda(k):
    n, l = A.ANDA[k], A.ANDA[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return din(y=(.7, .5, 0, .2)[k % 4], inc=2, bf=(-24 * c, 14), bb=(22 * c, 16), ff=(n[0] * .84 - 1.6, n[1]), fb=(l[0] * .84 + 1.8, l[1]), af=RAD(n[2]), ab=RAD(l[2]))
def corre(k):
    n, l = A.CORRE[k], A.CORRE[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return din(y=(.8, 1.4, .4, -1.4)[k % 4], inc=11, bf=(-48 * c - 4, 82), bb=(46 * c, 84), ff=(n[0] * .92 - 1.2, n[1]), fb=(l[0] * .92 + 1.4, l[1]), af=RAD(n[2]), ab=RAD(l[2]))

# ---------------------------------------------------------------- desenho inteiro -> folha
def reduz(a, cx, chao, k=RAW, dy=0):
    """leva a imagem para a folha: cx vira o meio do corpo e chao vira a linha dos pes"""
    cv = Tela(); r = A.RAW; A.RAW = k; l = cv.peca(a, (cx, chao), (cx, chao - 100), (0, dy), (0, dy - 100 / k)); A.RAW = r; cv.junta(l); return cv.img()
def parado(k):
    """o proprio desenho; so o peito sobe e desce um ponto ao respirar"""
    b = R.copy(); b[POSL] = CABECA_P[POSL] if k == 6 else b[POSL]; i = np.array(reduz(b, 388, 1040)); d = (0, 0, 0, 1, 1, 1, 1, 0)[k]
    if d: y = OY * E - round(420 / RAW * E); i[1:y] = i[0:y - 1].copy()
    return Image.fromarray(i)
POSL = np.zeros(R.shape[:2], bool); POSL[182:206, 405:434] = True; POSL[182:206, 470:482] = True
def rosto():
    i = np.zeros((H * E, W * E, 4), np.uint8); r = np.array(reduz(CABECA, 388, 1040)); ys, xs = np.nonzero(r[..., 3]); c = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; i[1:1 + c.shape[0], 5:5 + c.shape[1]] = c; i[44:] = 0; return Image.fromarray(i)

# ---------------------------------------------------------------- golpes (raw/poses)
PV = AQUI / 'raw' / 'poses'
def pano(a): return (a[..., 3] > 0) & (np.ptp(a[..., :3].astype(int), 2) < 24) & (a[..., 0] > 40) & (a[..., 0] < 112)
_c = {}
def pose(n, dx=0, dy=0, ang=0, k=1):
    """desenho inteiro da pose; o meio da roupa fica no meio do boneco e o ponto mais baixo no chao"""
    if n not in _c: a = limpa(PV / f'{n}.png'); m = a[..., 3] > 0; _c[n] = a, np.median(np.nonzero(pano(a))[1]), np.nonzero(m.sum(1) > 3)[0].max() + 1
    a, cx, ch = _c[n]; i = reduz(a, cx - dx * RAW, ch, RAW * k, dy); return A.rot(i, ang, 0) if ang else i
def poses():
    g = pose('guarda'); mi = pose('micada'); se = pose('selfie'); gi = pose('giro'); so = pose('solta'); gr = pose('grito'); er = pose('ergue'); fo = pose('foto'); pu = pose('pulo', dy=-6); d = pose('dor')
    return dict(idle=[parado(k) for k in range(8)], walk=[anda(k) for k in range(8)], run=[corre(k) for k in range(8)], mic=[g, mi, g], selfie=[g, se, se], giro=[g, gi, g], solta=[g, so, so], grito=[g, gr, gr], like=[g, er, er],
        danca=[pose('danca'), pose('danca2'), pose('danca', dy=-1.5), pose('danca2', dy=-1.5)], cadeira=[pose('cadeira')], crocs=[fo] * 4, foto=[fo], live=[pose('live'), pose('live', dy=.5)], fala=[pose('fala')], ergue=[er, pose('ergue', dy=-1)], aponta=[pose('aponta')],
        pulo=[pu, pu], caixa=[pose('caixa', dy=-6)], pisa=[pose('pisa', dy=-4)], dor=[d], voando=[A.rot(d, 55, 8)], caido=[pose('caido')], levanta=[pose('levanta', k=1.12)], vitoria=[pose('vitoria'), pose('vitoria', dy=-1)])

# ---------------------------------------------------------------- objetos da live
LW, LH, LX, LY = 84, 76, 42, 72
def objeto(n, alt, giro=0, meio=False):
    """objeto de raw/ia reduzido para alt pontos do jogo; pe no chao, ou no meio (meio=True) para girar no ar"""
    a = np.array(Image.open(AQUI / 'raw' / 'objetos' / f'{n}.png').convert('RGB')).astype(int); f = np.median(a[:6].reshape(-1, 3), 0); perto = (np.abs(a - f).sum(2) < 150).astype(np.uint8); import cv2; _, l = cv2.connectedComponents(perto); borda = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])); fora = np.isin(l, borda[borda > 0])
    mg = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    for _ in range(3): v = shift(fora, 1, 0) | shift(fora, -1, 0) | shift(fora, 0, 1) | shift(fora, 0, -1); fora |= v & (mg > 60) & (np.abs(a - f).sum(2) < 260)
    ys, xs = np.nonzero(~fora); o = np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; k = alt * E / o.shape[0]; w, h = max(1, round(o.shape[1] * k)), alt * E; q = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            b = o[int(y / k):max(int((y + 1) / k), int(y / k) + 1), int(x / k):max(int((x + 1) / k), int(x / k) + 1)].reshape(-1, 4); u = b[b[:, 3] > 0]
            if len(u) * 2 >= len(b): c = u[:, :3].astype(int); q[y, x] = (*u[np.abs(c - np.median(c, 0)).sum(1).argmin()][:3], 255)
    im = Image.fromarray(q); im = im.rotate(-giro, Image.NEAREST, expand=True) if giro else im; c = Image.new('RGBA', (LW * E, LH * E)); c.paste(im, (LX * E - im.width // 2, (LY * E - im.height // 2) if meio else LY * E - im.height), im); return c
ROS, AZ, OURO, AM = ((168, 24, 70), (255, 72, 120), (255, 176, 200)), ((20, 90, 170), (60, 160, 250), (180, 226, 255)), ((190, 120, 16), (255, 204, 60), (255, 244, 170)), ((190, 130, 10), (255, 214, 70), (255, 246, 180)); PATA = ((60, 40, 70), (96, 70, 110), (140, 110, 150))
def emote(tipo, k=0):
    """emote do chat com pernas: corre na raid e sobe como reacao"""
    cv = Cv(LW * E, LH * E, LX * E, LY * E); pa, pb = [((-5, -2), (5, 0)), ((-2, -3), (2, 0)), ((5, -2), (-5, 0)), ((2, -3), (-2, 0))][k % 4]; y = (0, -1, 0, -1)[k % 4]
    for px, py in (pa, pb): cv.limb((px * .5, -8 + y), (px, py - 1), 1.3, 1.5, PATA); cv.px(px - 1, py - 2, OUT, 4, 2)
    if tipo == 'coracao': cv.stamp(cv.m_limb((-4, -20 + y), (0, -12 + y), 5.2, 3) | cv.m_limb((4, -20 + y), (0, -12 + y), 5.2, 3), ROS)
    elif tipo == 'joinha': cv.stamp(cv.m_limb((-3, -15 + y), (4, -15 + y), 5.4, 5.4) | cv.m_limb((-2, -18 + y), (0, -27 + y), 2.8, 2.6), AZ)
    elif tipo == 'estrela': cv.poly([(r * math.sin(i * math.pi / 5), -17 + y - r * math.cos(i * math.pi / 5)) for i in range(10) for r in ((11, 5)[i % 2],)], OURO)
    else: cv.ell((0, -17 + y), 9.5, 9.5, AM)
    olho = -18 if tipo != 'joinha' else -15
    if tipo == 'risada':
        for sx in (-6, 2): cv.px(sx, olho - 2 + y, OUT, 4, 1); cv.px(sx, olho - 1 + y, OUT, 1, 1); cv.px(sx + 3, olho - 1 + y, OUT, 1, 1)
        cv.px(-5, olho + 3 + y, OUT, 10, 4); cv.px(-4, olho + 3 + y, (255, 255, 255), 8, 1); cv.px(-8, olho + 1 + y, (90, 190, 255), 2, 4); cv.px(6, olho + 1 + y, (90, 190, 255), 2, 4)
    else:
        for sx in (-3, 2): cv.px(sx, olho - 1 + y, OUT, 2, 3)
        cv.px(-2, olho + 4 + y, OUT, 5, 1)
    return cv.img()
def nota():
    cv = Cv(LW * E, LH * E, LX * E, LY * E); cv.px(3, -22, (255, 255, 255), 2, 14); cv.px(5, -22, (255, 255, 255), 4, 3); cv.px(8, -19, (255, 255, 255), 2, 4); cv.ell((1, -8), 4, 3, ((120, 70, 200), (169, 112, 255), (226, 200, 255))); return cv.img()
def anims_live():
    r = {n: [emote(n, k) for k in range(4)] for n in ('coracao', 'joinha', 'estrela', 'risada')}; r['nota'] = [nota()]
    r |= dict(cadeira=[objeto('o_cadeira', 44)], placa=[objeto('o_placa', 66)], jointao=[objeto('o_jointao', 44)], caixa=[objeto('o_caixa', 20)], presente=[objeto('o_presente', 20)], mic=[objeto('o_mic', 14, g, True) for g in range(0, 360, 45)]); return r

# ---------------------------------------------------------------- icones (entram no fim da folha obj do jogo)
def icone(f, base=True):
    cv = Cv(48 * E, 48 * E, 24 * E, 44 * E)
    if base: cv.ell((0, -26 / 2 * E), 14 * E, 14 * E, ((40, 26, 70), (60, 40, 100), (110, 84, 170)), ol=(255, 214, 90))
    f(cv); return cv.img()
def i_mic(cv): cv.limb((-9, -14), (2, -27), 3, 4, ((190, 120, 16), (250, 196, 50), (255, 240, 150))); cv.ell((6, -32), 7, 7, ((200, 130, 20), (255, 214, 90), (255, 248, 200))); [cv.px(2 + k * 3, -34 + j * 3, (190, 120, 16)) for k in range(4) for j in range(3)]
def cel(cv, x=0, y=-26): cv.poly([(x - 7, y - 12), (x + 7, y - 12), (x + 7, y + 12), (x - 7, y + 12)], ((20, 20, 30), (46, 46, 62), (110, 110, 140))); cv.px(x - 5, y - 9, (90, 60, 150), 10, 17); cv.ell((x, y - 1), 3.5, 3.5, ((120, 120, 150), (210, 220, 240), (255, 255, 255))); cv.px(x - 1, y - 2, OUT, 3, 3)
def i_flash(cv):
    for a in range(0, 360, 45): cv.line([(14 * math.cos(math.radians(a)), -26 + 14 * math.sin(math.radians(a))), (20 * math.cos(math.radians(a)), -26 + 20 * math.sin(math.radians(a)))], (255, 244, 170))
    cel(cv)
def i_fibra(cv):
    cv.poly([(-13, -20), (13, -20), (13, -12), (-13, -12)], ((40, 40, 60), (80, 80, 110), (150, 150, 190))); [cv.px(-9 + k * 5, -17, c, 2, 2) for k, c in enumerate(((60, 220, 100), (60, 220, 100), (255, 214, 90)))]
    for r in (6, 11, 16):
        for a in range(-55, 56, 5): cv.px(r * math.sin(math.radians(a)), -20 - r * math.cos(math.radians(a)), (90, 208, 255), 2, 2)
def i_cel(cv): cel(cv, 0, -40)
def i_oculos(cv):
    for x in (-8, 8): cv.ell((x, -40), 7, 6, ((20, 18, 26), (40, 36, 50), (90, 84, 110))); cv.px(x - 4, -43, (255, 60, 50) if x > 0 else (150, 170, 190), 8, 6)
    cv.px(-2, -42, OUT, 4, 2); cv.px(6, -42, (255, 230, 220), 3, 2)
ICONES = dict(oculos=(i_oculos, False), micouro=(i_mic, True), flashpro=(i_flash, True), fibra=(i_fibra, True), celular=(i_cel, False))

# ---------------------------------------------------------------- folhas
def folha(nome, an, w, h, ox, oy, cols):
    q = [(a, f) for a, fs in an.items() for f in fs]; im = Image.new('RGBA', (cols * w * E, -(-len(q) // cols) * h * E)); idx = {}
    for i, (a, f) in enumerate(q): im.paste(f, (i % cols * w * E, i // cols * h * E)); idx.setdefault(a, []).append(i)
    im.save(SAI / f'{nome}.png', optimize=True); (SAI / f'{nome}.json').write_text(json.dumps(dict(w=w, h=h, ox=ox, oy=oy, e=E, cols=cols, anims=idx)), encoding='utf8'); return im
def inteiro(n, alt):
    """costas (final) e mesa (introducao): um quadro so"""
    a = limpa(AQUI / 'raw' / 'poses' / f'{n}.png'); ys, xs = np.nonzero(a[..., 3])
    if n == 'mesa': c = a[..., :3].astype(float); m = (a[..., 3] > 0) & (c[..., 0] > 38) & (c[..., 0] < 150) & (c[..., 2] < c[..., 0] * .72) & (np.indices(m0 := a.shape[:2])[1] > (xs.min() + xs.max()) / 2) & (np.indices(m0)[0] > ys.min() + (ys.max() - ys.min()) * .48); v = c[..., 0][m]; a[m, 0], a[m, 1], a[m, 2] = v * .95, v * .6, v * .42      # madeira marrom, como a dos outros
    r = A.RAW; A.RAW = 1; cv = Tela(); esc = (ys.max() + 1 - ys.min()) / alt; A.RAW = r; i = reduz(a, (xs.min() + xs.max()) / 2, ys.max() + 1, esc); return i
if __name__ == '__main__':
    sys.path.insert(0, str(AQUI.parent / 'gepetto')); from padrao import acaba
    def fecha(f): a = np.pad(np.array(f), ((3, 3), (3, 3), (0, 0))); return Image.fromarray(acaba(a, chapa=True)[3:-3, 3:-3])
    an = poses(); an['rosto'] = [rosto()]; feito = {}; an = {n: [feito.setdefault(id(i), None) or feito.update({id(i): fecha(i)}) or feito[id(i)] for i in l] for n, l in an.items()}
    folhas = dict(dino=(an, W, H, OX, OY, 8), live=({n: [fecha(i) for i in l] for n, l in anims_live().items()}, LW, LH, LX, LY, 8), costas_dino=(dict(idle=[fecha(inteiro('costas', 67))]), W, H, OX, OY, 1), mesa_dino=(dict(idle=[fecha(inteiro('mesa', 60))]), W, H, OX, OY, 1))
    meta = {}
    for n, (a, w, h, ox, oy, c) in folhas.items(): folha(n, a, w, h, ox, oy, c); meta[n] = json.loads((SAI / f'{n}.json').read_text(encoding='utf8'))
    jogo = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if jogo:      # instala no jogo: imagens, icones no fim da folha obj e assets/dino.js
        import re, shutil
        t = (jogo / 'sprites.js').read_text(encoding='utf8'); m = re.search(r'SPRITES\s*=\s*', t); ob = json.JSONDecoder().raw_decode(t[m.end():])[0]['obj']; n = max(max(l) for l in ob['anims'].values()) + 1; c, q = ob['cols'], 48 * E; base = Image.open(jogo / 'obj.png').convert('RGBA'); tot = n + len(ICONES); novo = Image.new('RGBA', (c * q, -(-tot // c) * q)); novo.paste(base.crop((0, 0, c * q, min(base.height, -(-n // c) * q))), (0, 0)); extra = {}
        for k, (nome, (f, b)) in enumerate(ICONES.items()): i = n + k; novo.paste(Image.new('RGBA', (q, q)), (i % c * q, i // c * q)); novo.paste(fecha(icone(f, b)), (i % c * q, i // c * q)); extra[nome] = [i]
        novo.save(jogo / 'obj.png', optimize=True); [shutil.copy(SAI / f'{n}.png', jogo) for n in folhas]
        (jogo / 'dino.js').write_text('// gerado por ferramentas/fontes/dino/animar_dino.py\nObject.assign(SPRITES, ' + json.dumps(meta) + ');\nObject.assign(SPRITES.obj.anims, ' + json.dumps(extra) + ');\n', encoding='utf8')
    print('ok', {n: Image.open(SAI / f'{n}.png').size for n in folhas})
