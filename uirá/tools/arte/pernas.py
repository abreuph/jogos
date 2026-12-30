"""Ciclos de caminhada e corrida com perna articulada (coxa, canela, pe) recortada do desenho de cada personagem.
Coordenadas em pixels do desenho de 832 px. pe0 = giro que deixa o pe recortado plano no chao."""
from math import cos, sin, pi, hypot
from pixel import *
from corrida import pega, gira, sobre, A
from manequim import ik
import pes_tras
FOLGA = 140      # margem para a perna e a arma nao baterem na borda
RIG = dict(
 curupira=dict(pose='corre1', quadril=(425, 497), joelho=(578, 592), torn=(448, 632), pe0=0, sola=64, giro=.75, chao=750, pele=(150, 98, 56), raio=(40, 15),
  coxa=[(440, 505), (480, 498), (512, 503), (530, 500), (562, 530), (600, 582), (600, 600), (560, 612), (540, 602), (505, 582), (440, 556)],
  canela=[(600, 584), (592, 614), (556, 628), (520, 641), (470, 655), (452, 658), (445, 618), (478, 600), (490, 580), (508, 577), (535, 600), (560, 578)],
  pe=[(410, 598), (440, 598), (464, 610), (467, 655), (440, 667), (416, 710), (396, 707), (403, 680), (413, 640)],
  apaga=[(60, 560), (225, 505), (262, 507), (290, 516), (302, 496), (326, 494), (331, 540), (345, 535), (363, 505), (366, 488), (390, 484), (386, 520), (370, 560), (374, 595), (388, 590), (372, 628), (395, 620), (425, 580), (426, 602), (438, 590), (458, 555), (468, 518), (484, 520), (512, 541), (509, 512), (530, 505), (640, 560), (640, 800), (60, 800)],
  ciclo=dict(n=10, passo=158, apoio=.36, sobe=120, bob=11, lean=2.)),
 cacador=dict(pose='anda1', quadril=(368, 462), joelho=(455, 545), torn=(456, 674), pe0=0, sola=48, chao=728, pele=(124, 84, 58), raio=(34, 24),
  coxa=[(388, 476), (402, 482), (423, 508), (428, 480), (446, 488), (456, 508), (472, 522), (478, 540), (474, 564), (430, 564), (418, 545), (394, 525), (384, 510)],
  canela=[(420, 548), (478, 538), (482, 600), (476, 660), (482, 676), (438, 682), (432, 645), (412, 674), (406, 672), (418, 640), (406, 602), (408, 575)],
  pe=[(436, 664), (480, 672), (546, 698), (546, 728), (430, 726), (430, 690)],
  apaga=[(100, 520), (196, 545), (238, 542), (262, 518), (286, 500), (300, 505), (312, 535), (322, 555), (330, 550), (336, 560), (342, 606), (352, 604), (368, 556), (377, 562), (382, 540), (384, 512), (388, 480), (402, 482), (423, 510), (428, 482), (446, 490), (484, 505), (500, 600), (560, 660), (560, 800), (100, 800)],
  ciclo=dict(n=8, passo=66, apoio=.58, sobe=42, bob=5, lean=1.)),
 sentinela=dict(pose='anda1', quadril=(405, 468), joelho=(516, 565), torn=(508, 696), pe0=0, sola=50, chao=748, pele=(104, 74, 50), raio=(46, 32),
  coxa=[(385, 444), (456, 450), (490, 478), (526, 518), (526, 582), (500, 584), (455, 568), (400, 524), (366, 492)],
  canela=[(470, 572), (510, 540), (514, 526), (536, 524), (552, 552), (551, 640), (566, 676), (574, 688), (548, 712), (478, 712), (472, 700), (482, 668), (456, 630)],
  pe=[(472, 698), (484, 690), (556, 684), (630, 720), (630, 750), (458, 750)],
  apaga=[(100, 590), (160, 560), (270, 545), (318, 484), (384, 484), (387, 446), (455, 450), (480, 468), (481, 497), (536, 500), (542, 522), (566, 560), (575, 640), (650, 700), (650, 800), (100, 800)],
  remendo=((262, 440, 378, 486), (376, 446)),      # cabo do porrete que a coxa escondia
  ciclo=dict(n=8, passo=74, apoio=.62, sobe=36, bob=6, lean=1.)))

def _perna(tela, r, pc, q, torn, giro, tom):
    coxa, can, pe = pc; Q, J, T = r['Q'], r['J'], r['T']
    j, t = ik(q, torn, hypot(J[0] - Q[0], J[1] - Q[1]), hypot(T[0] - J[0], T[1] - J[1]), -1)
    ps = np.radians(r['pe0'] + giro); P = np.float32(r['pe']) + FOLGA - np.float32(T); fundo = torn[1] + float((np.sin(ps) * P[:, 0] + np.cos(ps) * P[:, 1]).max()) - r['chao'] - FOLGA
    if fundo > 0: torn = (torn[0], torn[1] - fundo); j, t = ik(q, torn, hypot(J[0] - Q[0], J[1] - Q[1]), hypot(T[0] - J[0], T[1] - J[1]), -1)      # o pe nunca fura o chao
    c = np.zeros_like(tela); r1, r2 = r['raio']; cor = tuple(v * tom for v in r['pele']) + (255,)
    meio = (q[0] + (j[0] - q[0]) * .55, q[1] + (j[1] - q[1]) * .55); I = lambda p: (int(p[0]), int(p[1]))
    for g, k in ((5, (0, 0, 0, 255)), (0, cor)):        # preenche o que a saia escondia e a dobra do joelho
        cv2.line(c, I(q), I(meio), k, 2 * (r1 + g)); cv2.circle(c, I(j), r2 + g, k, -1)
    c = sobre(c, gira(pe, T, -(r['pe0'] + giro), t, tom)); c = sobre(c, gira(can, J, -(A(j, t) - A(J, T)), j, tom)); c = sobre(c, gira(coxa, Q, -(A(q, j) - A(Q, J)), q, tom))
    return sobre(tela, c)

def ciclo(nome):
    r = dict(RIG[nome]); im = recorta(SAI / f"{nome}/{r['pose']}_s1.png"); corpo = im.copy()
    m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(r['apaga'])], 1); corpo[..., 3][m > 0] = 0
    tras = np.zeros_like(im)
    if 'remendo' in r: (x0, y0, x1, y1), (x, y) = r['remendo']; tras[y:y + y1 - y0, x:x + x1 - x0] = im[y0:y1, x0:x1]
    pad = lambda a: np.pad(a, ((FOLGA, FOLGA), (FOLGA, FOLGA), (0, 0))); corpo, tras = pad(corpo), pad(tras); pc = [pad(pega(im, r[k])) for k in ('coxa', 'canela', 'pe')]
    if nome == 'curupira':      # pes para tras
        x, y = r['torn']; pc[2] = pes_tras.poe(pc[0].shape, x + FOLGA, y + FOLGA, 0, 1.2, 1.); a = np.maximum(pc[2][..., 3:], 1) / 255; pc[2][..., :3] = np.clip(pc[2][..., :3] / a, 0, 255); r['pe'] = [(x + 40, y + 60), (x - 105, y + 64), (x - 105, y + 40)]
    r['Q'], r['J'], r['T'] = [(r[k][0] + FOLGA, r[k][1] + FOLGA) for k in ('quadril', 'joelho', 'torn')]
    c = r['ciclo']; n, ap, chao = c['n'], c['apoio'], r['chao'] + FOLGA - r['sola']; out = []
    pre = lambda a: np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1)
    for i in range(n):
        u = i / n; dy = -c['bob'] * cos(4 * pi * (u - .02)); q = (r['Q'][0], r['Q'][1] + dy); M = cv2.getRotationMatrix2D(r['Q'], c['lean'] * sin(4 * pi * u), 1.); M[1, 2] += dy
        mexe = lambda a: cv2.warpAffine(pre(a), M, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR); t = mexe(tras)
        for k, tom in ((.5, .66), (0, 1.)):
            v = (u + k) % 1
            if v < ap: w = v / ap; x = c['passo'] * (1 - 2 * w); y = chao - 18 * max(0, w - .7) / .3; giro = -16 * max(0, 1 - w * 4) + 30 * max(0, w - .6) / .4
            else: w = (v - ap) / (1 - ap); x = -c['passo'] * cos(pi * w); y = chao - 18 * (1 - w) ** 3 - c['sobe'] * sin(pi * w ** .75); giro = 30 + 22 * sin(pi * min(1, w / .45) / 2) if w < .45 else 52 - 68 * (w - .45) / .55
            giro *= r.get('giro', 1)
            t = _perna(t, r, pc, (q[0] + (8 if k else -6), q[1]), (q[0] + x, y), giro, tom)
        t = sobre(t, mexe(corpo)); a = np.maximum(t[..., 3:], 1) / 255; t[..., :3] = np.clip(t[..., :3] / a, 0, 255); out.append(t.astype(np.float32))
    return out, (r['Q'][0], r['chao'] + FOLGA)
if __name__ == '__main__':
    L = Image.new('RGB', (2000, 3 * 400), (78, 96, 92))
    for k, n in enumerate(RIG):
        for i, q in enumerate(ciclo(n)[0]): im = Image.fromarray(q.astype(np.uint8)).resize((390, 390)); L.paste(im, (i * 195 - 60, k * 400), im)
    L.save(UIRA / 'arte_fonte/previas/pernas.png')
