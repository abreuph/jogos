"""Tread-Juggernaut: tanque verde-oliva e cobre, duas esteiras, metralhadoras nos bracos e canhoes nos ombros."""
from comum import *
OLI = ((54, 56, 36), (92, 94, 54), (146, 146, 88)); OLE = escurece(OLI, .74); COB = ((106, 52, 32), (168, 88, 46), (224, 142, 82)); BOR = ((38, 32, 36), (68, 60, 62), (106, 96, 94)); CAN = ((48, 48, 62), (84, 84, 100), (136, 136, 152)); LAR = (255, 140, 36)
W, H, OX, OY = 290, 172, 132, 160
def jug(t=0, sho=(0, -72), mf=(34, -58), mb=(54, -62), ang=.75, giro=0, tf=0, tc=0, nucleo=1, inc=0, dano=0, cab=(0, 0), po=0):
    cv = Cv(W, H, OX, OY); x, y = sho
    def esteira(dx, dy, p1, esc):
        c, s = math.cos(inc), math.sin(inc); T = lambda u, v: (dx - 40 + (u + 40) * c + v * s, dy - (u + 40) * s + v * c); b = tuple(tuple(int(v * esc) for v in q) for q in BOR)
        pts = [(-54, -14), (-42, -31), (28, -31), (52, -19), (54, -10), (42, 0), (-42, 0), (-54, -7)]; cv.poly([T(*p) for p in pts], b, hl=2, sh=2); Q = [T(*p) for p in pts]
        d = -t * 2.4                                                                    # gomos que correm
        for i in range(8):
            p, q = Q[i], Q[(i + 1) % 8]; L = math.hypot(q[0] - p[0], q[1] - p[1]); n = ((p[1] - q[1]) / L, (q[0] - p[0]) / L); u = -d % 8; d += L
            while u < L: e = (p[0] + (q[0] - p[0]) * u / L, p[1] + (q[1] - p[1]) * u / L); cv.line([e, (e[0] + n[0] * 5, e[1] + n[1] * 5)], OUT); u += 8
        cv.poly([T(*p) for p in [(-44, -14), (-36, -24), (25, -24), (43, -15), (36, -7), (-36, -7)]], VAZ, sh=2)
        cv.poly([T(*p) for p in [(-32, -29), (20, -29), (32, -17), (22, -12), (-30, -12), (-38, -18)]], p1, hl=2, sh=3)
        for u in (-24, 12): cv.px(*T(u, -25), OUT, 2, 2)
        cv.line([T(-6, -28), T(-6, -13)], p1[0]); cv.poly([T(-24, -22), T(-14, -22), T(-14, -17), T(-24, -17)], COB, ol=None)
        for i in range(6): u = -34 + i * 14; cv.ell(T(u, -7), 5.6, 5.6, CAN if esc == 1 else escurece(CAN)); cv.px(*T(u + 1.6 * math.cos(t + i), -8 + 1.6 * math.sin(t + i)), LAR if esc == 1 else COB[1], 2, 2)
    def metra(s, h, p1, fogo):
        e, m = ik(s, h, 17, 17, 1); P = local(e, m); cv.limb(s, e, 5, 5, VAZ); cv.plate(s, e, [(.2, -6), (.9, -6), (.9, 6), (.2, 6)], p1, sh=2)
        d = (1, (m[1] - e[1]) * .012); P = lambda u, v: (m[0] + u - d[1] * v, m[1] + u * d[1] + v)
        cv.poly([P(-14, -7), P(-3, -9), P(6, -8), P(6, 8), P(-3, 10), P(-14, 7)], p1, hl=2, sh=3); cv.poly([P(-9, 6), P(1, 6), P(0, 15), P(-8, 15)], COB, sh=2)
        for k in range(4): v = -5 + (k * 3 + giro % 3); cv.poly([P(6, v - 1), P(27, v - 1), P(27, v + 1), P(6, v + 1)], CAN, ol=OUT if k in (0, 3) else None)
        for u in (11, 20): cv.poly([P(u, -7), P(u + 3, -7), P(u + 3, 7), P(u, 7)], CAN, sh=2)
        cv.poly([P(26, -6), P(29, -6), P(29, 6), P(26, 6)], VAZ, sh=0)
        if fogo: c = P(36, 0); brilho(cv, c, 7 + giro % 2 * 2, LAR, 8, giro * .4); cv.poly([P(30, -4), P(54, 0), P(30, 4)], FOGO, ol=None)
    def canhao(o, p1, p2, fogo):
        d = (math.cos(ang), -math.sin(ang)); n = (-d[1], d[0]); P = lambda u, v: (o[0] + d[0] * u + n[0] * v, o[1] + d[1] * u + n[1] * v); r = -5 if fogo else 0
        cv.poly([P(6 + r, -5), P(34 + r, -4), P(34 + r, 4), P(6 + r, 5)], p2, hl=2, sh=2); cv.poly([P(14 + r, -6), P(19 + r, -6), P(19 + r, 6), P(14 + r, 6)], p2); cv.poly([P(33 + r, -7), P(40 + r, -7), P(40 + r, 7), P(33 + r, 7)], COB, hl=2, sh=2); cv.poly([P(39 + r, -4), P(41 + r, -4), P(41 + r, 4), P(39 + r, 4)], ((180, 70, 20), LAR, (255, 220, 130)), ol=None)
        cv.poly([P(-14, -8), P(9, -9), P(11, 9), P(-14, 8)], p1, hl=2, sh=3)
        if fogo: brilho(cv, P(44 + r, 0), 9, LAR, 10, .2)
    esteira(12, -9, OLE, .74); canhao((x + 25, y - 12), OLE, escurece(CAN), tc == 2); metra((x + 18, y + 4), mb, OLE, tf)
    cv.limb((x - 20, y - 6), (x - 22, y - 30), 2.6, 2.6, CAN); cv.limb((x - 22, y - 31), (x - 28, y - 34), 2.6, 2.8, CAN)        # chamine
    for k in range(3): r = 3 + k * 1.3; cv.ell((x - 33 - k * 5, y - 39 - k * 6 - t % 4), r, r, ((92, 88, 104), (128, 124, 138), (164, 160, 172)), ol=None)
    esteira(0, 0, OLI, 1)
    cv.poly([(x - 13, -27), (x - 10, -44), (x + 12, -44), (x + 17, -27)], VAZ, hl=2, sh=2); cv.poly([(x - 18, -26), (x - 13, -36), (x + 16, -36), (x + 22, -26)], OLI, hl=2, sh=2); cv.px(x + 8, -33, LAR, 5, 3)
    for i in range(3): cv.px(x - 8, -44 - i * 4, BOR[2], 19, 1)
    cv.poly([(x - 22, y - 5), (x - 13, y - 13), (x + 15, y - 13), (x + 24, y - 4), (x + 21, y + 13), (x + 11, y + 24), (x - 9, y + 24), (x - 20, y + 12)], OLI, hl=3, sh=3)
    cv.poly([(x - 17, y - 6), (x - 11, y - 10), (x - 5, y - 10), (x - 6, y + 9), (x - 15, y + 8)], COB, sh=2); cv.poly([(x + 14, y - 10), (x + 19, y - 5), (x + 18, y + 6), (x + 13, y + 9)], COB, sh=2)
    for k in range(3): cv.line([(x - 15, y + 12 + k * 4), (x - 7 + k, y + 14 + k * 3)], COB[2])
    c = (x + 9, y + 5); cv.poly([(c[0] - 8, c[1] - 5), (c[0], c[1] - 8), (c[0] + 8, c[1] - 5), (c[0] + 8, c[1] + 5), (c[0], c[1] + 9), (c[0] - 8, c[1] + 5)], VAZ, sh=2); luz(cv, c, 5, LAR if nucleo else (90, 50, 36))
    for q in ((-10, 20, -19, -30, -9, -28), (12, 20, 24, -32, 14, -29)): cv.cabo([(x + q[0], y + q[1]), (x + q[2], q[3] - 6), (x + q[4], q[5])], 1.5, COB)
    hx, hy = x + 9 + cab[0], y - 20 + cab[1]; cv.poly([(hx - 9, hy + 6), (hx - 9, hy - 4), (hx - 4, hy - 10), (hx + 4, hy - 10), (hx + 10, hy - 4), (hx + 10, hy + 6)], OLI, hl=2, sh=2); cv.px(hx, hy - 9, COB[1], 3, 5)
    cv.px(hx - 1, hy - 3, OUT, 12, 4); cv.px(hx + 2, hy - 2, LAR, 8, 2); cv.px(hx + 7, hy - 2, (255, 240, 190), 2, 2)
    for k in range(3): cv.px(hx + 1 + k * 3, hy + 3, OUT, 1, 3)
    canhao((x - 22, y - 14), OLI, CAN, tc == 1); metra((x - 17, y + 5), mf, OLI, tf); s = (x - 19, y); cv.poly([(s[0] - 12, s[1] - 7), (s[0] - 5, s[1] - 12), (s[0] + 6, s[1] - 11), (s[0] + 12, s[1] - 4), (s[0] + 11, s[1] + 9), (s[0] - 11, s[1] + 9)], OLI, hl=2, sh=3); cv.poly([(s[0] - 7, s[1] - 5), (s[0] - 2, s[1] - 9), (s[0] + 2, s[1] - 9), (s[0] - 4, s[1] + 6), (s[0] - 8, s[1] + 6)], COB, ol=None); [cv.px(s[0] + 5, s[1] - 6 + k * 5, OLI[0], 2, 2) for k in range(3)]
    if nucleo == 2: brilho(cv, c, 13, LAR, 12, t * .3)
    for k in range(po): r = 9 - k * 1.3; cv.ell((-60 - k * 11, -7 - k * 5 - (t + k) % 3), r, r, ((130, 104, 92), (170, 142, 120), (206, 182, 156)), sh=2)
    if dano:
        for q in ((x - 30, y - 8, -1), (x + 20, y - 12, 1), (30, -32, 1)): faisca(cv, *q)
        cv.line([(x - 12, y - 8), (x - 5, y), (x - 9, y + 7)], OUT)
    return cv.img()
def anims():
    J = jug
    return dict(
        idle=[J(t=0, sho=(0, -72 + b), mf=(30, -48 + b), mb=(52, -54 + b), ang=.55) for b in (0, 1, 2, 1)],
        anda=[J(t=k * .84, sho=(0, -72 + k % 2), mf=(30, -48 + k % 2), mb=(52, -54 + k % 2), ang=.55) for k in range(4)],
        metralha=[J(sho=(-3, -71), mf=(26, -60), mb=(50, -65), ang=.45, giro=k, tf=1) for k in range(3)],
        canhoes=[J(sho=(-4, -70), mf=(26, -42), mb=(48, -48), ang=1.02, tc=k) for k in (1, 2)],
        atropela=[J(t=k * .84, sho=(4, -76), mf=(38, -64), mb=(58, -70), ang=.3, inc=.09, po=4) for k in range(4)],
        especial=[J(t=k, sho=(0, -74), mf=(27, -88), mb=(50, -90), ang=1.25, nucleo=2, tc=k + 1, giro=k) for k in range(2)],
        dor=[J(sho=(-8, -68), mf=(14, -36), mb=(38, -40), ang=.1, nucleo=0, dano=1, cab=(-4, 3))])
if __name__ == '__main__': grava('juggernaut', W, H, OX, OY, anims())
