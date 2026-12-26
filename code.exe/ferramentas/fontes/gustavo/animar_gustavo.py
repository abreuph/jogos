"""Monta a folha do Gustavo, os objetos do triatlo e os icones dele.
Uso: python animar_gustavo.py [pasta assets do jogo]      (precisa de Pillow e NumPy; grava em out/)
raw/ref1.png e o desenho oficial, feito da foto (base.py, ajuste.py). Parado, andando e correndo: pecas recortadas dele, como no Dino e no Cassio.
Golpes: poses de raw/poses/, feitas do mesmo desenho por gerar_poses.py."""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
AQUI = Path(__file__).resolve().parent; SAI = AQUI / 'out'; SAI.mkdir(exist_ok=True); sys.path.insert(0, str(AQUI.parent / 'dino'))
import animar_dino as D
A = D.A; ALTURA = 60; RAW = 1015 / ALTURA; A.RAW = RAW; D.RAW = RAW; D.AQUI = AQUI; D.SAI = SAI; D.gorro = lambda a, k=0: a
E, W, H, OX, OY, OUT, Tela, por, RAD, escuro = A.E, A.W, A.H, A.OX, A.OY, A.OUT, A.Tela, A.por, A.RAD, A.escuro
AZUL = (30, 140, 236); PRETO = (52, 50, 60); PELE = (250, 196, 140); CX, CHAO = 392, 1050

# ---------------------------------------------------------------- recorte
R = D.limpa(AQUI / 'raw' / 'ref1.png'); VAZIO = np.zeros_like(R)
def corta(*pols, src=None, menos=()):
    m = Image.new('L', (768, 1088)); d = ImageDraw.Draw(m)
    for p in pols: d.polygon(p, fill=255)
    for p in menos: d.polygon(p, fill=0)
    o = (R if src is None else src).copy(); o[np.array(m) == 0] = 0; return o
CABECA = corta([(240, 20), (560, 20), (560, 300), (440, 300), (444, 340), (400, 340), (372, 322), (336, 300), (240, 300)])
def pisca(a):
    a = a.copy()
    for x0, x1 in ((404, 440), (464, 480)): a[178:204, x0:x1] = (*PELE, 255); a[190:197, x0:x1] = (60, 36, 34, 255)
    return a
CABECA_P = pisca(CABECA)
MANGA = corta([(300, 314), (332, 320), (354, 365), (352, 405), (334, 428), (318, 470), (311, 528), (225, 528), (226, 400), (250, 336)]); MANGA[(MANGA[..., 2].astype(int) > MANGA[..., 0].astype(int) + 60)] = 0
ANTE = corta([(225, 490), (310, 490), (318, 612), (354, 650), (354, 722), (250, 722)])
TRONCO = D.pinta(VAZIO, [(340, 320), (300, 345), (300, 420), (318, 600), (400, 602), (420, 400), (410, 330)], tuple(int(v * .78) for v in AZUL))
_t = corta([(330, 296), (425, 306), (470, 330), (486, 400), (486, 470), (482, 560), (490, 604), (312, 604), (318, 560), (308, 500), (330, 430), (352, 405), (354, 365), (334, 322)]); TRONCO[_t[..., 3] > 0] = _t[_t[..., 3] > 0]
_p = corta([(284, 590), (424, 590), (412, 720), (384, 830), (374, 985), (284, 985)]); _p[590:732, 285:420] = np.where(_p[734, 285:420, 3:] > 0, _p[734, 285:420], (*PRETO, 255))
COXA, CANELA = corta([(312, 612), (340, 598), (376, 598), (404, 612), (416, 645), (410, 720), (396, 850), (284, 850), (284, 660)], src=_p), corta([(284, 785), (400, 785), (380, 978), (284, 985)], src=_p)
TENIS = corta([(284, 968), (330, 966), (372, 952), (440, 975), (440, 1060), (284, 1060)], menos=[[(388, 940), (445, 940), (445, 1004), (428, 1000), (405, 980), (388, 964)]])
_l = corta([(414, 640), (500, 590), (490, 800), (470, 938), (384, 960), (384, 850)]); _l[590:690, 412:486] = np.where(_l[692, 412:486, 3:] > 0, _l[692, 412:486], (*PRETO, 255))
COXA_L, CANELA_L = escuro(corta([(424, 606), (446, 598), (470, 606), (488, 640), (500, 840), (370, 840), (410, 650)], src=_l), .84), escuro(corta([(370, 775), (500, 775), (480, 936), (384, 960)], src=_l), .84); TENIS_L = escuro(corta([(380, 944), (440, 934), (456, 918), (532, 930), (532, 1016), (380, 1016)], menos=[[(372, 966), (400, 970), (428, 992), (436, 1020), (372, 1020)]]), .92)

# ---------------------------------------------------------------- corpo articulado (medidas do desenho)
C1, C2, PE, QUADRIL = 10.2, 9.2, 4.6, 25
def perna(cv, q, pe, ang, longe=False):
    s, co = math.sin(ang), math.cos(ang); alvo = (pe[0], pe[1] - PE); d = math.hypot(alvo[0] - q[0], alvo[1] - q[1]); k = min(1.16, max(1, d / (C1 + C2 - .05))); j, p = D.ik(q, alvo, C1 * k, C2 * k, -1)
    a, b, c, x = (COXA_L, CANELA_L, TENIS_L, ((446, 640), (430, 800), (424, 930), (424, 1002))) if longe else (COXA, CANELA, TENIS, ((348, 640), (340, 815), (334, 968), (334, 1044)))
    l = cv.peca(a, x[0], x[1], q, j); m = cv.peca(b, x[1], x[2], j, p); t = cv.peca(c, x[2], x[3], p, (p[0] - s * PE, p[1] + co * PE)); l = por(m, l); cv.disco(l, j, 2.3, tuple(int(v * (.84 if longe else 1)) for v in PRETO)); cv.junta(por(t, l))
def braco(cv, o, a1, a2, longe=False):
    """a1 = giro do braco no ombro, a2 = dobra do cotovelo (graus, positivo = para a frente)"""
    f = .84 if longe else 1; a, b = RAD(a1), RAD(a1 + a2); j = (o[0] + 8.9 * math.sin(a), o[1] + 8.9 * math.cos(a)); m = (j[0] + 7.4 * math.sin(b), j[1] + 7.4 * math.cos(b))
    n = cv.peca(escuro(ANTE, f), (270, 510), (296, 636), j, m); cv.disco(n, j, 2.2, tuple(int(v * f) for v in PELE)); l = cv.peca(escuro(MANGA, f), (300, 365), (270, 510), o, j); cv.junta(por(n, l))
def gus(y=0, inc=0, x=0, bf=(0, 4), bb=(0, 4), ff=(-2.6, 0), fb=(3, 0), af=0, ab=0, cab=0, olho=1):
    cv = Tela(); hip = (x, -QUADRIL + y); g = RAD(inc); T = lambda p: (hip[0] + ((p[0] - 396) * math.cos(g) - (p[1] - 626) * math.sin(g)) / RAW, hip[1] + ((p[0] - 396) * math.sin(g) + (p[1] - 626) * math.cos(g)) / RAW)
    braco(cv, T((472, 372)), *bb, True); perna(cv, (hip[0] + 3, hip[1]), fb, ab, True); perna(cv, (hip[0] - 2.8, hip[1] + .3), ff, af)
    cv.junta(cv.peca(TRONCO, (396, 320), (396, 600), T((396, 320)), T((396, 600)))); n = T((394, 322)); n = (n[0], n[1] + cab); h = g * .4; cv.junta(cv.peca(CABECA if olho else CABECA_P, (394, 322), (394, 100), n, (n[0] + 222 / RAW * math.sin(h), n[1] - 222 / RAW * math.cos(h))))
    braco(cv, T((300, 366)), *bf); return cv.img()
def anda(k):
    n, l = A.ANDA[k], A.ANDA[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return gus(y=(.7, .5, 0, .2)[k % 4], inc=3, bf=(-26 * c, 24), bb=(24 * c, 26), ff=(n[0] * .9 - 1.6, n[1]), fb=(l[0] * .9 + 1.8, l[1]), af=RAD(n[2]), ab=RAD(l[2]))
def corre(k):
    """corrida de atleta: passada maior, tronco inclinado, cotovelos a 90 graus"""
    n, l = A.CORRE[k], A.CORRE[(k + 4) % 8]; c = math.cos(k * math.pi / 4)
    return gus(y=(.6, 1.2, .2, -2)[k % 4], inc=14, bf=(-58 * c - 6, 92), bb=(56 * c, 94), ff=(n[0] * 1.08 - 1.2, n[1] * 1.1), fb=(l[0] * 1.08 + 1.4, l[1] * 1.1), af=RAD(n[2]), ab=RAD(l[2]))

# ---------------------------------------------------------------- desenho inteiro -> folha
def reduz(a, cx, chao, k=RAW, dy=0): return D.reduz(a, cx, chao, k, dy)
OLHO = np.zeros(R.shape[:2], bool); OLHO[178:204, 404:440] = True; OLHO[178:204, 464:480] = True
def parado(k):
    """o proprio desenho; so o peito sobe e desce um ponto ao respirar"""
    b = R.copy()
    if k == 6: b[OLHO] = CABECA_P[OLHO]
    i = np.array(reduz(b, CX, CHAO)); d = (0, 0, 0, 1, 1, 1, 1, 0)[k]
    if d: y = OY * E - round(440 / RAW * E); i[1:y] = i[0:y - 1].copy()
    return Image.fromarray(i)
def rosto():
    i = np.zeros((H * E, W * E, 4), np.uint8); r = np.array(reduz(CABECA, CX, CHAO)); ys, xs = np.nonzero(r[..., 3]); c = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; i[2:2 + c.shape[0], 8:8 + c.shape[1]] = c; i[44:] = 0; return Image.fromarray(i)

# ---------------------------------------------------------------- golpes (raw/poses)
def camisa(a): return (a[..., 3] > 0) & (a[..., 2] > 150) & (a[..., 0] < 100)
_c = {}
# quanto o desenho saiu maior que o oficial, medido pela cabeca: ninguem cresce no meio do golpe
ESCALA = dict(largada=1.18, crawl2=1.12, borbo2=1.08)
def pose(n, dx=0, dy=0, ang=0, k=1, meio=False):
    """desenho inteiro da pose; o meio da camisa (ou do desenho todo) fica no meio do boneco e o ponto mais baixo no chao"""
    if n not in _c: a = D.limpa(AQUI / 'raw' / 'poses' / f'{n}.png'); m = a[..., 3] > 0; _c[n] = a, np.median(np.nonzero(camisa(a))[1]), np.nonzero(m.sum(1) > 3)[0].max() + 1
    a, cx, ch = _c[n]; k *= ESCALA.get(n, 1)
    if meio: xs = np.nonzero((a[..., 3] > 0).sum(0) > 3)[0]; cx = (xs.min() + xs.max()) / 2
    i = reduz(a, cx - dx * RAW, ch, RAW * k, dy); return A.rot(i, ang, 0) if ang else i
def poses():
    g = pose('guarda'); so = pose('soco'); c1, c2 = pose('crawl'), pose('crawl2'); bo, b2 = pose('borboleta'), pose('borbo2'); jo = pose('joelho'); ch = pose('chute'); te = pose('tesoura', dy=-3); la = pose('largada', meio=True); sp = pose('sprint', dy=-3); sp2 = pose('sprint', dy=-5)
    bi = [pose('bike', meio=True, k=.88), pose('bike', meio=True, k=.88, dy=-1)]; ga = pose('garrafa'); pu = pose('pulo', dy=-6); d = pose('dor'); er = pose('ergue')
    return dict(idle=[parado(k) for k in range(8)], walk=[anda(k) for k in range(8)], run=[corre(k) for k in range(8)], soco=[g, so, g], crawl=[c1, c2, c2], bracada=[c1, c2, c1, c2, c1, c2, c2], borbo=[bo, b2, b2], joelho=[g, jo, jo], chute=[jo, ch, jo], serra=[jo, ch, jo, te, jo, ch, jo, te],
        largada=[la], sprint=[sp, sp2], tiro=[la, sp, g], bike=bi, garrafa=[g, ga, ga], crocs=[g, c1, ga, ga], mergulho=[pose('mergulho', meio=True, dy=-20)], nado=[pose('nado', meio=True, dy=-8), pose('nado2', meio=True, dy=-8)], pulo=[pu, pu], bomba=[pose('bomba', meio=True, dy=-6)], giro=[pose('giro_f', meio=True), pose('giro_l', meio=True), pose('giro_c', meio=True)], ergue=[er],
        dor=[d], voando=[A.rot(d, 55, 8)], caido=[pose('caido', meio=True)], levanta=[pose('levanta', k=1.12)], vitoria=[pose('vitoria'), pose('vitoria', dy=-1)], fita=[pose('fita')], medalha=[pose('medalha')])

# ---------------------------------------------------------------- objetos e icones
D.LY = 54      # sobra espaco embaixo para o que gira em volta do proprio meio
def roda(giro, alt=28):
    """a roda da bike: o vao entre os raios fica vazado; os raios sao refeitos finos na grade do jogo"""
    a = np.array(Image.open(AQUI / 'raw' / 'objetos' / 'o_roda.png').convert('RGB')).astype(int); cheio = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] < 60; ys, xs = np.nonzero(cheio); a, cheio = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], cheio[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; n = alt * E; o = np.zeros((n, n, 4), np.uint8)
    for y in range(n):
        for x in range(n):
            f = np.s_[y * a.shape[0] // n:(y + 1) * a.shape[0] // n, x * a.shape[1] // n:(x + 1) * a.shape[1] // n]; m = cheio[f]
            if m.mean() > .55: c = a[f][m]; o[y, x] = (*c[np.abs(c - np.median(c, 0)).sum(1).argmin()], 255)
    Y, X = np.mgrid[0:n, 0:n] - (n - 1) / 2; d = np.hypot(X, Y); o[(d < n * .36) & (d > n * .06)] = 0; im = Image.fromarray(o); dr = ImageDraw.Draw(im); c = (n - 1) / 2
    for k in range(4): g = math.radians(giro + k * 45); dr.line([(c - math.cos(g) * n * .37, c - math.sin(g) * n * .37), (c + math.cos(g) * n * .37, c + math.sin(g) * n * .37)], fill=(196, 206, 220, 255))
    dr.rectangle([c - 2, c - 2, c + 2, c + 2], fill=(226, 250, 70, 255), outline=(*OUT, 255)); q = Image.new('RGBA', (D.LW * E, D.LH * E)); q.paste(im, (D.LX * E - n // 2, D.LY * E - n // 2), im); return q
def anims_triatlo():
    return dict(garrafa=[D.objeto('o_garrafa', 17, g, True) for g in range(0, 360, 45)], roda=[roda(g) for g in range(0, 45, 9)], podio=[D.objeto('o_podio', 26)])
AZ, NEON, CINZA, OURO = ((18, 84, 170), (56, 176, 255), (190, 236, 255)), ((150, 176, 20), (226, 250, 70), (250, 255, 190)), ((40, 40, 54), (84, 84, 104), (160, 160, 184)), ((190, 120, 16), (255, 204, 60), (255, 244, 170))
def garrafa(cv, y=0, cor=AZ, k=1):
    cv.poly([(-5 * k, y - 16 * k), (5 * k, y - 16 * k), (6 * k, y), (-6 * k, y)], cor); cv.poly([(-4 * k, y - 21 * k), (4 * k, y - 21 * k), (5 * k, y - 16 * k), (-5 * k, y - 16 * k)], NEON); cv.px(round(-3 * k), round(y - 13 * k), (255, 255, 255), 2, round(9 * k))
def i_garrafinha(cv): garrafa(cv, -30, AZ, 1)
def i_palmar(cv): cv.poly([(-9, -38), (9, -38), (11, -24), (5, -12), (-5, -12), (-11, -24)], AZ); cv.px(-7, -31, OUT, 14, 3); cv.px(-6, -30, (226, 250, 70), 12, 1); [cv.px(x, y, OUT, 2, 2) for x in (-5, 3) for y in (-24, -19)]
def i_isotonico(cv): garrafa(cv, -12, OURO, 1.25); cv.poly([(1, -30), (-4, -21), (0, -21), (-2, -14), (5, -23), (1, -23)], ((255, 255, 255),) * 3)
def i_tenis(cv): cv.poly([(-14, -30), (-6, -32), (2, -24), (13, -21), (14, -15), (-14, -15)], NEON); cv.poly([(-15, -15), (15, -15), (13, -11), (-14, -11)], CINZA); [cv.px(-4 + i * 3, -28 + i * 2, OUT, 3, 1) for i in range(3)]; cv.line([(-10, -18), (2, -19)], (255, 255, 255))
ICONES = dict(garrafinha=(i_garrafinha, False), palmar=(i_palmar, True), isotonico=(i_isotonico, True), tenis=(i_tenis, True))
def inteiro(n, alt): return D.inteiro(n, alt)
if __name__ == '__main__':
    sys.path.insert(0, str(AQUI.parent / 'gepetto')); from padrao import acaba
    def fecha(f): a = np.pad(np.array(f), ((3, 3), (3, 3), (0, 0))); return Image.fromarray(acaba(a, chapa=True)[3:-3, 3:-3])
    an = poses(); an['rosto'] = [rosto()]; feito = {}
    def uma(i): feito[id(i)] = feito.get(id(i)) or fecha(i); return feito[id(i)]
    an = {n: [uma(i) for i in l] for n, l in an.items()}
    folhas = dict(gustavo=(an, W, H, OX, OY, 8), triatlo=({n: [fecha(i) for i in l] for n, l in anims_triatlo().items()}, D.LW, D.LH, D.LX, D.LY, 8), costas_gustavo=(dict(idle=[fecha(inteiro('costas', 69))]), W, H, OX, OY, 1), mesa_gustavo=(dict(idle=[fecha(inteiro('mesa', 60))]), W, H, OX, OY, 1))
    meta = {}
    for n, (a, w, h, ox, oy, c) in folhas.items(): D.folha(n, a, w, h, ox, oy, c); meta[n] = json.loads((SAI / f'{n}.json').read_text(encoding='utf8'))
    jogo = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if jogo:      # instala no jogo: imagens, icones na folha obj (uma vez; depois so troca) e assets/gustavo.js
        import re, shutil
        js = jogo / 'gustavo.js'; ja = re.search(r'obj\.anims, (\{.*?\})\)', js.read_text(encoding='utf8')) if js.exists() else None; extra = json.loads(ja[1]) if ja else {}; q = 48 * E; ob = json.JSONDecoder().raw_decode((t := (jogo / 'sprites.js').read_text(encoding='utf8'))[re.search(r'SPRITES\s*=\s*', t).end():])[0]['obj']; c = ob['cols']
        prox = max([max(l) for l in ob['anims'].values()] + [max(l) for l in json.loads(re.search(r'obj\.anims, (\{.*?\})\)', (jogo / 'dino.js').read_text(encoding='utf8'))[1]).values()] + [max(l) for l in extra.values()]) + 1
        for nome in ICONES:
            if nome not in extra: extra[nome] = [prox]; prox += 1
        base = Image.open(jogo / 'obj.png').convert('RGBA'); novo = Image.new('RGBA', (c * q, max(base.height, -(-prox // c) * q))); novo.paste(base, (0, 0))
        for nome, (f, b) in ICONES.items(): i = extra[nome][0]; novo.paste(fecha(D.icone(f, b)), (i % c * q, i // c * q))
        novo.save(jogo / 'obj.png', optimize=True); [shutil.copy(SAI / f'{n}.png', jogo) for n in folhas]
        js.write_text('// gerado por ferramentas/fontes/gustavo/animar_gustavo.py\nObject.assign(SPRITES, ' + json.dumps(meta) + ');\nObject.assign(SPRITES.obj.anims, ' + json.dumps(extra) + ');\n', encoding='utf8')
    print('ok', {n: Image.open(SAI / f'{n}.png').size for n in folhas})
