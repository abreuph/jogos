"""Uira articulado para correr e andar: cabeca, cabelo, tronco, saiote, bracos, lanca e pernas se mexem separados.
As pecas saem do proprio desenho aprovado (correb) e da versao sem bracos nem lanca feita no motor local (tronco)."""
from math import cos, sin, pi, hypot, radians
from pixel import *
from corrida import pega, gira, sobre, A, JOELHO, TORN, P_COXA, P_CANELA, P_BOTA
from manequim import ik
F = 150; QUAD = (376, 470); PESCOCO = (468, 262); CINTO = (392, 398)
OMB_P, COT_P, MAO_P = (368, 258), (262, 292), (258, 372); OMB_L, COT_L, MAO_L = (486, 288), (538, 392), (573, 352)
P_CAB = [(292, 128), (552, 128), (552, 242), (524, 278), (496, 280), (478, 268), (462, 262), (440, 246), (428, 220), (345, 226), (292, 212)]
P_SAIA = [(330, 372), (380, 398), (446, 410), (448, 486), (425, 476), (396, 446), (372, 446), (330, 488), (300, 488), (236, 466), (236, 440), (300, 402)]
P_TRON = [(338, 205), (430, 205), (560, 205), (560, 330), (490, 352), (452, 420), (380, 405), (326, 384), (338, 330), (336, 288), (346, 270)]
P_OMBR = [(348, 208), (434, 208), (436, 290), (352, 292), (360, 270), (346, 232)]
P_BRA = [(372, 224), (376, 286), (350, 290), (300, 304), (278, 318), (240, 300), (244, 272), (310, 236)]
P_ANTE = [(244, 268), (296, 278), (292, 318), (278, 352), (292, 376), (288, 398), (262, 404), (224, 390), (226, 352), (232, 300)]
P_BRA_L = [(494, 262), (530, 270), (534, 330), (552, 352), (556, 410), (520, 412), (484, 354)]
P_ANTE_L = [(520, 356), (540, 326), (600, 316), (606, 382), (588, 408), (528, 416)]
COXA, CANELA = hypot(JOELHO[0] - 376, JOELHO[1] - 474), hypot(TORN[0] - JOELHO[0], TORN[1] - JOELHO[1])
# chaves do pe: fase, x, altura, giro (positivo = calcanhar sobe). Entre v=0 e o fim do apoio ele anda para tras com o chao.
PLANO = 25      # giro que deixa a sola da bota desenhada paralela ao chao
SOLA = np.float32([(470, 690), (486, 698), (520, 684), (556, 662), (562, 646)]) - np.float32(TORN)
def _fundo(ang): r = radians(ang); return float((np.sin(r) * SOLA[:, 0] + np.cos(r) * SOLA[:, 1]).max())
PE = dict(corre=[(0, 98, 0, -14), (.10, 38, 0, 0), (.22, -32, 0, 6), (.33, -98, 2, 40), (.45, -142, 92, 86), (.58, -84, 140, 84), (.72, 30, 112, 34), (.87, 116, 44, -8)],
          anda=[(0, 106, 0, -20), (.10, 70, 0, 0), (.30, -3, 0, 0), (.46, -62, 0, 15), (.58, -106, 2, 42), (.70, -82, 54, 52), (.82, 12, 38, 14), (.93, 92, 22, -18)])
CIC = dict(corre=dict(n=12, bob=11, fb=.13, desce=10, lean=1.5, dl=2.2, bp=(-38, 34, 58, 14), bl=(6, 40, 98, 14), lanca=(3, 4), cab=.6, vento=13, saia=7),
           anda=dict(n=12, bob=7, fb=.03, desce=6, lean=11, dl=1.4, bp=(-24, 20, 42, 7), bl=(0, 26, 48, 11), lanca=(5, 2), cab=.55, vento=5, saia=4))
def chave(ks, v):
    """Curva suave (Hermite) que passa pelas chaves e fecha o ciclo."""
    n = len(ks); t = [k[0] for k in ks]; i = max(j for j in range(n) if t[j] <= v); g = lambda j: (t[j % n] + j // n, np.float32(ks[j % n][1:]))
    (a, A0), (b, B0), (c, C0), (d, D0) = g(i - 1), g(i), g(i + 1), g(i + 2); h = c - b; w = (v - b) / h; m0 = (C0 - A0) / (c - a) * h; m1 = (D0 - B0) / (d - b) * h
    return (2 * w ** 3 - 3 * w * w + 1) * B0 + (w ** 3 - 2 * w * w + w) * m0 + (-2 * w ** 3 + 3 * w * w) * C0 + (w ** 3 - w * w) * m1
def _lanca(im):
    """Lanca inteira: tira o pedaco coberto pela mao repetindo a madeira do lado."""
    o = np.zeros_like(im); yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]; k = (543 - 316) / (756 - 84); L = 316 + (xx - 84) * k; d = np.abs(yy - L)
    m = (d < 11) & (xx > 100) | (d < 17) & (xx <= 100) & (xx > 60) | (d < 17) & (xx > 522) & (xx <= 590) | (d < 44) & (xx > 588); o[m] = im[m]
    for x in range(222, 292): s = 292 + (x - 222) % 60; dy = int(round((x - s) * k)); c = o[:, s]; o[:, x] = np.roll(c, dy, 0)
    return maior(o)
def _pecas():
    pad = lambda a: np.pad(a, ((F, F), (F, F), (0, 0))); b = recorta(SAI / 'uira/correb_s1.png'); t = recorta(SAI / 'uira/tronco_s1.png'); p = {}
    tr = pega(t, P_TRON); cab = pega(t, P_CAB); m = np.zeros(t.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(P_CAB)], 1); m2 = m.copy(); cv2.circle(m2, (476, 262), 26, 0, -1); tr[..., 3][m2 > 0] = 0
    p |= dict(tronco=tr, cabeca=cab, saia=pega(t, P_SAIA), ombro=pega(t, P_OMBR), bra=pega(b, P_BRA), ante=pega(b, P_ANTE), bra_l=pega(b, P_BRA_L), ante_l=pega(b, P_ANTE_L), lanca=_lanca(b), coxa=pega(t, P_COXA), canela=pega(t, P_CANELA), bota=pega(t, P_BOTA))
    p['ombro'][..., 3][m > 0] = 0; x = p['ante']; yy, xx = np.mgrid[0:832, 0:832]; x[..., 3][(xx < 229)] = 0
    return {k: pad(v) for k, v in p.items()}
def _vento(im, u, a):
    """Cabelo e fita ondulam para tras: quanto mais longe da cabeca, mais mexem."""
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); k = np.clip((438 + F - xx) / 140, 0, 1); dy = a * k * np.sin(4 * pi * u - k * 2.6) - a * .35 * k
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; o = cv2.remap(pm, xx, yy + dy, cv2.INTER_LINEAR); al = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / al, 0, 255); return o
def ciclo(nome):
    p = _pecas(); c = CIC[nome]; f = lambda q: (q[0] + F, q[1] + F); g = lambda im, piv, ang, para, tom=1.: gira(im, f(piv), ang, para, tom); chao = 712 - 45 + F; out = []; I = lambda q: (int(q[0]), int(q[1]))
    vira = lambda q, piv, para, ang: (para[0] + (q[0] - piv[0]) * cos(radians(ang)) + (q[1] - piv[1]) * sin(radians(ang)), para[1] - (q[0] - piv[0]) * sin(radians(ang)) + (q[1] - piv[1]) * cos(radians(ang)))
    vet = lambda ang, l: (l * sin(radians(ang)), l * cos(radians(ang))); alvo = lambda a, b: np.degrees(np.arctan2(b[0] - a[0], b[1] - a[1]))
    for i in range(c['n']):
        u = i / c['n']; q = (QUAD[0] + F, QUAD[1] + F + c['desce'] + c['bob'] * cos(4 * pi * (u - c['fb']))); lean = c['lean'] + c['dl'] * cos(4 * pi * (u - c['fb'] - .06)); s = cos(2 * pi * (u - .03)); T = np.zeros_like(p['tronco'])
        op, ol = vira(OMB_P, QUAD, q, lean), vira(OMB_L, QUAD, q, lean); op = (op[0] - 5 * s, op[1]); ol = (ol[0] + 7 * s, ol[1])
        def braco(t, b, a, sup, cot, mao, om, cfg, sg, tom, meio=None):
            th = cfg[0] + sg * cfg[1] * s + lean * .5; fl = th + cfg[2] + sg * cfg[3] * s; co = vet(th, hypot(cot[0] - sup[0], cot[1] - sup[1])); co = (om[0] + co[0], om[1] + co[1]); ma = vet(fl, hypot(mao[0] - cot[0], mao[1] - cot[1])); ma = (co[0] + ma[0], co[1] + ma[1])
            if tom < 1:      # parte do braco de tras que o tronco cobria no desenho
                x = np.zeros_like(t); fim = (om[0] + (co[0] - om[0]) * .75, om[1] + (co[1] - om[1]) * .75)
                for w, cc in ((38, (0, 0, 0, 255)), (30, (198 * tom, 132 * tom, 92 * tom, 255))): cv2.line(x, I(om), I(fim), cc, w)
                t = sobre(t, x)
            t = sobre(t, g(b, sup, th - alvo(sup, cot), om, tom)); 
            if meio is not None: t = sobre(t, g(meio, (257, 374.5), c['lanca'][0] + c['lanca'][1] * s, ma))
            return sobre(t, g(a, cot, fl - alvo(cot, mao), co, tom))
        T = braco(T, p['bra_l'], p['ante_l'], OMB_L, COT_L, MAO_L, ol, c['bl'], 1, .80)
        for k, tom, dx in ((.5, .66, 12), (0, 1., -4)):
            x, alt, pe = chave(PE[nome], (u + k) % 1); h = (q[0] + dx, q[1]); pe += PLANO; j, t = ik(h, (QUAD[0] + F + x, chao + 45 - alt - _fundo(pe)), COXA, CANELA, -1); cx = g(p['coxa'], (376, 474), -(A(h, j) - A((376, 474), JOELHO)), h, tom)
            r = np.zeros_like(T); [cv2.circle(r, I(j), w, cc, -1) for w, cc in ((34, (0, 0, 0, 255)), (28, (44 * tom, 62 * tom, 42 * tom, 255)))]
            T = sobre(T, g(p['bota'], TORN, -pe, t, tom)); T = sobre(T, r); T = sobre(T, cx); T = sobre(T, g(p['canela'], JOELHO, -(A(j, t) - A(JOELHO, TORN)), j, tom)); T = sobre(T, g(p['bota'], TORN, -pe, t, tom))
        T = sobre(T, g(p['saia'], CINTO, lean + c['saia'] * sin(4 * pi * (u - c['fb'] - .08)), vira(CINTO, QUAD, q, lean))); T = sobre(T, g(p['tronco'], QUAD, lean, q))
        T = sobre(T, g(_vento(p['cabeca'], u, c['vento']), PESCOCO, lean * (1 - c['cab']) - 1.6 * cos(4 * pi * (u - c['fb'] - .1)), vira(PESCOCO, QUAD, q, lean)))
        T = braco(T, p['bra'], p['ante'], OMB_P, COT_P, MAO_P, op, c['bp'], -1, 1., p['lanca']); T = sobre(T, g(p['ombro'], QUAD, lean, (q[0] - 5 * s, q[1])))
        y1 = int(op[1]) + 40; z = T[:y1, :, 3].copy(); fe = cv2.morphologyEx((z > 128).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))); fe[:, :int(op[0]) - 60] = 0; fe[:, int(op[0]) + 130:] = 0      # frestas entre cabelo, pescoco e ombreira
        n = (fe > 0) & (z < 200); T[:y1][n] = T[:y1][n] + np.float32([20, 15, 13, 255]) * (1 - T[:y1][n][:, 3:] / 255)
        a = np.maximum(T[..., 3:], 1) / 255; T[..., :3] = np.clip(T[..., :3] / a, 0, 255); out.append(T.astype(np.float32))
    return out, (QUAD[0] + F, chao + 45)
if __name__ == '__main__':
    W = Image.new('RGB', (6 * 420, 4 * 420), (90, 104, 104))
    for r, n in enumerate(CIC):
        for i, a in enumerate(ciclo(n)[0]): im = Image.fromarray(a.astype(np.uint8)).crop((110, 230, 990, 1000)).resize((480, 420)); W.paste(im, (i % 6 * 420 - 30, (r * 2 + i // 6) * 420), im)
    W.save(FONTE / 'previas/boneco.png')
