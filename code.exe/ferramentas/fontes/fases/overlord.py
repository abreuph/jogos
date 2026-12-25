"""Overlord-Phantom, o ultimo chefao: armadura branca e dourada, asas de cristal roxo, flutua."""
from comum import *
BRA = ((146, 138, 170), (212, 208, 226), (255, 255, 255)); BRE = escurece(BRA, .76); OUR = ((150, 92, 36), (218, 158, 62), (255, 220, 128)); ROX = ((78, 34, 130), (138, 66, 206), (206, 140, 255)); CRI = ((120, 50, 200), (184, 100, 255), (244, 206, 255)); CRE = ((90, 36, 160), (142, 70, 218), (200, 146, 250)); LIL = (206, 120, 255)
W, H, OX, OY = 300, 206, 148, 186
def over(hip=(0, -58), sho=(0, -90), hf=(-24, -62), hb=(28, -64), ff=(-7, -8), fb=(9, -12), asa=1., bate=0, cot=1, cotb=1, orbe=0, mao=1, lam=0, luzes=0, manto=0, dano=0, cab=(0, 0), k0=0):
    cv = Cv(W, H, OX, OY); x, y = sho; a, b = hip
    def asas(s, pal, lado):
        for i, (g, L) in enumerate(((68, 66), (47, 68), (26, 60), (4, 48), (-18, 36))):
            t = math.radians(g * (.55 + .45 * asa) + bate * (1 - i * .12)); d = (lado * math.cos(t), -math.sin(t)); n = (-d[1], d[0]); L *= .72 + .28 * asa; P = lambda u, v: (s[0] + d[0] * u + n[0] * v, s[1] + d[1] * u + n[1] * v)
            cv.poly([P(10, -3), P(22, -7), P(L, -1), P(L * .7, 5), P(18, 5)], pal, hl=2, sh=2); cv.line([P(20, 0), P(L * .4, -2), P(L * .55, 1), P(L * .85, 0)], (255, 236, 255) if pal is CRI else CRI[2], 1)
        for g in (74, 34): t = math.radians(g * (.55 + .45 * asa) + bate); cv.limb(s, (s[0] + lado * 22 * math.cos(t), s[1] - 22 * math.sin(t)), 4, 2.4, BRA if pal is CRI else BRE, sh=2)
        luz(cv, (s[0] + lado * 6, s[1] - 4), 3, LIL)
    def perna(q, f, p1):
        j, p = ik(q, (f[0], f[1] - 5), 21, 22, -1); cv.limb(q, j, 5, 4, VAZ); cv.plate(q, j, [(.05, -6), (.85, -5), (.85, 5), (.05, 6)], p1, sh=2); cv.limb(j, p, 3, 2.6, VAZ); cv.plate(j, p, [(.08, -5), (.5, -5.5), (1, -3), (1, 3), (.5, 5), (.08, 5)], p1, sh=2)
        cv.poly([(j[0] - 4, j[1] - 5), (j[0] + 5, j[1] - 5), (j[0] + 5, j[1] + 3), (j[0], j[1] + 7), (j[0] - 4, j[1] + 3)], OUR, sh=2); cv.poly([(p[0] - 4, p[1] - 1), (p[0] + 4, p[1] - 1), (p[0] + 7, p[1] + 6), (p[0] + 3, p[1] + 9), (p[0] - 2, p[1] + 4)], p1, sh=2)
        cv.poly([(p[0] - 7, p[1] + 1), (p[0] - 3, p[1] + 1), (p[0] - 5 + k0 % 2, p[1] + 12 + k0 % 3 * 2)], (LIL, (236, 180, 255), (255, 255, 255)), ol=None)
    def braco(s, h, p1, c, l):
        e, m = ik(s, h, 18, 18, c); P = local(e, m); cv.limb(s, e, 3.6, 3.4, VAZ); cv.plate(s, e, [(.3, -4.5), (.85, -4.5), (.85, 4.5), (.3, 4.5)], p1, sh=2); cv.limb(e, m, 3.4, 3, VAZ); cv.plate(e, m, [(.05, -4), (.6, -6), (.88, -5), (.88, 5), (.6, 6), (.05, 4)], p1, hl=1, sh=2); cv.poly([P(-5, -5), P(-2, -5), P(-2, 5), P(-5, 5)], OUR); cv.ell(e, 3.6, 3.6, OUR)
        if l: cv.poly([P(0, -3), P(22, -5), P(48, -1), P(22, 4), P(0, 3)], CRI, hl=2, sh=1)
        cv.ell(m, 4, 4, ROX)
        if mao: cv.ell(m, 2.2, 2.2, (LIL, (250, 214, 255), (255, 255, 255)), ol=None)
    asas((x + 9, y + 2), CRE, 1); asas((x - 9, y + 2), CRI, -1)
    w = manto * 7; cv.poly([(a - 8, b - 6), (a + 10, b - 6), (a + 21 - w * .3, b + 26), (a + 24 - w, b + 44), (a + 10 - w, b + 38), (a - w, b + 46), (a - 10 - w, b + 38), (a - 24 - w * 1.4, b + 45), (a - 19 - w, b + 24)], ROX, hl=2, sh=3)
    for q in ((-19 - w, 38), (6 - w, 34), (16 - w, 30), (-8, 30)): cv.px(a + q[0], b + q[1], CRI[2], 1, 2)
    braco((x + 12, y + 3), hb, BRE, cotb, lam); perna((a + 5, b + 2), fb, BRE); perna((a - 4, b + 2), ff, BRA)
    cv.poly([(a - 10, b - 3), (a - 3, b - 3), (a - 7, b + 27), (a - 15 - w * .4, b + 33), (a - 15, b + 16)], BRA, hl=2, sh=2); cv.line([(a - 14, b + 14), (a - 14 - w * .4, b + 32)], OUR[1]); cv.poly([(a + 6, b - 3), (a + 11, b - 3), (a + 17, b + 18), (a + 15, b + 31), (a + 9, b + 24)], BRE, hl=2, sh=2); cv.poly([(a - 4, b), (a + 6, b), (a + 6, b + 20), (a + 1, b + 29), (a - 4, b + 20)], BRA, hl=2, sh=2); cv.line([(a + 1, b + 4), (a + 1, b + 24)], OUR[1])
    cv.poly([(x - 8, y + 8), (x + 9, y + 8), (a + 7, b - 1), (a - 6, b - 1)], VAZ, hl=1, sh=2)
    for i in range(3): cv.px(a - 4 + (x - a) * i / 4, b - 7 - i * 5, ROX[1], 10, 2)
    cv.poly([(a - 10, b - 4), (a + 11, b - 4), (a + 8, b + 3), (a + 1, b + 7), (a - 7, b + 3)], OUR, sh=2); luz(cv, (a + 1, b), 2, LIL)
    cv.poly([(x - 14, y - 2), (x - 7, y - 7), (x + 9, y - 7), (x + 15, y - 1), (x + 13, y + 9), (x + 3, y + 15), (x - 9, y + 11)], BRA, hl=2, sh=2); cv.line([(x - 12, y + 6), (x - 2, y + 12), (x + 4, y + 13), (x + 12, y + 7)], OUR[1]); cv.poly([(x + 2, y - 4), (x + 7, y + 2), (x + 2, y + 9), (x - 3, y + 2)], OUR); cv.poly([(x + 2, y - 1), (x + 4, y + 2), (x + 2, y + 6), (x, y + 2)], CRI, ol=None)
    hx, hy = x + 3 + cab[0], y - 16 + cab[1]; cv.limb((hx - 1, hy + 4), (x + 1, y - 4), 3.4, 4, VAZ)
    for q in ([(hx - 4, hy - 6), (hx - 11, hy - 11), (hx - 9, hy - 25), (hx - 6, hy - 14), (hx, hy - 9)], [(hx + 4, hy - 8), (hx + 10, hy - 13), (hx + 8, hy - 26), (hx + 14, hy - 13), (hx + 8, hy - 5)]): cv.poly(q, CRI)
    cv.poly([(hx - 8, hy - 2), (hx - 5, hy - 9), (hx + 3, hy - 11), (hx + 8, hy - 6), (hx + 9, hy + 1), (hx + 5, hy + 9), (hx, hy + 9), (hx - 6, hy + 4)], BRA, hl=2, sh=2); cv.poly([(hx, hy - 5), (hx + 8, hy - 4), (hx + 8, hy + 1), (hx + 4, hy + 8), (hx, hy + 2)], ROX, sh=1); cv.px(hx + 2, hy - 2, (255, 230, 255), 6, 2); cv.poly([(hx + 1, hy - 14), (hx + 5, hy - 7), (hx - 1, hy - 6)], OUR)
    braco((x - 11, y + 3), hf, BRA, cot, lam)
    for s, p1 in (((x + 14, y), OUR), ((x - 14, y), OUR)): cv.poly([(s[0] - 8, s[1] - 1), (s[0] + (-13 if s[0] < x else 13), s[1] - 8), (s[0] + 3, s[1] - 7), (s[0] + 8, s[1] - 1), (s[0] + 5, s[1] + 7), (s[0] - 5, s[1] + 7)], p1, hl=1, sh=2); cv.poly([(s[0] - 5, s[1] - 1), (s[0], s[1] - 4), (s[0] + 5, s[1]), (s[0] + 2, s[1] + 4), (s[0] - 3, s[1] + 4)], BRA, ol=None)
    if orbe: c = orbe[:2]; r = orbe[2]; brilho(cv, c, r, LIL, 12, k0 * .26); cv.ell(c, r * .72, r * .72, CRI, ol=None, hl=2, sh=2); cv.ell(c, r * .36, r * .36, ((255, 255, 255),) * 3, ol=None)
    if dano:
        for q in ((x - 20, y - 12, -1), (x + 20, y - 10, 1), (a + 14, b, 1)): faisca(cv, *q, CRI[2])
        cv.line([(x - 8, y - 4), (x - 3, y + 2), (x - 7, y + 7)], OUT)
    return cv.img()
def anims():
    O = over; fl = [O(sho=(0, -90 + b), hf=(-25, -62 + b), hb=(29, -64 + b), ff=(-7, -8 + b), fb=(9, -12 + b), bate=[0, .1, .16, .06][k], k0=k) for k, b in enumerate((0, 1, 2, 1))]
    vo = [O(hip=(-6, -56), sho=(6, -86), hf=(-20, -56), hb=(26, -62), ff=(-20, -10), fb=(-8, -8), manto=1.4, bate=[0, .22, .1, -.1][k], k0=k) for k in range(4)]
    return dict(idle=fl, anda=vo, voa=vo,
        raio=[O(hip=(-3, -58), sho=(-2, -89), hf=(28, -78), hb=(38, -82), ff=(-14, -8), fb=(4, -14), manto=.6, k0=k, orbe=(45, -78, 7 + k * 2)) for k in range(2)],
        laminas=[O(hip=(-4, -56), sho=(-6, -87), hf=(-36, -100), hb=(20, -112), ff=(-14, -8), fb=(4, -14), lam=1, cot=1, cotb=-1, bate=.1), O(hip=(4, -54), sho=(12, -82), hf=(40, -64), hb=(48, -76), ff=(-18, -8), fb=(-2, -14), lam=1, manto=1.6, bate=.24)],
        mergulho=[O(hip=(-10, -60), sho=(14, -76), hf=(34, -48), hb=(42, -58), ff=(-34, -24), fb=(-28, -34), manto=2.6, asa=.55, bate=.5, lam=1)],
        orbe=[O(hf=(-16, -118), hb=(20, -118), cot=1, cotb=-1, k0=k, orbe=(3, -130, 10 + k * 2), bate=.12) for k in range(2)],
        especial=[O(sho=(0, -92), hf=(-34, -98), hb=(38, -98), cot=1, cotb=-1, k0=k, asa=1.12, bate=.12 + k * .06, orbe=(2, -89, 9 + k), manto=0) for k in range(3)],
        dor=[O(hip=(-3, -54), sho=(-11, -82), hf=(-28, -46), hb=(10, -52), ff=(-2, -4), fb=(12, -8), asa=.7, bate=-.35, mao=0, dano=1, cab=(-4, 1))])
if __name__ == '__main__': grava('overlord', W, H, OX, OY, anims())
