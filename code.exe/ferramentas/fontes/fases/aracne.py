"""Arachne-Core: aranha de aco com olhos azuis; em cima, garra, laser e broca."""
from comum import *
ACO = ((56, 62, 78), (98, 106, 124), (156, 166, 182)); ACE = escurece(ACO, .72); CLA = ((104, 112, 126), (154, 164, 178), (212, 220, 230)); CIA = (66, 214, 255); LUZ = ((30, 130, 200), CIA, (220, 250, 255))
W, H, OX, OY = 290, 176, 134, 162
PE = [(-62, 0), (-34, 0), (12, 0), (52, 0)]; PT = [(-48, -7), (-18, -9), (38, -9), (68, -7)]
def aracne(c=(-10, -50), pf=PE, pt=PT, garra=(-30, -106), laser=(40, -100), broca=(66, -60), ag=(.8, .5), al=(1, .35), giro=0, nucleo=1, tiro=0, boca=0, dano=0, cab=(0, 0), ab=0):
    cv = Cv(W, H, OX, OY); a, b = c
    def perna(q, f, p1, lado, k):
        j = (q[0] + (f[0] - q[0]) * .55, min(q[1], f[1] - 30) - 14); w = (f[0] - (f[0] - j[0]) * .32, f[1] - 19)
        cv.limb(q, j, 3.6, 3, p1, sh=2); cv.plate(q, j, [(.2, -4.5), (.85, -4), (.85, 4), (.2, 4.5)], p1, sh=2); cv.limb(j, w, 2.8, 2.6, p1); cv.plate(j, w, [(.15, -4.5), (.9, -4), (.9, 4), (.15, 4.5)], p1, sh=2)
        cv.poly([(w[0] - 4, w[1]), (w[0] + 4, w[1] - 1), (f[0] + 2, f[1]), (f[0] - 1, f[1])], k, sh=2); luz(cv, j, 2.6, CIA); luz(cv, w, 1.6, CIA)
    def braco(s, h, p1, l=27):
        e, m = ik(s, h, l, l, -1 if h[0] < s[0] + 8 else -1); cv.limb(s, e, 3, 2.8, VAZ); cv.plate(s, e, [(.15, -4.5), (.85, -4), (.85, 4), (.15, 4.5)], p1, sh=2); cv.limb(e, m, 2.8, 2.6, VAZ); cv.plate(e, m, [(.15, -4), (.8, -4), (.8, 4), (.15, 4)], p1, sh=2)
        cv.cabo([(s[0] - 3, s[1] - 5), ((s[0] + e[0]) / 2 - 13, (s[1] + e[1]) / 2 - 3), (e[0] - 3, e[1] - 4)], 1); luz(cv, e, 3, CIA); return m
    def eixo(m, d):
        L = math.hypot(*d); d = (d[0] / L, d[1] / L); n = (-d[1], d[0]); return lambda u, v: (m[0] + d[0] * u + n[0] * v, m[1] + d[1] * u + n[1] * v)
    for i, q in enumerate(((-20, 6), (-8, 10), (16, 10), (24, 6))): perna((a + q[0], b + q[1]), pt[i], ACE, 1, ACE)
    m = braco((a + 12, b - 16), broca, ACE); P = eixo(m, (1, .3)); cv.ell(m, 5, 5, CLA, sh=2); cv.poly([P(3, -7), P(8, -8), P(8, 8), P(3, 7)], CLA, sh=2); cv.poly([P(8, -7), P(34, 0), P(8, 7)], ACO, hl=2, sh=2)
    for k in range(5): u = 10 + (k * 5 + giro * 1.7) % 23; r = 7 * (1 - (u - 8) / 26); cv.line([P(u, -r), P(u + 3, r)], OUT); cv.line([P(u + 1, -r), P(u + 4, r)], CLA[2])
    # abdome
    cv.ell((a, b), 31, 25, ACO, hl=3, sh=4); D = cv.m_ell((a, b), 31, 25)
    for u in (-17, -4, 9): k = np.abs(np.hypot((cv.xx - OX - a - u - 34) / 1.05, cv.yy - OY - b) - 36) < .7; cv.paint(D & k, ACO[0])
    cv.paint(D & (np.abs(cv.yy - OY - b - 9) < .6), ACO[0]); cv.poly([(a - 19, b - 13), (a - 9, b - 20), (a - 3, b - 20), (a - 13, b - 9)], CLA, ol=None)
    for p in ((-24, -4), (-12, 4), (2, 13), (-2, -18)): cv.px(a + p[0], b + p[1], OUT, 2, 2)
    [cv.cabo([(a - 25 + k * 5, b + 10 + k * 3), (a - 8 + k * 3, b + 30), (a + 8 + k * 6, b + 17 - k * 2)], 1.2) for k in (0, 1)]
    cv.poly([(a - 1, b - 16), (a + 10, b - 15), (a + 10, b - 5), (a - 1, b - 6)], VAZ); cv.px(a + 2, b - 13, LUZ[1] if nucleo else (50, 60, 80), 6, 6); cv.px(a + 2, b - 13, LUZ[2] if nucleo else (70, 80, 100), 3, 2); luz(cv, (a - 21, b + 5), 3, CIA)
    for i, q in enumerate(((-22, 12), (-10, 17), (8, 17), (24, 17))): perna((a + q[0], b + q[1]), pf[i], ACO, 0, CLA)
    # cabeca
    hx, hy = a + 33 + cab[0], b + 6 + cab[1]
    for k, s in ((0, 1), (7, .8)): cv.poly([(hx + 2 + k, hy + 8), (hx + 7 + k, hy + 8), (hx + 9 + k + boca, hy + 15), (hx + 3 + k + boca, hy + 22), (hx + 3 + k + boca, hy + 14)], CLA if k else ACO, sh=2)
    cv.poly([(hx - 14, hy - 8), (hx - 6, hy - 15), (hx + 6, hy - 14), (hx + 15, hy - 5), (hx + 16, hy + 4), (hx + 9, hy + 11), (hx - 5, hy + 12), (hx - 14, hy + 5)], ACO, hl=2, sh=3); cv.poly([(hx - 6, hy - 14), (hx + 4, hy - 13), (hx + 3, hy - 8), (hx - 7, hy - 8)], CLA, ol=None)
    e = CIA if nucleo else (50, 70, 100); luz(cv, (hx + 3, hy - 3), 3.6, e); luz(cv, (hx + 11, hy - 2), 2.8, e); luz(cv, (hx + 6, hy + 5), 2.6, e); luz(cv, (hx - 5, hy + 2), 2, e)
    # laser e garra
    m = braco((a + 4, b - 20), laser, ACO, 30); P = eixo(m, al); cv.poly([P(-7, -6), P(9, -7), P(11, 7), P(-7, 6)], ACO, hl=2, sh=2); cv.poly([P(10, -5), P(20, -3), P(20, 3), P(10, 5)], CLA, sh=2); cv.poly([P(20, -2), P(27, 0), P(20, 2)], LUZ, ol=None); cv.poly([P(-2, -4), P(5, -4), P(5, 0), P(-2, 0)], LUZ, ol=None)
    if tiro: brilho(cv, P(26, 0), 8, CIA, 8, tiro)
    m = braco((a - 12, b - 18), garra, ACO, 30); P = eixo(m, ag); w = 4 + ab; cv.ell(m, 5, 5, CLA, sh=2); luz(cv, m, 2, CIA)
    cv.poly([P(2, -4), P(8, -7 - w), P(19, -6 - w), P(27, -1 - ab * .5), P(17, -1 - w), P(8, 0)], ACO, hl=1, sh=2); cv.poly([P(2, 4), P(8, 7 + w), P(19, 6 + w), P(27, 1 + ab * .5), P(17, 1 + w), P(8, 0)], CLA, hl=1, sh=2)
    if nucleo == 2: brilho(cv, (a + 5, b - 11), 12, CIA, 12, tiro)
    if dano:
        for q in ((a - 20, b - 22, -1), (a + 24, b - 16, 1), (hx + 12, hy - 10, 1)): faisca(cv, *q, (190, 245, 255))
        cv.line([(a - 14, b - 16), (a - 6, b - 6), (a - 11, b + 4)], OUT)
    return cv.img()
def anims():
    A = aracne
    def passo(k):
        o = []
        for g, L in ((0, PE), (1, PT)):
            l = []
            for i, (x, y) in enumerate(L): f = (k / 8 + (i + g) % 2 * .5) * 2 * math.pi; l.append((x + 11 * math.cos(f), y - max(0, 12 * math.sin(f))))
            o.append(l)
        return o
    ps = [passo(k) for k in range(8)]; an = [A(c=(-10, -50 - abs(math.sin(k * math.pi / 2)) * 2), pf=f, pt=t, giro=k) for k, (f, t) in enumerate(ps)]
    lg = [(-66, 0), (-38, 0), (26, 0), (60, 0)]
    return dict(
        idle=[A(c=(-10, -50 + b), garra=(-30, -106 + b * 2), laser=(40, -100 + b), broca=(66, -60 - b), giro=k) for k, b in enumerate((0, 1, 2, 1))], anda=an, anda_b=an[2:3],
        garra=[A(c=(-14, -50), garra=(-54, -92), ag=(-.4, -1), ab=5), A(c=(4, -46), garra=(50, -62), ag=(1, .15), ab=2, boca=2, cab=(3, 0))],
        laser=[A(c=(-14, -48), laser=(36, -56), al=(1, .06), garra=(-40, -100), tiro=k) for k in (.1, .5)],
        broca=[A(c=(2, -46), broca=(74, -56), giro=k * 2, garra=(-26, -104), laser=(26, -106), cab=(2, 0)) for k in range(3)],
        salto=[A(c=(-8, -62), pf=[(-40, -18), (-22, -12), (14, -12), (34, -18)], pt=[(-30, -22), (-10, -18), (24, -18), (46, -22)], garra=(-44, -112), laser=(20, -120), broca=(60, -84))],
        especial=[A(c=(-10, -42), pf=lg, garra=(-52, -102), ag=(-.5, -1), laser=(28, -106), al=(.5, -1), broca=(62, -80), ab=4, nucleo=2, tiro=k, boca=2) for k in (0, .26)],
        dor=[A(c=(-16, -42), pf=lg, garra=(-56, -76), ag=(-1, .3), laser=(20, -84), al=(.7, .7), broca=(50, -34), nucleo=0, dano=1, cab=(-3, 4))])
if __name__ == '__main__': grava('aracne', W, H, OX, OY, anims())
