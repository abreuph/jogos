"""Pernas articuladas: coxa, canela e bota recortadas do proprio desenho da corrida, animadas com cinematica inversa."""
from pixel import *
from math import cos, sin, pi, radians, degrees, atan2
from manequim import ik
QUADRIL, JOELHO, TORN = (376, 474), (441, 556), (486, 652)
P_COXA = [(330, 486), (345, 462), (376, 436), (410, 440), (428, 450), (474, 515), (474, 548), (440, 568), (404, 566), (398, 540), (360, 514)]
P_CANELA = [(400, 556), (440, 548), (474, 538), (492, 575), (486, 592), (502, 632), (502, 640), (468, 662), (460, 660), (420, 600), (402, 600)]
P_BOTA = [(462, 654), (501, 630), (522, 640), (560, 630), (566, 652), (540, 680), (486, 702), (462, 690)]
APAGA = [(90, 480), (238, 466), (258, 482), (286, 492), (304, 492), (332, 484), (348, 468), (376, 443), (412, 446), (440, 457), (480, 470), (520, 484), (556, 497), (575, 530), (640, 540), (640, 760), (90, 760)]

def pega(im, pol):
    m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(pol)], 255); o = im.copy(); o[..., 3] = np.minimum(o[..., 3], m); return o
def gira(p, piv, ang, para, tom=1.):
    M = cv2.getRotationMatrix2D(piv, ang, 1.0); M[0, 2] += para[0] - piv[0]; M[1, 2] += para[1] - piv[1]
    q = p.copy(); q[..., :3] *= q[..., 3:] / 255 * tom; return cv2.warpAffine(q, M, (p.shape[1], p.shape[0]), flags=cv2.INTER_LINEAR)
def sobre(b, c):
    a = c[..., 3:] / 255; return b * (1 - a) + c
def prepara():
    im = recorta(SAI / 'uira/correb_s1.png'); corpo = im.copy(); m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(APAGA)], 1); corpo[..., 3][m > 0] = 0
    return corpo, pega(im, P_COXA), pega(im, P_CANELA), pega(im, P_BOTA)
A = lambda a, b: degrees(atan2(b[1] - a[1], b[0] - a[0]))
def perna(tela, pc, q, torn, pe, tom):
    coxa, can, bota = pc; L1 = np.hypot(JOELHO[0] - QUADRIL[0], JOELHO[1] - QUADRIL[1]); L2 = np.hypot(TORN[0] - JOELHO[0], TORN[1] - JOELHO[1])
    j, t = ik(q, torn, L1, L2, -1)       # y para baixo: joelho para a frente
    c = np.zeros_like(tela)
    c = sobre(c, gira(bota, TORN, -pe, t, tom)); c = sobre(c, gira(coxa, QUADRIL, -(A(q, j) - A(QUADRIL, JOELHO)), j if False else q, tom))
    r = np.zeros_like(tela); cv2.circle(r, (int(j[0]), int(j[1])), 33, (0, 0, 0, 255), -1); cv2.circle(r, (int(j[0]), int(j[1])), 28, (48 * tom, 66 * tom, 46 * tom, 255), -1); c = sobre(c, r)
    c = sobre(c, gira(coxa, QUADRIL, -(A(q, j) - A(QUADRIL, JOELHO)), q, tom)); c = sobre(c, gira(can, JOELHO, -(A(j, t) - A(JOELHO, TORN)), j, tom)); c = sobre(c, gira(bota, TORN, -pe, t, tom)); return sobre(tela, c)
def ciclo(n, passo, apoio, sobe, bob, lean, desce=0):
    """n quadros. passo = meia passada, apoio = fracao no chao, sobe = altura do pe no ar."""
    corpo, *pc = prepara(); H = 960; pad = lambda im: np.pad(im, ((60, 68), (120, 120), (0, 0))); corpo = pad(corpo); pc = [pad(p) for p in pc]; out = []
    global QUADRIL, JOELHO, TORN
    o = (QUADRIL, JOELHO, TORN); QUADRIL, JOELHO, TORN = [(x + 120, y + 60) for x, y in o]; chao = 712 + 60 - 45
    for i in range(n):
        u = i / n; dy = -bob * cos(4 * pi * (u - .02)) + desce; q = (QUADRIL[0] - 6, QUADRIL[1] + dy); t = np.zeros_like(corpo)
        for k, tom in ((.5, .62), (0, 1.)):
            v = (u + k) % 1
            if v < apoio: w = v / apoio; x = passo * (1 - 2 * w); y = chao; pe = 22 * max(0, 1 - w * 4) * -1 + 34 * max(0, w - .6) / .4; y -= 20 * max(0, w - .7) / .3
            else:
                w = (v - apoio) / (1 - apoio); e = .5 - .5 * cos(pi * w); x = -passo + 2 * passo * e; y = chao - 20 * (1 - w) ** 3 - sobe * sin(pi * w ** .72); pe = 34 + (62 - 34) * sin(pi * min(1, w * 1.4) / 2) if w < .45 else 62 - 84 * (w - .45) / .55
            t = perna(t, pc, (q[0] + (10 if k == 0 else -12), q[1]), (q[0] + x, y), pe, tom)
        M = cv2.getRotationMatrix2D((QUADRIL[0], QUADRIL[1]), lean + 1.2 * sin(4 * pi * u), 1.0); M[1, 2] += dy; c = corpo.copy(); c[..., :3] *= c[..., 3:] / 255; c = cv2.warpAffine(c, M, (c.shape[1], c.shape[0]), flags=cv2.INTER_LINEAR); t = sobre(t, c)
        a = np.maximum(t[..., 3:], 1) / 255; t[..., :3] = np.clip(t[..., :3] / a, 0, 255); out.append(t.astype(np.float32))
    piv = (QUADRIL[0], chao + 45); QUADRIL, JOELHO, TORN = o; return out, piv
if __name__ == '__main__':
    q, p = ciclo(10, 92, .40, 120, 9, 0, 14); w, p = ciclo(8, 58, .58, 38, 5, 9, 10); W = Image.new('RGB', (1900, 760), (90, 100, 110))
    for i, a in enumerate(q): im = Image.fromarray(a.astype(np.uint8)).resize((380, 340)); W.paste(im, (i % 10 * 170, 0), im)
    for i, a in enumerate(w): im = Image.fromarray(a.astype(np.uint8)).resize((380, 340)); W.paste(im, (i % 10 * 170, 370), im)
    W.save(UIRA / 'arte_fonte/previas/r.png')
