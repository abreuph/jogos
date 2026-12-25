"""Cyber-Samurai Titan: armadura preta e vinho, chifres e espadas de energia azul."""
from comum import *
PRE = ((34, 28, 44), (62, 54, 74), (104, 94, 118)); PRT = escurece(PRE, .78); VIN = ((92, 20, 38), (150, 36, 52), (212, 74, 78)); VIT = escurece(VIN, .74)
CIA = (70, 236, 255); LAM = ((40, 170, 220), (120, 240, 255), (240, 255, 255)); OUR = ((130, 84, 36), (196, 140, 58), (240, 200, 110))
W, H, OX, OY = 280, 176, 126, 162
def samurai(hip=(0, -46), sho=(2, -76), hf=(-20, -40), hb=(26, -42), ff=(-13, 0), fb=(14, 0), lf=(-.7, .75), lb=(.75, .7), cot=1, cotb=1, af=0, ab=0, pano=0, aura=0, dano=0, cab=(0, 0), rast=None):
    cv = Cv(W, H, OX, OY); x, y = sho; a, b = hip
    def perna(q, f, g, p1, p2):
        j, p = ik(q, (f[0], f[1] - 6), 20, 21, -1); cv.limb(q, j, 5.5, 4, p1, sh=2); cv.limb(j, p, 4, 3.4, p1, sh=2)
        cv.plate(j, p, [(.12, -4), (.5, -6), (.95, -4), (.95, 4), (.5, 5), (.12, 4)], p1, hl=2, sh=2); cv.plate(j, p, [(.3, -2), (.85, -2), (.85, 1), (.3, 1)], p2, ol=None); cv.poly([(j[0] - 5, j[1] - 4), (j[0] + 2, j[1] - 6), (j[0] + 6, j[1]), (j[0] + 1, j[1] + 6), (j[0] - 4, j[1] + 4)], p2); cv.px(j[0], j[1] - 1, CIA, 2, 2)
        c, s = math.cos(g), math.sin(g); F = lambda u, v: (p[0] + u * c - v * s, p[1] + u * s + v * c); cv.poly([F(-6, -1), F(3, -3), F(9, 2), F(13, 3), F(13, 6), F(-6, 6)], p1, hl=1, sh=2); cv.poly([F(0, -2), F(4, -3), F(8, 1), F(1, 2)], p2, ol=None)
    def espada(m, d, k=1.):
        L = math.hypot(*d); d = (d[0] / L, d[1] / L); n = (-d[1], d[0]); P = lambda u, v: (m[0] + d[0] * u + n[0] * v, m[1] + d[1] * u + n[1] * v)
        cv.poly([P(-11, -1.5), P(4, -1.5), P(4, 1.5), P(-11, 1.5)], VIN)
        cv.poly([P(6, -2), P(26 * k, -4), P(44 * k, -8), P(38 * k, -1), P(26 * k, 2), P(6, 2)], LAM); cv.poly([P(4, -5), P(7, -5), P(7, 5), P(4, 5)], OUR)
    def braco(s, h, d, p1, p2, c, k=1.):
        e, m = ik(s, h, 18, 18, c); cv.limb(s, e, 4.4, 4, p1, sh=2); cv.limb(e, m, 4, 3.4, p1, sh=2); cv.plate(e, m, [(.1, -5), (.8, -4.5), (.8, 4.5), (.1, 5)], p2, sh=2)
        P = local(e, m); cv.poly([P(-10, -5), P(-15, -11), P(-5, -5)], LAM)
        if d: espada(m, d, k)
        cv.ell(m, 3.6, 3.6, VAZ)
    def ombro(s, p2, g=1):
        for k in range(3): cv.poly([(s[0] - 9 - k * g, s[1] - 6 + k * 5), (s[0] + 9 - k * g, s[1] - 7 + k * 5), (s[0] + 10 - k * g, s[1] - 1 + k * 5), (s[0] - 10 - k * g, s[1] + 1 + k * 5)], p2 if k == 1 else (PRE if p2 is VIN else PRT), sh=2)
    for k in range(5 if aura else 0):      # chamas azuis em volta
        u = -32 + k * 16; z = 20 + (k * 7 + aura * 5) % 15; cv.poly([(x + u, y + 16), (x + u - 4, y + 2), (x + u + 1, y - z), (x + u + 5, y), (x + u + 6, y + 14)], LAM, ol=None)
    t = pano * 9                                                                              # capa rasgada de energia
    cv.poly([(a + 2, b - 6), (a - 14, b - 2), (a - 22 - t, b + 10 - t * .8), (a - 18 - t, b + 13 - t * .5), (a - 24 - t, b + 22 - t), (a - 13 - t * .5, b + 18), (a - 8, b + 25), (a - 2, b + 10)], ((24, 110, 150), (44, 180, 206), LAM[1]), sh=2)
    for k in (-1, 1): cv.limb((x - 6 + k * 3, y - 2), (x - 12 + k * 9, y - 24 - k * 2), 1.7, 1.7, VIN); cv.px(x - 13 + k * 9, y - 19 - k * 2, OUR[1], 4, 2)   # espadas nas costas
    braco((x + 13, y + 4), hb, lb, PRT, VIT, cotb); perna((a + 6, b), fb, ab, PRT, VIT); ombro((x + 15, y), VIT, -1); perna((a - 5, b), ff, af, PRE, VIN)
    cv.stamp(cv.m_poly([(x - 9, y + 6), (x + 11, y + 6), (a + 7, b - 1), (a - 7, b - 1)]), PRE, sh=3)
    for i in range(3): cv.px(a - 5 + (x - a) * i / 4, b - 6 - i * 5, VIN[1], 12, 2); cv.px(a + (x - a) * i / 4, b - 6 - i * 5, CIA, 2, 2)
    for u, p2 in ((9, VIT), (-11, VIN), (-1, VIN)):                                             # saiote em placas
        for k in range(3): cv.poly([(a + u - 5 - k * .6, b - 3 + k * 6), (a + u + 5 + k * .6, b - 3 + k * 6), (a + u + 6 + k * .6, b + 3 + k * 6), (a + u - 6 - k * .6, b + 3 + k * 6)], p2 if k == 2 else (PRT if p2 is VIT else PRE), sh=2)
    cv.px(a - 9, b - 5, OUR[1], 19, 3); cv.px(a - 9, b - 3, OUR[0], 19, 1)
    cv.poly([(x - 14, y - 4), (x - 8, y - 8), (x + 11, y - 8), (x + 16, y - 3), (x + 14, y + 8), (x + 5, y + 14), (x - 6, y + 14), (x - 13, y + 8)], PRE, hl=2, sh=2)
    cv.poly([(x - 2, y - 7), (x + 11, y - 7), (x + 13, y + 1), (x + 6, y + 6), (x - 1, y + 1)], VIN, sh=2); cv.line([(x - 9, y + 2), (x - 3, y + 6), (x - 3, y + 11)], CIA, 1); cv.line([(x + 12, y + 3), (x + 9, y + 8), (x + 2, y + 13)], CIA, 1); luz(cv, (x + 6, y + 9), 1.8, CIA)
    hx, hy = x + 4 + cab[0], y - 15 + cab[1]; cv.limb((hx - 1, hy + 4), (x + 1, y - 5), 4, 5, VAZ)
    cv.poly([(hx - 4, hy + 2), (hx - 13, hy + 7), (hx - 9, hy - 3), (hx - 5, hy - 9), (hx + 3, hy - 10), (hx + 8, hy - 5), (hx + 7, hy + 1)], PRE, hl=2, sh=2)
    cv.poly([(hx - 1, hy - 2), (hx + 8, hy - 2), (hx + 8, hy + 4), (hx + 4, hy + 9), (hx, hy + 7)], VIN, sh=2); cv.px(hx + 1, hy - 1, OUT, 8, 3); cv.px(hx + 3, hy, CIA, 5, 1); cv.px(hx + 6, hy, (255, 255, 255), 2, 1)
    for k in range(3): cv.px(hx + 2 + k * 2, hy + 5, OUT, 1, 2)
    cv.poly([(hx - 1, hy - 8), (hx - 8, hy - 15), (hx - 9, hy - 26), (hx - 4, hy - 17), (hx + 3, hy - 9)], LAM); cv.poly([(hx + 3, hy - 9), (hx + 10, hy - 16), (hx + 9, hy - 28), (hx + 15, hy - 17), (hx + 8, hy - 7)], LAM); cv.ell((hx + 3, hy - 8), 2.6, 2.6, OUR)
    braco((x - 12, y + 4), hf, lf, PRE, VIN, cot); ombro((x - 13, y), VIN)
    if rast:
        c, r, g0, g1 = rast; d = np.hypot(cv.xx - OX - c[0], cv.yy - OY - c[1]); an = np.degrees(np.arctan2(cv.yy - OY - c[1], cv.xx - OX - c[0])); k = np.clip((an - g0) / (g1 - g0), 0, 1); m = (an > g0) & (an < g1) & (d < r) & (d > r - 10 * np.sin(k * math.pi)) & (cv.a[..., 3] == 0); cv.paint(m, LAM[1]); cv.paint(m & (d > r - 3), LAM[2])
    if dano:
        for q in ((x - 18, y - 10, -1), (x + 20, y - 6, 1), (a + 12, b, 1)): faisca(cv, *q, LAM[1])
    return cv.img()
def anims():
    S = samurai; es = [S(hip=(-2, -38), sho=(4, -66), hf=(-24, -36), hb=(32, -36), ff=(-22, 0), fb=(20, 0), lf=(-1, .1), lb=(1, .55), aura=k + 1, pano=k * .4) for k in range(3)]
    return dict(
        idle=[S(sho=(2, -76 + b), hf=(-20, -40 + b), hb=(26, -42 + b), pano=b * .2) for b in (0, 1, 2, 1)],
        anda=[S(hip=(-2, -43 - u * 2), sho=(9, -71 - u * 2), ff=(f[0] - 2, f[1]), fb=(t[0] + 2, t[1]), hf=(-18 - c * 6, -44), hb=(30 + c * 5, -44), lf=(-1, .35), lb=(.9, .35), af=-.3 if f[1] < -3 else 0, ab=-.3 if t[1] < -3 else 0, pano=1 + u * .4) for f, t, u, c in ciclo(8, 19, 9)],
        corte_a=[S(hip=(-3, -44), sho=(-3, -74), hf=(-14, -106), hb=(-2, -104), ff=(-20, 0), fb=(15, 0), lf=(-.75, -.7), lb=(-.45, -1), cot=1, cotb=-1)],
        corte_b=[S(hip=(6, -38), sho=(15, -65), hf=(38, -44), hb=(46, -50), ff=(-24, 0), fb=(28, 0), lf=(1, .28), lb=(1, .02), pano=1, rast=((14, -62), 76, -86, 26))],
        estocada=[S(hip=(8, -36), sho=(20, -61), hf=(-14, -56), hb=(55, -58), ff=(-32, 0), fb=(32, 0), lf=(-1, -.2), lb=(1, 0), pano=2)],
        onda=[S(hip=(0, -42), sho=(3, -71), hf=(16, -62), hb=(18, -60), ff=(-20, 0), fb=(20, 0), lf=(.8, -1), lb=(-.7, -1), cot=1, cotb=1, aura=1), S(hip=(3, -40), sho=(9, -68), hf=(-26, -52), hb=(44, -58), ff=(-24, 0), fb=(24, 0), lf=(-1, .5), lb=(1, .5), pano=1)],
        especial_a=es, especial_b=[S(hip=(10, -34), sho=(24, -57), hf=(54, -46), hb=(60, -54), ff=(-36, 0), fb=(34, 0), lf=(1, .12), lb=(1, -.12), pano=3)], especial=es[:1],
        dor=[S(hip=(-3, -42), sho=(-11, -70), hf=(-26, -32), hb=(10, -40), ff=(-18, 0), fb=(17, 0), lf=(-.5, 1), lb=(.5, 1), cab=(-4, 1), dano=1)])
if __name__ == '__main__': grava('samurai', W, H, OX, OY, anims())
