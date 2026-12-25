"""Monta a folha do Breno e dos mini agentes para o jogo.
Uso: python animar_breno.py      (precisa de Pillow e NumPy; grava em out/)
raw/ref1.png e o desenho oficial, feito da foto (gerar_ia.py). Parado, andando e correndo: pecas recortadas dele, como no Cassio.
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
CAMISA = (100, 152, 140); JEANS = (62, 64, 88)

# ---------------------------------------------------------------- recorte
def limpa(p):
    """tira o fundo magenta, inclusive o que vazou no contorno"""
    im = Image.open(p).convert('RGB'); a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mg = np.minimum(r, b) - g; fora = (mg > 70) & (np.minimum(r, b) > 110)
    for _ in range(3): v = shift(fora, 1, 0) | shift(fora, -1, 0) | shift(fora, 0, 1) | shift(fora, 0, -1); fora |= v & (mg > 34)
    o = np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8); v = fora.copy()
    for _ in range(4): v = shift(v, 1, 0) | shift(v, -1, 0) | shift(v, 0, 1) | shift(v, 0, -1)
    o[v & ~fora & (mg > 8), :3] = OUT
    az = (b > r + 45) & (b > g + 25) & (b > 85) & ~fora; cy, cx = np.nonzero((r > 222) & (g > 205) & (b > 165) & (b < 236)); q = np.percentile(cy, (4, 60)), np.percentile(cx, (4, 80)); m = np.zeros_like(az); m[max(0, int(q[0][0]) - 40):int(q[0][1]) + 150, max(0, int(q[1][0]) - 40):int(q[1][1]) + 120] = True; az &= m      # aro dos oculos: engrossa um pouco para nao sumir na reducao
    for d in (1, 2): v = shift(az, d, 0) | shift(az, 0, d); o[v & ~az & ~fora, :3] = (36, 58, 130)
    o[az, :3] = (36, 58, 130); o[fora] = 0; return o
R = limpa(AQUI / 'raw' / 'ref1.png')
def corta(*pols, src=None, menos=()):
    m = Image.new('L', (768, 1088)); d = ImageDraw.Draw(m)
    for p in pols: d.polygon(p, fill=255)
    for p in menos: d.polygon(p, fill=0)
    o = (R if src is None else src).copy(); o[np.array(m) == 0] = 0; return o
def pinta(a, pol, c): i = Image.fromarray(a); ImageDraw.Draw(i).polygon(pol, fill=(*c, 255)); return np.array(i)
escuro = A.escuro; VAZIO = np.zeros_like(R)
POL_CAB = [(200, 20), (560, 20), (560, 330), (470, 322), (432, 328), (425, 343), (385, 338), (350, 322), (338, 300), (300, 272), (200, 272)]
CABECA = corta(POL_CAB)
def pisca(a):
    a = a.copy()
    for x0, x1 in ((405, 434), (470, 482)): a[182:206, x0:x1] = (244, 172, 120, 255); a[192:200, x0:x1] = (60, 36, 34, 255)
    return a
CABECA_P = pisca(CABECA)
POL_MANGA = [(330, 335), (262, 338), (222, 400), (222, 476), (322, 478), (340, 440), (341, 402), (334, 372)]
MANGA = por(corta([(228, 440), (318, 440), (318, 560), (228, 560)]), corta(POL_MANGA)); ANTE = corta([(226, 520), (314, 520), (318, 624), (354, 634), (356, 720), (250, 720)])
def sem_jeans(a): a = a.copy(); a[(a[..., 2].astype(int) > a[..., 0].astype(int) + 6) & (a[..., 1] < 100)] = 0; return a
ANTE = sem_jeans(ANTE)
TRONCO = pinta(VAZIO, [(335, 318), (292, 342), (292, 420), (300, 630), (345, 640), (400, 400), (400, 330)], tuple(int(v * .8) for v in CAMISA))
_t = corta([(330, 318), (425, 343), (470, 322), (490, 380), (474, 380), (478, 456), (512, 520), (508, 600), (482, 645), (330, 645), (306, 600), (306, 480), (322, 478), (340, 440), (341, 402), (330, 372)], [(330, 300), (440, 300), (440, 345), (330, 345)]); TRONCO[_t[..., 3] > 0] = _t[_t[..., 3] > 0]
TRONCO[(np.arange(1088)[:, None] > 400) & (TRONCO[..., 0].astype(int) > TRONCO[..., 1].astype(int) + 25)] = 0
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
    n = cv.peca(escuro(ANTE, f), (272, 535), (302, 660), j, m); cv.disco(n, j, 2.1, tuple(int(v * f) for v in (244, 172, 120))); l = cv.peca(escuro(MANGA, f), (288, 385), (272, 535), o, j); cv.junta(por(n, l))
def bre(y=0, inc=0, x=0, bf=(0, 4), bb=(0, 4), ff=(-2.6, 0), fb=(3, 0), af=0, ab=0, cab=0, olho=1):
    cv = Tela(); hip = (0, -23.2 + y); g = RAD(inc); T = lambda p: (hip[0] + ((p[0] - 390) * math.cos(g) - (p[1] - 650) * math.sin(g)) / RAW, hip[1] + ((p[0] - 390) * math.sin(g) + (p[1] - 650) * math.cos(g)) / RAW)
    braco(cv, T((470, 385)), *bb, True); perna(cv, (hip[0] + 3, hip[1]), fb, ab, True); perna(cv, (hip[0] - 2.6, hip[1] + .3), ff, af)
    cv.junta(cv.peca(TRONCO, (390, 330), (390, 640), T((390, 330)), T((390, 640)))); n = T((388, 325)); n = (n[0], n[1] + cab); h = g * .4; cv.junta(cv.peca(CABECA if olho else CABECA_P, (388, 325), (388, 100), n, (n[0] + 225 / RAW * math.sin(h), n[1] - 225 / RAW * math.cos(h))))
    braco(cv, T((288, 385)), *bf); return cv.img()
def anda(k):
    n, l = A.ANDA[k], A.ANDA[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return bre(y=(.7, .5, 0, .2)[k % 4], inc=2, bf=(-24 * c, 14), bb=(22 * c, 16), ff=(n[0] * .84 - 1.6, n[1]), fb=(l[0] * .84 + 1.8, l[1]), af=RAD(n[2]), ab=RAD(l[2]))
def corre(k):
    n, l = A.CORRE[k], A.CORRE[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return bre(y=(.8, 1.4, .4, -1.4)[k % 4], inc=11, bf=(-48 * c - 4, 82), bb=(46 * c, 84), ff=(n[0] * .92 - 1.2, n[1]), fb=(l[0] * .92 + 1.4, l[1]), af=RAD(n[2]), ab=RAD(l[2]))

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
CREME = lambda a: ((a[..., 3] > 0) & (a[..., 0] > 222) & (a[..., 1] > 205) & (a[..., 2] > 170) & (a[..., 2] < 238)); PV = AQUI / 'raw' / 'poses'
def camisa(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (a[..., 3] > 0) & (g > r + 25) & (g > 90) & (b > r + 10)
def calca(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (a[..., 3] > 0) & (b > r + 8) & (b >= g + 4) & (b > 45) & (g < 100) & ~((r == 36) & (g == 58))
def igual(a):
    """mesma cor de camisa e de calca do desenho oficial"""
    o = a.astype(float)
    for f in (camisa, calca): m, n = f(a), f(R); o[m, :3] *= np.median(R[n][:, :3], 0) / np.median(a[m][:, :3], 0)
    return np.clip(o, 0, 255).astype(np.uint8)
_c = {}
def pose(n, dx=0, dy=0, ang=0, k=1):
    """desenho inteiro da pose; o meio da camisa fica no meio do boneco e o ponto mais baixo no chao"""
    if n not in _c: a = igual(limpa(PV / f'{n}.png')); m = a[..., 3] > 0; _c[n] = a, np.nonzero(camisa(a))[1].mean(), np.nonzero(m.sum(1) > 3)[0].max() + 1
    a, cx, ch = _c[n]; i = reduz(a, cx - dx * RAW, ch, RAW * k, dy); return A.rot(i, ang, 0) if ang else i
def poses():
    g = pose('guarda'); so = pose('soco'); ba = bre(y=.6, inc=-17, bf=(-52, 24), bb=(-44, 24), ff=(-10, 0), fb=(3, 0), cab=.4); b0 = bre(y=1.4, inc=9, bf=(-30, 40), bb=(-20, 40), ff=(-6, 0), fb=(4, 0)); co = pose('comando'); to = pose('todos'); er = pose('ergue'); jo = pose('joga', k=1.24); pu = pose('pulo', dy=-6); d = pose('dor')
    return dict(idle=[parado(k) for k in range(8)], walk=[anda(k) for k in range(8)], run=[corre(k) for k in range(8)], soco=[g, so, g], barriga=[b0, ba, ba], comando=[g, co, co], todos=[er, to, to], crocs=[g, jo, jo, g],
        ombrada=[pose('ombrada', k=1.1)], toboga=[pose('pancada', ang=-14), pose('pancada', ang=-10)], pulo=[pu, pu], chuva=[pose('chuva', dy=-6)], pancada=[pose('pancada', dy=-8)], chama=[pose('chama'), pose('chama', dy=.5)], ergue=[er, pose('ergue', dy=.5)],
        dor=[d], voando=[A.rot(d, 55, 8)], caido=[pose('caido')], levanta=[pose('levanta', k=1.12)], lanca=[jo, er, er], vitoria=[pose('vitoria'), pose('vitoria', dy=-1)])

# ---------------------------------------------------------------- mini agentes (robozinhos com tela no rosto)
AW, AH, AX, AY = 32, 34, 16, 30
CORES = [((24, 120, 70), (52, 208, 120), (170, 255, 200)), ((176, 96, 16), (255, 172, 48), (255, 226, 150)), ((24, 104, 156), (64, 190, 250), (190, 240, 255))]
BRANCO, CINZA = ((150, 156, 172), (214, 220, 230), (250, 252, 255)), ((60, 62, 78), (96, 100, 120), (140, 146, 168))
def agente(cor, y=0, pes=((-4, 0), (4, 0)), maos=((-9, -9), (9, -9)), olho='.', inc=0):
    """coordenadas em pontos da folha; pes no y = 0; ~15 pontos do jogo de altura"""
    cv = Cv(AW * E, AH * E, AX * E, AY * E); c = CORES[cor]
    for px, py in pes: cv.limb((px * .8, -7 + y), (px, py - 2), 1.6, 1.8, CINZA); cv.limb((px - 1, py - 1), (px + 2, py - 1), 1.4, 1.4, c)
    for mx, my in maos: cv.limb((math.copysign(6, mx), -11 + y), (mx, my + y), 1.4, 1.4, CINZA); cv.ell((mx, my + y), 2, 2, c)
    cv.stamp(cv.m_limb((-3 + inc, -10 + y), (3 + inc, -10 + y), 4.6, 4.6), c)
    x = inc * 2; cv.limb((x, -26 + y), (x - inc, -31 + y), .8, .8, CINZA); cv.ell((x - inc, -32 + y), 1.8, 1.8, c)
    cv.stamp(cv.m_limb((x - 4, -20 + y), (x + 4, -20 + y), 6.8, 6.8), BRANCO, sh=2, hl=2)
    m = cv.m_limb((x - 1.5, -20 + y), (x + 5, -20 + y), 4.2, 4.2); cv.paint(m, (18, 22, 34)); t = lambda a, b, w=1, h=1: cv.px(x + a, -20 + b + y, c[2], w, h)
    if olho == '.': t(-1, -2, 2, 4); t(5, -2, 2, 4)
    elif olho == '>': [t(-2 + k, -2 + k) or t(-2 + k, 2 - k) for k in range(3)]; [t(4 + k, -2 + k) or t(4 + k, 2 - k) for k in range(3)]
    elif olho == '-': t(-2, 0, 3, 1); t(4, 0, 3, 1)
    elif olho == '^': [t(-2 + k, abs(k - 1) - 1) for k in range(3)]; [t(4 + k, abs(k - 1) - 1) for k in range(3)]
    return cv.img()
def anims_agente():
    r = {}
    for c in range(3):
        r[f'idle{c}'] = [agente(c, y=d, olho=o) for d, o in ((0, '.'), (0, '.'), (1, '.'), (1, '-'))]
        r[f'run{c}'] = [agente(c, y=d, pes=p, maos=m, olho='.', inc=1) for d, p, m in ((0, ((-7, -2), (7, 0)), ((-9, -12), (9, -7))), (-1, ((-2, -4), (2, 0)), ((-9, -9), (9, -9))), (0, ((7, -2), (-7, 0)), ((-9, -7), (9, -12))), (-1, ((2, -4), (-2, 0)), ((-9, -9), (9, -9))))]
        r[f'voa{c}'] = [agente(c, pes=((-9, -5), (-7, -1)), maos=((8, -16), (12, -13)), olho='>', inc=2), agente(c, pes=((-9, -3), (-7, -5)), maos=((8, -14), (12, -15)), olho='>', inc=2)]
        r[f'gruda{c}'] = [agente(c, pes=((3, -4), (6, -2)), maos=((8, -18), (9, -11)), olho='>', inc=1), agente(c, y=1, pes=((3, -3), (6, -1)), maos=((9, -17), (8, -12)), olho='>', inc=1)]
        r[f'mira{c}'] = [agente(c, maos=((10, -13), (12, -11)), pes=((-5, 0), (5, 0)), olho='-'), agente(c, y=1, maos=((8, -13), (10, -11)), pes=((-5, 0), (5, 0)), olho='>')]
        r[f'festa{c}'] = [agente(c, y=d, maos=((-9, -22), (9, -22)), pes=((-4, d), (4, d)), olho='^') for d in (0, -3)]
    return r
def folha(nome, an, w, h, ox, oy, cols):
    q = [(a, f) for a, fs in an.items() for f in fs]; im = Image.new('RGBA', (cols * w * E, -(-len(q) // cols) * h * E)); idx = {}
    for i, (a, f) in enumerate(q): im.paste(f, (i % cols * w * E, i // cols * h * E)); idx.setdefault(a, []).append(i)
    im.save(SAI / f'{nome}.png', optimize=True); (SAI / f'{nome}.json').write_text(json.dumps(dict(w=w, h=h, ox=ox, oy=oy, e=E, cols=cols, anims=idx)), encoding='utf8'); return im
def verde(i):
    """escurece a camisa para o verde da foto"""
    a = np.array(i); r, g, b = (a[..., k].astype(int) for k in range(3)); m = (a[..., 3] > 0) & (g > r + 14) & (b > r + 6) & (g >= b); a[m, :3] = (a[m, :3] * np.array([.66, .76, .73])).astype(np.uint8); return Image.fromarray(a)
if __name__ == '__main__':
    an = poses(); an['rosto'] = [rosto()]; an = {n: [verde(i) for i in l] for n, l in an.items()}; im = folha('breno_jogo', an, W, H, OX, OY, 8); ag = anims_agente(); i2 = folha('agente_jogo', ag, AW, AH, AX, AY, 12)
    gif = []
    for k in range(24):
        g = Image.new('RGB', (3 * W * E, H * E), (112, 104, 126))
        for n, (a, v) in enumerate((('idle', k // 2), ('walk', k), ('run', k))):
            f = an[a][v % 8]; g.paste(f, (n * W * E, 0), f); b = ag[('idle' if n == 0 else 'run') + str(n)]; f = b[v % 4]; g.paste(f, (n * W * E + 20, (OY - AY) * E), f)
        gif.append(g.resize((g.width * 2, g.height * 2), 0))
    gif[0].save(SAI / 'breno_animacao.gif', save_all=True, append_images=gif[1:], duration=90, loop=0); print('ok', im.size, i2.size)
