"""Monta as folhas do Marcelo, do Matheus, do Carlao e do Valcinei, a torcida, os objetos e os icones deles.
Uso: python animar.py [pasta assets do jogo] [quem ...]      (precisa de Pillow e NumPy; grava em out/)
raw/ref_<quem>.png e o desenho oficial, feito da foto (base.py, ajuste.py). Os quatro tem as mesmas medidas: parado, andando e correndo sao pecas recortadas dele.
Golpes: poses de raw/ia/, feitas do mesmo desenho por gerar_poses.py; ESCOLHA diz qual das duas tentativas ficou melhor."""
import json, math, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
AQUI = Path(__file__).resolve().parent; SAI = AQUI / 'out'; SAI.mkdir(exist_ok=True); sys.path.insert(0, str(AQUI.parent / 'dino'))
import animar_dino as D
A = D.A; ALTURA = 60; RAW = 1015 / ALTURA; RAWP = RAW * 832 / 1088; A.RAW = RAW; D.RAW = RAW; D.AQUI = AQUI; D.SAI = SAI; D.gorro = lambda a, k=0: a
E, W, H, OX, OY, OUT, Tela, por, RAD, escuro = A.E, A.W, A.H, A.OX, A.OY, A.OUT, A.Tela, A.por, A.RAD, A.escuro
CX, CHAO = 392, 1050; CARVAO = (52, 50, 60)
# manga = cor do pano na sombra do braco; cotovelo; calca; olhos (x0, x1, y0, y1); linhas da calca que o braco ou o avental tapam
F = dict(
 marcelo=dict(pano=(38, 74, 50), cotovelo=(246, 184, 130), calca=(48, 82, 130), pele=(246, 184, 130), olhos=[(406, 428, 178, 198), (456, 476, 178, 197)], tapa=(815, 824), tapa2=(815, 824),
  cabeca=[(240, 20), (560, 20), (560, 292), (446, 300), (446, 332), (404, 332), (372, 318), (350, 296), (340, 270), (240, 260)], manga=[(274, 340), (296, 350), (334, 376), (342, 410), (320, 444), (306, 528), (225, 528), (226, 420), (246, 356)],
  tronco=[(300, 296), (344, 284), (400, 326), (440, 300), (470, 330), (500, 420), (488, 450), (492, 560), (504, 800), (280, 812), (282, 780), (312, 560), (350, 460), (340, 380), (274, 340)], fora=[(200, 420), (322, 440), (308, 500), (308, 590), (352, 640), (352, 725), (200, 725)], fundo=[((312, 380), (352, 380), (352, 560), (312, 560), 'pano'), ((312, 556), (356, 556), (356, 800), (284, 800), (300, 640), (238, 238, 242))]),
 matheus=dict(pano=(84, 50, 32), cotovelo=(92, 56, 36), calca=CARVAO, pele=(252, 200, 150), olhos=[(404, 424, 170, 191), (456, 472, 170, 190)], tapa=(732, 736), tapa2=(690, 692),
  cabeca=[(240, 20), (560, 20), (560, 290), (474, 300), (446, 322), (428, 328), (408, 318), (384, 298), (352, 286), (346, 262), (240, 250)], manga=[(288, 334), (318, 338), (334, 366), (334, 412), (316, 470), (310, 528), (222, 528), (232, 420), (250, 356)],
  tronco=[(340, 266), (360, 270), (412, 330), (450, 326), (484, 306), (506, 372), (506, 440), (504, 604), (420, 612), (416, 638), (330, 632), (328, 600), (314, 510), (334, 420), (332, 360), (308, 330)], fora=[(200, 420), (312, 520), (322, 640), (352, 650), (352, 725), (200, 725)], fundo=[((318, 330), (350, 330), (350, 630), (322, 630), 'pano')]),
 carlao=dict(pano=(84, 30, 44), cotovelo=(250, 200, 140), calca=CARVAO, pele=(252, 206, 146), olhos=[(408, 428, 172, 193), (456, 474, 172, 191)], tapa=(716, 840), tapa2=(690, 692),
  cabeca=[(240, 10), (560, 10), (560, 270), (484, 288), (470, 302), (424, 300), (396, 288), (352, 286), (346, 262), (240, 250)], manga=[(286, 334), (316, 336), (344, 370), (350, 420), (322, 462), (308, 528), (225, 528), (230, 420), (252, 350)],
  tronco=[(320, 262), (346, 262), (392, 296), (480, 290), (486, 330), (500, 370), (490, 430), (492, 620), (320, 626), (306, 560), (312, 470), (350, 420), (344, 366), (306, 330), (320, 300)], fora=[(200, 420), (322, 458), (306, 520), (312, 640), (352, 650), (352, 725), (200, 725)], fundo=[((306, 400), (354, 400), (354, 624), (318, 624), (306, 560), 'pano')]),
 valcinei=dict(pano=CARVAO, cotovelo=(204, 138, 92), calca=CARVAO, pele=(206, 142, 96), olhos=[(392, 414, 170, 193), (450, 470, 170, 191)], tapa=(732, 736), tapa2=(690, 692),
  cabeca=[(240, 20), (560, 20), (560, 280), (470, 292), (448, 300), (426, 316), (400, 306), (366, 288), (346, 262), (240, 250)], manga=[(284, 334), (310, 328), (334, 362), (340, 430), (320, 480), (314, 528), (225, 528), (232, 420), (254, 350)],
  tronco=[(318, 256), (346, 258), (400, 300), (446, 306), (466, 290), (486, 330), (506, 400), (494, 440), (492, 616), (334, 626), (320, 600), (322, 480), (342, 430), (336, 360), (306, 326), (306, 296)], fora=[(200, 420), (322, 440), (322, 640), (350, 650), (350, 725), (200, 725)], fundo=[((316, 400), (346, 400), (346, 622), (330, 622), 'pano')]))
def poly(src, *pols, menos=()):
    m = Image.new('L', (768, 1088)); d = ImageDraw.Draw(m)
    for p in pols: d.polygon(p, fill=255)
    for p in menos: d.polygon(p, fill=0)
    o = src.copy(); o[np.array(m) == 0] = 0; return o
COXA_P, CANELA_P = [(312, 612), (340, 598), (376, 598), (404, 612), (416, 645), (410, 720), (396, 850), (284, 850), (284, 660)], [(284, 785), (400, 785), (380, 978), (284, 985)]
TENIS_P, TENIS_M = [(284, 968), (330, 966), (372, 952), (440, 975), (440, 1060), (284, 1060)], [(388, 940), (445, 940), (445, 1004), (428, 1000), (405, 980), (388, 964)]
C1, C2, PE, QUADRIL = 10.2, 9.2, 4.6, 25
class Boneco:
    def __init__(s, quem):
        s.quem = quem; f = s.f = F[quem]; R = s.R = D.limpa(AQUI / 'raw' / f'ref_{quem}.png'); s.cabeca = poly(R, f['cabeca']); s.pisca = s.cabeca.copy()
        for x0, x1, y0, y1 in f['olhos']: s.pisca[y0:y1, x0:x1] = (*f['pele'], 255); s.pisca[(y0 + y1) // 2:(y0 + y1) // 2 + 6, x0:x1] = (50, 32, 34, 255)
        s.manga = poly(R, f['manga']); s.ante = poly(R, [(222, 490), (308, 490), (316, 612), (354, 650), (354, 722), (250, 722)]); so_mao(s.ante, 645 if quem == 'matheus' else 590); t = np.zeros_like(R)
        for *p, c in f['fundo']: t = D.pinta(t, p, tuple(int(v * .8) for v in f['pano']) if c == 'pano' else c)
        u = poly(R, f['tronco'], menos=[f['fora'], f['manga']]); t[u[..., 3] > 0] = u[u[..., 3] > 0]; s.tronco = t
        c = (*f['calca'], 255); a, b = f['tapa']; p = poly(R, [(284, 590), (424, 590), (412, 720), (384, 830), (374, 985), (284, 985)]); p[590:a, 285:420] = np.where(p[b, 285:420, 3:] > 0, p[b, 285:420], c); s.coxa, s.canela = poly(p, COXA_P), poly(p, CANELA_P); s.tenis = poly(R, TENIS_P, menos=[TENIS_M])
        a, b = f['tapa2']; l = poly(R, [(414, 640), (500, 590), (490, 800), (470, 938), (384, 960), (384, 850)]); l[590:a, 412:486] = np.where(l[b, 412:486, 3:] > 0, l[b, 412:486], c)
        s.coxa_l, s.canela_l = escuro(poly(l, [(424, 606), (446, 598), (470, 606), (488, 640), (500, 840), (370, 840), (410, 650)]), .84), escuro(poly(l, [(370, 775), (500, 775), (480, 936), (384, 960)]), .84); s.caneca = D.limpa(AQUI / 'raw' / 'ia' / 'o_caneca_1.png') if quem == 'matheus' else None; s.tenis_l = escuro(poly(R, [(380, 944), (440, 934), (456, 918), (532, 930), (532, 1016), (380, 1016)], menos=[[(372, 966), (400, 970), (428, 992), (436, 1020), (372, 1020)]]), .92); s._c = {}
    def perna(s, cv, q, pe, ang, longe=False):
        g, co = math.sin(ang), math.cos(ang); alvo = (pe[0], pe[1] - PE); d = math.hypot(alvo[0] - q[0], alvo[1] - q[1]); k = min(1.16, max(1, d / (C1 + C2 - .05))); j, p = D.ik(q, alvo, C1 * k, C2 * k, -1)
        a, b, c, x = (s.coxa_l, s.canela_l, s.tenis_l, ((446, 640), (430, 800), (424, 930), (424, 1002))) if longe else (s.coxa, s.canela, s.tenis, ((348, 640), (340, 815), (334, 968), (334, 1044)))
        l = cv.peca(a, x[0], x[1], q, j); m = cv.peca(b, x[1], x[2], j, p); t = cv.peca(c, x[2], x[3], p, (p[0] - g * PE, p[1] + co * PE)); l = por(m, l); cv.disco(l, j, 2.3, tuple(int(v * (.84 if longe else 1)) for v in s.f['calca'])); cv.junta(por(t, l))
    def braco(s, cv, o, a1, a2, longe=False):
        f = .84 if longe else 1; a, b = RAD(a1), RAD(a1 + a2); j = (o[0] + 8.9 * math.sin(a), o[1] + 8.9 * math.cos(a)); m = (j[0] + 7.4 * math.sin(b), j[1] + 7.4 * math.cos(b))
        n = cv.peca(escuro(s.ante, f), (270, 510), (296, 636), j, m); cv.disco(n, j, 2.2, tuple(int(v * f) for v in s.f['cotovelo'])); l = cv.peca(escuro(s.manga, f), (300, 365), (270, 510), o, j); cv.junta(por(n, l))
    def corpo(s, y=0, inc=0, x=0, bf=(0, 4), bb=(0, 4), ff=(-2.6, 0), fb=(3, 0), af=0, ab=0):
        cv = Tela(); hip = (x, -QUADRIL + y); g = RAD(inc); T = lambda p: (hip[0] + ((p[0] - 396) * math.cos(g) - (p[1] - 626) * math.sin(g)) / RAW, hip[1] + ((p[0] - 396) * math.sin(g) + (p[1] - 626) * math.cos(g)) / RAW)
        s.braco(cv, T((472, 372)), *bb, True); s.perna(cv, (hip[0] + 3, hip[1]), fb, ab, True); s.perna(cv, (hip[0] - 2.8, hip[1] + .3), ff, af)
        cv.junta(cv.peca(s.tronco, (396, 320), (396, 600), T((396, 320)), T((396, 600)))); n = T((394, 322)); h = g * .4; cv.junta(cv.peca(s.cabeca, (394, 322), (394, 100), n, (n[0] + 222 / RAW * math.sin(h), n[1] - 222 / RAW * math.cos(h))))
        o = T((296, 366)); s.braco(cv, o, *bf)
        if s.caneca is not None:      # a caneca vai em pe na mao da frente
            a, b = RAD(bf[0]), RAD(sum(bf)); x, y = o[0] + 8.9 * math.sin(a) + 7.4 * math.sin(b) + 3.4, o[1] + 8.9 * math.cos(a) + 7.4 * math.cos(b); c = vaza(Image.fromarray(so_maior(s.caneca.copy()))); c = c.crop(c.getbbox()); h = round(12 * RAW); c = np.array(c.resize((round(c.width * h / c.height), h), Image.LANCZOS)); cv.junta(cv.peca(c, (c.shape[1] / 2, 0), (c.shape[1] / 2, h), (x, y - 7), (x, y + 5)))
        return cv.img()
    def anda(s, k):
        n, l = A.ANDA[k], A.ANDA[(k + 4) % 8]; c = math.cos(k * math.pi / 4); return s.corpo(y=(.7, .5, 0, .2)[k % 4], inc=3, bf=(12 + 3 * c, 74) if s.caneca is not None else (-26 * c, 22), bb=(24 * c, 24), ff=(n[0] * .9 - 1.6, n[1]), fb=(l[0] * .9 + 1.8, l[1]), af=RAD(n[2]), ab=RAD(l[2]))
    def corre(s, k):
        n, l = A.CORRE[k], A.CORRE[(k + 4) % 8]; c = math.cos(k * math.pi / 4); return s.corpo(y=(.6, 1.2, .2, -1.8)[k % 4], inc=12, bf=(8 + 9 * c, 80) if s.caneca is not None else (-52 * c - 6, 84), bb=(50 * c, 86), ff=(n[0] - 1.2, n[1]), fb=(l[0] + 1.4, l[1]), af=RAD(n[2]), ab=RAD(l[2]))
    def parado(s, k):
        if s.caneca is not None: i = np.array(s.pose('c_parado')); return s.respira(i, k)
        b = s.R.copy()
        if k == 6: m = s.pisca[..., 3] > 0; b[m] = s.pisca[m]
        return s.respira(np.array(D.reduz(b, CX, CHAO, RAW)), k)
    def respira(s, i, k):
        d = (0, 0, 0, 1, 1, 1, 1, 0)[k]
        if d: y = OY * E - round(440 / RAW * E); i[1:y] = i[0:y - 1].copy()
        return Image.fromarray(i)
    def rosto(s):
        i = np.zeros((H * E, W * E, 4), np.uint8); r = np.array(D.reduz(s.cabeca, CX, CHAO, RAW)); ys, xs = np.nonzero(r[..., 3]); c = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; i[2:2 + c.shape[0], 8:8 + c.shape[1]] = c; i[44:] = 0; return Image.fromarray(i)
    def pose(s, n, dx=0, dy=0, ang=0, k=1, meio=False, prefixo=None):
        """desenho inteiro da pose; o meio do tronco (ou do desenho todo) fica no meio do boneco e o ponto mais baixo no chao"""
        p = prefixo or s.quem; n = TROCA.get(f'{p}_{n}', n)
        if n not in s._c:
            a = D.limpa(AQUI / 'raw' / 'ia' / f'{p}_{n}_{ESCOLHA.get(p + "_" + n, 1)}.png'); a = so_maior(a); m = a[..., 3] > 0; ys = np.nonzero(m.sum(1) > 3)[0]; f = m[ys.min() + int((ys.max() - ys.min()) * .36):ys.min() + int((ys.max() - ys.min()) * .72)]; s._c[n] = a, np.median(np.nonzero(f)[1]), ys.max() + 1
        a, cx, ch = s._c[n]; k *= ESCALA.get(f'{p}_{n}', 1)
        if meio: xs = np.nonzero((a[..., 3] > 0).sum(0) > 3)[0]; cx = (xs.min() + xs.max()) / 2
        i = D.reduz(a, cx - dx * RAWP, ch, RAWP * k, dy); return A.rot(i, ang, 0) if ang else i
def so_mao(a, y0):
    """da mao para baixo fica so a pele e o contorno dela: sai o avental ou a calca que estava atras"""
    import cv2; c = a[..., :3].astype(int); pele = (a[..., 3] > 0) & (c[..., 0] > 120) & (c[..., 0] > c[..., 2] + 40); perto = cv2.dilate(pele.astype(np.uint8), np.ones((13, 13), np.uint8)) > 0; escura = c.max(2) < 60; fora = ~(pele | (perto & escura)); fora[:y0] = False; a[fora] = 0
def so_maior(a, parte=.03):
    """joga fora riscos e manchas soltas do fundo"""
    import cv2; n, l, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8), connectivity=8); ok = np.isin(l, [i for i in range(1, n) if st[i, 4] > st[1:, 4].max() * parte]); a[~ok] = 0; return a
from poses import ESCOLHA, ESCALA, TROCA, POSES, FAN, OBJETOS, ICONES
def folha_de(q):
    if q == 'torcida':
        b = Boneco.__new__(Boneco); b.quem = 'fan'; b._c = {}; return {n: [b.pose(p, **o) for p, o in l] for n, l in FAN.items()}
    b = Boneco(q); g = lambda n, **o: b.pose(n, **o); an = dict(idle=[b.parado(k) for k in range(8)], walk=[b.anda(k) for k in range(8)], run=[b.corre(k) for k in range(8)])
    d = g('dor'); an |= dict(pulo=[g('pulo', dy=-6)] * 2, dor=[d], voando=[A.rot(d, 55, 8)], caido=[g('caido', meio=True)], levanta=[g('levanta')], vitoria=[g('vitoria'), g('vitoria', dy=-1)], ergue=[g('ergue')], preso=[g('preso')])
    for n, l in POSES[q].items(): an[n] = [g(p, **o) for p, o in l]
    an['rosto'] = [b.rosto()]; return an
def fecha(f):
    from padrao import acaba
    a = np.pad(np.array(f), ((3, 3), (3, 3), (0, 0))); return Image.fromarray(acaba(a, chapa=True)[3:-3, 3:-3])
def grava(n, an, w, h, ox, oy, c=8):
    feito = {}
    def uma(i): feito[id(i)] = feito.get(id(i)) or fecha(i); return feito[id(i)]
    un, idx = [], {}
    for a, l in an.items():
        for f in l:
            if not any(f is u for u in un): un.append(f)
        idx[a] = [next(k for k, u in enumerate(un) if u is f) for f in l]
    im = Image.new('RGBA', (c * w * E, -(-len(un) // c) * h * E))
    for i, f in enumerate(un): im.paste(uma(f), (i % c * w * E, i // c * h * E))
    im.save(SAI / f'{n}.png', optimize=True); (SAI / f'{n}.json').write_text(json.dumps(dict(w=w, h=h, ox=ox, oy=oy, e=E, cols=c, anims=idx)), encoding='utf8'); print(n, im.size, flush=True)
def costas(q, alt=69): p = f'{q}_costas'; a = so_maior(D.limpa(AQUI / 'raw' / 'ia' / f'{p}_{ESCOLHA.get(p, 1)}.png')); ys, xs = np.nonzero(a[..., 3]); return D.reduz(a, (xs.min() + xs.max()) / 2, ys.max() + 1, (ys.max() + 1 - ys.min()) / alt)
def objeto(n, alt, giro=0, meio=False):
    k = ESCOLHA.get('o_' + n, 1); (AQUI / 'raw' / 'objetos').mkdir(exist_ok=True); shutil.copy(AQUI / 'raw' / 'ia' / f'o_{n}_{k}.png', AQUI / 'raw' / 'objetos' / f'o_{n}.png'); o = D.objeto('o_' + n, alt, giro, meio); return vaza(o) if n in ('jaula', 'cadeado', 'anel', 'fone', 'apito', 'caneca') else rabo(o) if n.startswith('urubu') else o
def rabo(o):      # urubu tem o rabo preto; a borda vermelha o separa da noite
    import cv2
    a = np.array(o); x = np.nonzero(a[..., 3])[1]; c = a[:, :x.min() + int((x.max() - x.min()) * .46), :3]; m = c.min(2) > 70; c[m] = (c[m] * .3).astype(np.uint8); v = a[..., 3] > 0; b = (cv2.dilate(v.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0) & ~v; a[b] = (226, 34, 38, 255); return Image.fromarray(a)
def vaza(o):      # entre as barras fica o fundo rosa da geracao: vira vazio
    a = np.array(o); c = a[..., :3].astype(int); a[np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 34] = 0; return Image.fromarray(a)
def aberta(o):      # depois de quebrada: so a base, o teto e as barras das pontas
    a = np.array(o); ys, xs = np.nonzero(a[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); h, w = y1 - y0, x1 - x0; a[y0 + round(h * .2):y1 - round(h * .14), x0 + round(w * .2):x1 - round(w * .2)] = 0; return Image.fromarray(a)
QUATRO = ['marcelo', 'matheus', 'carlao', 'valcinei']; FOLHAS = QUATRO + ['torcida', 'tralha']
def uma_folha(n):
    sys.path.insert(0, str(AQUI.parent / 'gepetto'))
    if n == 'tralha':
        D.LW, D.LH, D.LX, D.LY = 112, 112, 56, 84; return grava(n, {k: [(aberta if k == 'jaula_q' else lambda i: i)(objeto(o.get('de', k), o['alt'], g, o.get('meio', False))) for g in o.get('giros', [0])] for k, o in OBJETOS.items()}, 112, 112, 56, 84)
    grava(n, folha_de(n), W, H, OX, OY)
    if n in QUATRO: grava('costas_' + n, dict(idle=[costas(n)]), W, H, OX, OY, 1)
if __name__ == '__main__':
    if '--um' in sys.argv: uma_folha(sys.argv[-1]); sys.exit()
    jogo = Path(sys.argv[1]) if len(sys.argv) > 1 else None; ps = {n: subprocess.Popen([sys.executable, __file__, '--um', n], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in sys.argv[2:] or FOLHAS}
    for n, p in ps.items(): o, _ = p.communicate(); print(o[-1500:].strip())
    if jogo:      # instala no jogo: imagens, icones na folha obj (uma vez; depois so troca) e assets/quarteto.js
        sys.path.insert(0, str(AQUI.parent / 'gepetto')); js = jogo / 'quarteto.js'; achar = lambda f: json.loads(re.search(r'obj\.anims, (\{.*?\})\)', f.read_text(encoding='utf8'))[1]); extra = achar(js) if js.exists() else {}; q = 48 * E; t = (jogo / 'sprites.js').read_text(encoding='utf8'); ob = json.JSONDecoder().raw_decode(t[re.search(r'SPRITES\s*=\s*', t).end():])[0]['obj']; c = ob['cols']
        prox = max(max(l) for d in (ob['anims'], achar(jogo / 'dino.js'), achar(jogo / 'gustavo.js'), extra) for l in d.values()) + 1
        for nome in ICONES:
            if nome not in extra: extra[nome] = [prox]; prox += 1
        base = Image.open(jogo / 'obj.png').convert('RGBA'); novo = Image.new('RGBA', (c * q, max(base.height, -(-prox // c) * q))); novo.paste(base, (0, 0)); D.LW, D.LH, D.LX, D.LY = 48, 48, 24, 44
        for nome, (o, alt, caixa) in ICONES.items():
            i = extra[nome][0]; f = Image.new('RGBA', (q, q)); b = objeto(o, alt); b = b.crop(b.getbbox())
            if caixa: f = D.icone(lambda cv: None, True)
            f.alpha_composite(b, (q // 2 - b.width // 2, 63 - b.height // 2 if caixa else 44 * E - b.height if nome == 'marmita' else 48 - b.height // 2)); novo.paste(fecha(f), (i % c * q, i // c * q))
        novo.save(jogo / 'obj.png', optimize=True); meta = {}
        for n in FOLHAS + ['costas_' + n for n in QUATRO]: shutil.copy(SAI / f'{n}.png', jogo); meta[n] = json.loads((SAI / f'{n}.json').read_text(encoding='utf8'))
        js.write_text('// gerado por ferramentas/fontes/quarteto/animar.py\nObject.assign(SPRITES, ' + json.dumps(meta) + ');\nObject.assign(SPRITES.obj.anims, ' + json.dumps(extra) + ');\n', encoding='utf8'); print('instalado')
