"""Gigas-Mech: blindado cinza, canhao no braco da frente, punho no outro e lanca-misseis nos ombros."""
from comum import *
ACO = ((62, 60, 72), (106, 104, 116), (160, 158, 168)); ACE = escurece(ACO, .74); CLA = ((92, 88, 98), (140, 136, 146), (196, 192, 198)); VRM = (255, 58, 46)
W, H, OX, OY = 270, 172, 118, 162
def gigas(hip=(0, -46), sho=(2, -82), hf=(-26, -34), hb=(36, -38), ff=(-17, 0), fb=(17, 0), cot=1, cotb=1, nucleo=1, tampa=0, tiro=0, soco=0, dano=0, cab=(0, 0)):
    cv = Cv(W, H, OX, OY); x, y = sho; a, b = hip
    def perna(q, f, p1, p2):
        j, p = ik(q, (f[0], f[1] - 9), 20, 20, -1)
        cv.limb(q, j, 6, 5, VAZ); cv.plate(q, j, [(.02, -8), (.8, -8), (.95, -3), (.95, 5), (.8, 7), (.02, 8)], p1, hl=2, sh=2)
        cv.limb(j, p, 4, 4, VAZ); cv.plate(j, p, [(.1, -6), (.55, -9), (1, -8), (1, 8), (.55, 9), (.1, 6)], p1, hl=2, sh=2)
        faixas(cv, cv.m_poly([(p[0] - 6, p[1] - 7), (p[0] + 6, p[1] - 7), (p[0] + 6, p[1] - 4), (p[0] - 6, p[1] - 4)]))
        cv.ell(j, 6, 6, p2, hl=1, sh=2); cv.px(j[0] - 1, j[1] - 1, VRM, 3, 3)
        cv.poly([(p[0] - 11, p[1] + 3), (p[0] - 7, p[1] - 2), (p[0] + 7, p[1] - 2), (p[0] + 15, p[1] + 4), (p[0] + 15, p[1] + 9), (p[0] - 11, p[1] + 9)], p1, hl=2, sh=2)
        cv.line([(p[0] + 5, p[1] + 4), (p[0] + 5, p[1] + 8)], OUT); cv.line([(p[0] + 10, p[1] + 5), (p[0] + 10, p[1] + 8)], OUT)
    def ombro(s, p1, vira):
        cv.ell(s, 14, 12, p1, hl=2, sh=3); m = cv.m_ell(s, 12, 10) & cv.m_poly([(s[0] - 12, s[1] - 3), (s[0] + 12, s[1] - 3), (s[0] + 12, s[1] + 4), (s[0] - 12, s[1] + 4)]); faixas(cv, m, passo=8)
        for k in (-8, 1): cv.poly([(s[0] + k - 2, s[1] - 9), (s[0] + k, s[1] - 17), (s[0] + k + 4, s[1] - 10)], CLA)
    def punho(s, h, p1, k=1.):
        e, m = ik(s, h, 21, 21, cotb); P = local(e, m); cv.limb(s, e, 5, 5, VAZ); cv.plate(s, e, [(.35, -6), (.9, -6), (.9, 6), (.35, 6)], p1, sh=2)
        cv.plate(e, m, [(.05, -6), (.7, -9 * k), (.88, -8 * k), (.88, 8 * k), (.7, 9 * k), (.05, 6)], p1, hl=2, sh=2); faixas(cv, cv.m_poly([P(-9, -6 * k), P(-5, -6 * k), P(-5, 6 * k), P(-9, 6 * k)])); cv.ell(e, 5, 5, CLA)
        cv.poly([P(-3, -7 * k), P(5 * k, -9 * k), P(12 * k, -6 * k), P(13 * k, 5 * k), P(7 * k, 9 * k), P(-3, 7 * k)], VAZ, hl=2, sh=2)
        for v in (-5, 0, 5): cv.poly([P(7 * k, (v - 2) * k), P(14 * k, (v - 2) * k), P(15 * k, (v + 1) * k), P(7 * k, (v + 1.5) * k)], p1)
    def canhao(s, h):
        e, m = ik(s, h, 21, 22, cot); P = local(e, m); cv.limb(s, e, 5, 5, VAZ); cv.plate(s, e, [(.35, -6), (.9, -6), (.9, 6), (.35, 6)], ACO, sh=2)
        cv.cabo([P(-30, 4), P(-24, 24), P(-6, 9)], 2, ((90, 16, 30), (170, 30, 40), (230, 90, 70)))                                             # mangueira
        cv.poly([P(-28, -9), P(-4, -12), P(2, -9), P(2, 9), P(-4, 12), P(-28, 9)], ACO, hl=2, sh=3)
        cv.poly([P(-23, -5), P(-7, -6), P(-7, 1), P(-23, 1)], VAZ)
        for u in (-21, -16, -11): cv.poly([P(u, -4), P(u + 3, -4), P(u + 3, 0), P(u, 0)], ((190, 20, 30), VRM, (255, 150, 120)), ol=None)
        cv.poly([P(2, -7), P(14, -7), P(14, 7), P(2, 7)], VAZ, hl=2, sh=2); cv.poly([P(13, -9), P(19, -9), P(19, 9), P(13, 9)], CLA, hl=1, sh=2)
        c = P(19, 0); luz(cv, c, 5, VRM)
        if tiro: brilho(cv, P(20, 0), 9, (255, 48, 110), 8, tiro)
    def lanca(cx, cy, p1):
        cv.limb((cx, cy + 9), (cx + 1, cy + 14), 3, 3, VAZ)
        cv.poly([(cx - 13, cy - 7), (cx - 8, cy - 11), (cx + 11, cy - 11), (cx + 14, cy - 8), (cx + 14, cy + 6), (cx - 10, cy + 8), (cx - 13, cy + 5)], p1, hl=2, sh=2)
        cv.poly([(cx - 7, cy - 7), (cx + 11, cy - 7), (cx + 11, cy + 4), (cx - 7, cy + 4)], VAZ)
        for i in range(3):
            for k in range(2): cv.ell((cx - 3.4 + i * 6, cy - 4 + k * 5), 2.1, 2.1, ((130, 16, 24), VRM, (255, 180, 150)))
        if tampa:
            for i in range(3): u = cx - 4 + i * 7; cv.limb((u, cy - 10), (u + 6, cy - 21), 2, 2, CLA); cv.poly([(u + 3, cy - 20), (u + 10, cy - 27), (u + 9, cy - 18)], ((170, 24, 30), VRM, (255, 160, 130)))
    lanca(x + 25, y - 19, ACE); punho((x + 20, y + 5), hb, ACE, 1.35 if soco else 1.05); ombro((x + 21, y + 1), ACE, 1); perna((a + 9, b + 2), fb, ACE, ACO)
    # cintura e bacia
    cv.limb((x, y + 14), hip, 9, 8, VAZ, sh=2)
    for i in range(3): cv.px(a - 6 + (x - a) * i / 4, b - 7 - i * 5, ACO[0], 13, 2)
    cv.line([(x - 9, y + 20), (a - 8, b - 4)], (200, 34, 44)); cv.line([(x + 10, y + 20), (a + 8, b - 4)], (200, 34, 44))
    cv.poly([(a - 14, b - 4), (a + 14, b - 4), (a + 11, b + 6), (a + 2, b + 12), (a - 3, b + 12), (a - 11, b + 6)], ACO, hl=2, sh=2); cv.px(a - 2, b, VRM, 4, 3)
    perna((a - 9, b + 2), ff, ACO, CLA)
    cv.cabo([(x - 12, y + 16), (x - 19, b - 12), (a - 11, b - 1)], 1.6); cv.cabo([(x + 14, y + 16), (x + 21, b - 12), (a + 11, b - 1)], 1.6)
    # peito
    cv.poly([(x - 22, y - 7), (x - 14, y - 13), (x + 17, y - 13), (x + 24, y - 6), (x + 22, y + 9), (x + 11, y + 21), (x - 9, y + 21), (x - 20, y + 10)], ACO, hl=2, sh=3)
    cv.poly([(x - 18, y - 6), (x - 12, y - 10), (x - 3, y - 10), (x - 5, y + 5), (x - 16, y + 8)], CLA, sh=2); cv.poly([(x + 20, y - 7), (x + 15, y - 10), (x + 9, y - 10), (x + 11, y + 5), (x + 19, y + 7)], CLA, sh=2)
    for k in (0, 3, 6): cv.px(x - 14, y - 4 + k, VRM, 5, 2); cv.px(x + 14, y - 4 + k, VRM, 4, 2)
    [cv.line([(x - 6 + k * 3, y + 16), (x - 5 + k * 3, y + 20)], OUT, 1) for k in range(6)]
    cv.line([(x - 8, y + 14), (x - 4, y + 19)], ACO[0]); cv.line([(x + 11, y + 14), (x + 7, y + 19)], ACO[0])
    c = (x + 3, y + 6); cv.poly([(c[0] - 8, c[1] - 5), (c[0], c[1] - 8), (c[0] + 8, c[1] - 5), (c[0] + 7, c[1] + 5), (c[0], c[1] + 9), (c[0] - 7, c[1] + 5)], VAZ, sh=2); luz(cv, c, 4.5, VRM if nucleo else (96, 30, 54))
    # cabeca
    hx, hy = x + 5 + cab[0], y - 18 + cab[1]; cv.limb((hx - 1, hy + 4), (x + 2, y - 10), 6, 7, VAZ)
    cv.poly([(hx - 9, hy - 2), (hx - 6, hy - 9), (hx + 3, hy - 11), (hx + 9, hy - 6), (hx + 10, hy + 1), (hx + 7, hy + 8), (hx - 1, hy + 9), (hx - 7, hy + 5)], ACO, hl=2, sh=2)
    cv.poly([(hx - 1, hy - 11), (hx + 3, hy - 11), (hx + 3, hy - 5), (hx - 1, hy - 5)], CLA, ol=None)
    cv.poly([(hx - 2, hy - 4), (hx + 10, hy - 3), (hx + 9, hy + 3), (hx + 4, hy + 2), (hx - 1, hy + 2)], VAZ); olho(cv, hx + 2, hy - 2, 7, VRM, 3)
    for k in range(3): cv.px(hx + 1 + k * 3, hy + 5, OUT, 1, 3)
    cv.line([(hx - 7, hy - 7), (hx - 9, hy - 18)], OUT)
    lanca(x - 21, y - 20, ACO); canhao((x - 21, y + 5), hf); ombro((x - 22, y), ACO, -1)
    if nucleo == 2: brilho(cv, c, 13, (255, 58, 46), 12, tiro)
    if dano:
        for q in ((x - 30, y - 16, -1), (x + 24, y - 14, 1), (a + 18, b - 8, 1), (hx + 6, hy - 10, 1)): faisca(cv, *q)
        cv.line([(x - 16, y - 8), (x - 9, y), (x - 13, y + 6)], OUT); cv.line([(hx - 5, hy - 8), (hx, hy - 4)], OUT)
    return cv.img()
def anims():
    G = gigas
    return dict(
        idle=[G(sho=(2, -82 + b), hf=(-27, -34 + b), hb=(36, -38 + b)) for b in (0, 1, 2, 1)],
        anda=[G(hip=(0, -46 - u * 2), sho=(4, -82 - u * 2), ff=(f[0] - 5, f[1]), fb=(t[0] + 5, t[1]), hf=(-26 - c * 7, -36), hb=(36 + c * 7, -40)) for f, t, u, c in ciclo(8, 16, 9)],
        soco_a=[G(hip=(-3, -44), sho=(-7, -80), hf=(-34, -36), hb=(6, -88), ff=(-24, 0), fb=(15, 0), cotb=-1, soco=1)],
        soco_b=[G(hip=(8, -41), sho=(20, -73), hf=(-18, -50), hb=(82, -66), ff=(-30, 0), fb=(26, 0), soco=1)],
        canhao=[G(hip=(-3, -44), sho=(-4, -79), hf=(38, -72), hb=(30, -52), ff=(-24, 0), fb=(20, 0), cot=1, tiro=k) for k in (0, .1, .5)],
        misseis=[G(hip=(-3, -38), sho=(4, -70), hf=(-26, -26), hb=(40, -32), ff=(-24, 0), fb=(22, 0), tampa=1)],
        especial=[G(hip=(0, -43), sho=(0, -79), hf=(-60, -84), hb=(60, -86), ff=(-26, 0), fb=(26, 0), cot=-1, cotb=1, nucleo=2, tampa=1, tiro=k, cab=(0, -2)) for k in (0, .26)],
        dor=[G(hip=(-3, -44), sho=(-13, -78), hf=(-46, -48), hb=(22, -44), ff=(-22, 0), fb=(20, 0), dano=1, nucleo=0, cab=(-4, 1))])
if __name__ == '__main__': grava('gigas', W, H, OX, OY, anims())
