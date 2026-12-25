"""Os sete androides comuns, refeitos a partir dos robos das imagens do PH: cada um e da familia de um chefao."""
from comum import *
VRM = (255, 58, 46); CIA = (70, 236, 255); LIL = (206, 120, 255); VRD = (160, 255, 84); LAR = (255, 140, 36)
ACO = ((62, 60, 72), (106, 104, 116), (160, 158, 168)); ACE = escurece(ACO, .74); CLA = ((92, 88, 98), (140, 136, 146), (196, 192, 198))
PRE = ((34, 28, 44), (62, 54, 74), (104, 94, 118)); PRT = escurece(PRE, .78); VIN = ((92, 20, 38), (150, 36, 52), (212, 74, 78)); VIT = escurece(VIN, .74); LAM = ((40, 170, 220), (120, 240, 255), (240, 255, 255))
OLI = ((54, 56, 36), (92, 94, 54), (146, 146, 88)); OLE = escurece(OLI, .74); COB = ((106, 52, 32), (168, 88, 46), (224, 142, 82)); CAN = ((48, 48, 62), (84, 84, 100), (136, 136, 152))
BRA = ((146, 138, 170), (212, 208, 226), (255, 255, 255)); BRE = escurece(BRA, .76); OUR = ((150, 92, 36), (218, 158, 62), (255, 220, 128)); CRI = ((120, 50, 200), (184, 100, 255), (244, 206, 255)); ROX = ((78, 34, 130), (138, 66, 206), (206, 140, 255))
AZA = ((56, 62, 78), (98, 106, 124), (156, 166, 182)); AZE = escurece(AZA, .72); MUS = ((44, 58, 60), (84, 106, 100), (146, 170, 146)); MUE = escurece(MUS, .74)
def vis(cv, x, y, w, c, h=2): cv.px(x - 1, y - 1, OUT, w + 2, h + 2); cv.clarao((x + w / 2, y + h / 2), w * 1.2, c, .42); cv.px(x, y, c, w, h); cv.px(x, y + h - .5, tuple(int(v * .7) for v in c), w, .5); cv.px(x + w - 2.5, y, (255, 246, 240), 2, h * .5)
def comuns(f, w, h, ox, oy, k, chao=0): d = f(**k); return dict(dor=[d], voando=[rot(d, 55, w, h, ox, oy, 8)], caido=[rot(d, 88, w, h, ox, oy, chao)])
# --- Sucata: soldado blindado da linha do Gigas
def sucata(hip=(0, -24), sho=(1, -41), hf=(10, -30), hb=(11, -33), ff=(6, 0), fb=(-6, 0), head=(0, 0), cot=1):
    cv = Cv(96, 80, 46, 74); x, y = sho; a, b = hip
    def arm(s, h, p, tr):
        e, m = ik(s, h, 11, 12, cot); cv.limb(s, e, 2.2, 2, VAZ); cv.limb(e, m, 2, 2, VAZ); cv.plate(e, m, [(.05, -3), (.8, -3.6), (.8, 3.6), (.05, 3)], p, sh=1); P = local(e, m); faixas(cv, cv.m_poly([P(-5, -3), P(-3, -3), P(-3, 3), P(-5, 3)]), passo=4)
        cv.poly([P(-2, -3), P(2, -3.6), P(4.4, -2), P(4.4, 2.6), P(1, 3.6), P(-2, 3)], VAZ); [cv.poly([P(2.4, v - 1), P(5.4, v - .8), P(5.4, v + .8), P(2.4, v + 1)], p) for v in (-2, 0, 2)]; cv.poly([(s[0] - 5, s[1] + 3), (s[0] - 5, s[1] - 2), (s[0] - 1, s[1] - 5), (s[0] + 4, s[1] - 3), (s[0] + 5, s[1] + 3)], p, sh=2); faixas(cv, cv.m_poly([(s[0] - 5, s[1] + .6), (s[0] + 4.4, s[1] + .2), (s[0] + 4.6, s[1] + 2.4), (s[0] - 5, s[1] + 2.4)]), passo=3); tr and cv.px(s[0] - 2, s[1] - 3, VRM, 2, 2)
    def leg(q, f, p):
        j, k = ik(q, (f[0], f[1] - 3), 11.5, 11.5, -1); cv.limb(q, j, 3, 2.4, VAZ); cv.plate(q, j, [(.1, -3.4), (.8, -3), (.8, 3), (.1, 3.4)], p); cv.limb(j, k, 2, 2, VAZ); cv.plate(j, k, [(.1, -3), (.9, -4), (.9, 4), (.1, 3)], p, sh=2); cv.px(j[0] - 1, j[1] - 1, VRM, 2, 2)
        cv.poly([(k[0] - 4, k[1]), (k[0] + 2, k[1] - 2), (k[0] + 7, k[1] + 1), (k[0] + 7, k[1] + 3), (k[0] - 4, k[1] + 3)], p)
    cv.poly([(x - 13, y - 5), (x - 6, y - 6), (x - 5, y + 8), (x - 12, y + 7)], ACE, sh=2); [cv.px(x - 11, y - 2 + k * 3, VRM, 3, 1) for k in range(3)]; cv.limb((x - 10, y - 6), (x - 10.5, y - 12), 1.3, 1.5, CAN)
    arm((x + 4, y + 1), hb, ACE, 0); leg((a + 2, b), fb, ACE); cv.limb(sho, hip, 4, 3.4, VAZ); [cv.px(a - 3 + (x - a) * i / 4, b - 4 - i * 3, ACO[0], 6, 1) for i in range(3)]
    cv.poly([(a - 5, b - 2), (a + 5, b - 2), (a + 4, b + 3), (a - 4, b + 3)], ACO); leg((a - 2, b), ff, ACO)
    cv.poly([(x - 7, y - 1), (x - 4, y - 4), (x + 5, y - 4), (x + 8, y), (x + 7, y + 5), (x + 3, y + 10), (x - 4, y + 9), (x - 7, y + 4)], ACO, hl=1, sh=2); cv.cabo([(x - 6, y + 6), (x - 8, b - 2), (a - 3, b)], .9); luz(cv, (x + 4, y + 3), 2.6, VRM); [cv.line([(x - 4, y - 1 + k * 1.5), (x - 1, y - 1 + k * 1.5)], OUT, 1) for k in range(3)]
    hx, hy = x + 2 + head[0], y - 10 + head[1]; cv.limb((hx - 1, hy + 2), (x, y - 2), 2.4, 2.6, VAZ); cv.line([(hx - 4, hy - 4), (hx - 6, hy - 11)], OUT)
    cv.poly([(hx - 6, hy - 2), (hx - 3, hy - 7), (hx + 3, hy - 7), (hx + 6, hy - 3), (hx + 6, hy + 3), (hx + 2, hy + 6), (hx - 3, hy + 4)], ACO, hl=1, sh=2); cv.px(hx - 1, hy - 6, CLA[2], 3, 2); vis(cv, hx + 1, hy - 2, 5, VRM); [cv.px(hx + 1 + k * 2, hy + 3, OUT, 1, 2) for k in range(2)]
    arm((x - 4, y + 1), hf, ACO, 1); return cv.img()
def a_sucata():
    S = sucata; return dict(idle=[S(sho=(1, -41 + b), hf=(10, -30 + b), hb=(12, -33 + b)) for b in (0, 0, 1, 1)], walk=[S(hip=(0, -24 - u), sho=(2, -41 - u), ff=f, fb=t, hf=(8 - 4 * c, -30), hb=(10 + 4 * c, -32)) for f, t, u, c in ciclo(8, 9, 5)], prepara=[S(hip=(-2, -23), sho=(-4, -39), hf=(-15, -36), hb=(8, -34), ff=(-8, 0), fb=(7, 0))], ataca=[S(hip=(3, -22), sho=(8, -37), hf=(31, -36), hb=(6, -28), ff=(-10, 0), fb=(11, 0))],
        **comuns(S, 96, 80, 46, 74, dict(hip=(-1, -23), sho=(-6, -38), hf=(6, -26), hb=(10, -30), ff=(-5, 0), fb=(8, 0), head=(-3, 1))))
# --- Lamina: ninja preto e vinho com laminas de energia, da linha do Samurai
def lamina(hip=(-4, -20), sho=(6, -31), hf=(16, -22), hb=(18, -26), ff=(4, 0), fb=(-8, 0), lf=(.9, .1), lb=(.9, 0), rast=None, pano=0):
    cv = Cv(120, 76, 52, 70); x, y = sho; a, b = hip
    def arm(s, h, d, p, q):
        e, m = ik(s, h, 8, 9, 1); cv.limb(s, e, 2.2, 2, p); cv.limb(e, m, 2.6, 2.2, q); L = math.hypot(*d); d = (d[0] / L, d[1] / L); n = (-d[1], d[0]); P = lambda u, v: (m[0] + d[0] * u + n[0] * v, m[1] + d[1] * u + n[1] * v)
        cv.poly([P(2, -1.6), P(14, -3), P(26, -5), P(20, 1), P(2, 1.6)], LAM); cv.poly([P(0, -3), P(3, -3), P(3, 3), P(0, 3)], OUR); cv.ell(m, 2, 2, VAZ); cv.poly([(s[0] - 5, s[1] - 4), (s[0] + 4, s[1] - 5), (s[0] + 5, s[1] + 1), (s[0] - 6, s[1] + 2)], q); cv.px(s[0] - 5, s[1] + 2, p[1], 10, 2)
    def leg(q, f, p, r):
        j, k = ik(q, (f[0], f[1] - 3), 9.5, 10.5, -1); cv.limb(q, j, 3.2, 2.4, p, sh=2); cv.limb(j, k, 2.2, 1.8, p); cv.plate(j, k, [(.1, -2.6), (.7, -2.4), (.7, 1), (.1, 1.4)], r, ol=None); cv.px(j[0], j[1] - 1, CIA, 2, 2); cv.poly([(k[0] - 3, k[1]), (k[0] + 2, k[1] - 1), (k[0] + 6, k[1] + 2), (k[0] - 3, k[1] + 2)], p)
    t = pano * 6; cv.poly([(x - 5, y - 4), (x - 14 - t, y + 2 - t * .5), (x - 11 - t, y + 4), (x - 19 - t, y + 9 - t), (x - 9 - t * .5, y + 9), (x - 3, y + 2)], ((24, 110, 150), (44, 180, 206), LAM[1]))
    arm((x + 3, y + 1), hb, lb, PRT, VIT); leg((a + 2, b), fb, PRT, VIT)
    cv.poly([(a - 4, b - 2), (x - 6, y - 3), (x + 4, y - 4), (x + 6, y + 3), (a + 5, b), (a + 3, b + 3), (a - 4, b + 3)], PRE, hl=1, sh=2); cv.poly([(x - 1, y - 3), (x + 4, y - 3), (x + 5, y + 2), (x + 1, y + 4)], VIN, ol=None); cv.line([(x - 3, y), (x - 1, y + 4), (a + 1, b - 5)], CIA, 1); luz(cv, (x + 2.5, y + .5), 1.3, CIA); cv.poly([(a - 5, b - 2), (a + 5, b - 2.5), (a + 5, b), (a - 5, b + .5)], OUR)
    leg((a - 1, b), ff, PRE, VIN); [cv.poly([(a - 5 + k * 5, b), (a + k * 5, b), (a + 1 + k * 5, b + 6), (a - 6 + k * 5, b + 6)], VIN if k else PRE) for k in range(2)]
    hx, hy = x + 6, y - 8; cv.poly([(hx - 6, hy + 3), (hx - 10, hy + 6), (hx - 6, hy - 3), (hx - 1, hy - 6), (hx + 5, hy - 3), (hx + 6, hy + 2), (hx + 3, hy + 6), (hx - 2, hy + 5)], PRE, hl=1, sh=1); cv.poly([(hx + 1, hy + 2), (hx + 6, hy + 2), (hx + 3, hy + 6), (hx, hy + 5)], VIN, ol=None); vis(cv, hx + 1, hy - 1, 5, CIA, 1)
    cv.poly([(hx - 1, hy - 5), (hx - 5, hy - 15), (hx + 2, hy - 7)], LAM); cv.poly([(hx + 2, hy - 5), (hx + 7, hy - 15), (hx + 5, hy - 5)], LAM); arm((x - 3, y + 1), hf, lf, PRE, VIN)
    if rast: d = np.hypot(cv.xx - 52 - 14, (cv.yy - 70 + 26) * 1.2); k = (d < 38) & (d > 32) & (cv.xx > 74) & (cv.a[..., 3] == 0); cv.paint(k, LAM[1]); cv.paint(k & (d > 36), LAM[2])
    return cv.img()
def a_lamina():
    L = lamina; return dict(idle=[L(sho=(4, -32 + b), hf=(12, -22 + b), hb=(17, -26 + b), lf=(.5, -.8), lb=(.6, -.7), pano=b * .3) for b in (0, 1, 1, 0)], walk=[L(hip=(-4, -20 - u), sho=(7, -30 - u), ff=(f[0] - 2, f[1]), fb=(t[0] - 2, t[1]), hf=(0, -21), hb=(8, -24), lf=(-1, -.1), lb=(-1, -.45), pano=1.2 + u * .5) for f, t, u, c in ciclo(6, 12, 7)], prepara=[L(hip=(-7, -17), sho=(1, -27), hf=(-8, -34), hb=(4, -38), lf=(-.6, -.9), lb=(-.3, -1), ff=(2, 0), fb=(-14, 0))], ataca=[L(hip=(2, -18), sho=(13, -27), hf=(27, -23), hb=(27, -31), lf=(1, .15), lb=(1, -.1), ff=(-12, 0), fb=(14, 0), rast=1, pano=2)],
        **comuns(L, 120, 76, 52, 70, dict(hip=(-3, -20), sho=(-2, -34), hf=(4, -22), hb=(12, -28), lf=(.4, 1), lb=(.8, .8))))
# --- Bruto: pesado oliva e cobre, da linha do Juggernaut
def bruto(hip=(0, -24), sho=(2, -48), hf=(18, -20), hb=(24, -24), ff=(9, 0), fb=(-9, 0), cot=1):
    cv = Cv(150, 116, 70, 108); x, y = sho; a, b = hip
    def arm(s, h, p):
        e, m = ik(s, h, 15, 16, cot); P = local(e, m); cv.limb(s, e, 4, 4, VAZ); cv.limb(e, m, 4, 4, VAZ); cv.plate(e, m, [(-.05, -5), (.7, -7), (.7, 7), (-.05, 5)], p, hl=1, sh=2)
        cv.poly([P(-6, -8), P(5, -9), P(9, -6), P(9, 6), P(5, 9), P(-6, 8)], COB, hl=2, sh=2); [cv.poly([P(6, k - 1.6), P(11, k - 1.6), P(11, k + 1.6), P(6, k + 1.6)], CAN) for k in (-5, 0, 5)]; cv.ell(P(-1, 0), 2.4, 2.4, (LAR, LAR, (255, 230, 150)))
        cv.poly([(s[0] - 9, s[1] + 6), (s[0] - 9, s[1] - 4), (s[0] - 3, s[1] - 9), (s[0] + 5, s[1] - 8), (s[0] + 10, s[1] - 2), (s[0] + 9, s[1] + 6)], p, hl=2, sh=2); cv.poly([(s[0] - 5, s[1] - 3), (s[0] - 1, s[1] - 6), (s[0] + 2, s[1] - 6), (s[0] - 2, s[1] + 3), (s[0] - 5, s[1] + 3)], COB, ol=None); cv.px(s[0] + 5, s[1] - 2, p[0], 2, 2)
    def leg(q, f, p):
        j, k = ik(q, (f[0], f[1] - 6), 11, 11, -1); cv.limb(q, j, 5, 4, VAZ); cv.plate(q, j, [(0, -6), (.9, -5), (.9, 5), (0, 6)], p, sh=2); cv.plate(j, k, [(.1, -5), (1, -7), (1, 7), (.1, 5)], p, hl=1, sh=2); cv.ell(j, 3.6, 3.6, COB); cv.poly([(k[0] - 9, k[1] + 1), (k[0] - 6, k[1] - 2), (k[0] + 6, k[1] - 2), (k[0] + 11, k[1] + 2), (k[0] + 11, k[1] + 6), (k[0] - 9, k[1] + 6)], CAN, hl=1, sh=2); [cv.px(k[0] + u, k[1] + 3, OUT, 1, 3) for u in (3, 7)]
    arm((x + 11, y + 2), hb, OLE); leg((a + 5, b), fb, OLE); [cv.limb((x + u, y - 9), (x + u - 2, y - 24 - u * .2), 2.4, 2.8, CAN) for u in (-14, -8)]; [(cv.poly([(x + u - 5, y - 27), (x + u + 1, y - 27), (x + u + 1, y - 23), (x + u - 5, y - 23)], COB), cv.px(x + u - 4, y - 27.5, LAR, 4, 1.5)) for u in (-14, -8)]
    cv.limb((x, y + 12), hip, 8, 7, VAZ); [cv.px(a - 5, b - 4 - i * 4, COB[1], 11, 2) for i in range(2)]; cv.poly([(a - 10, b - 2), (a + 10, b - 2), (a + 7, b + 5), (a - 7, b + 5)], OLI, sh=2); leg((a - 5, b), ff, OLI)
    cv.poly([(x - 17, y - 5), (x - 9, y - 13), (x + 9, y - 13), (x + 18, y - 4), (x + 15, y + 9), (x + 7, y + 17), (x - 8, y + 17), (x - 16, y + 8)], OLI, hl=2, sh=3); cv.poly([(x + 11, y - 9), (x + 15, y - 4), (x + 13, y + 6), (x + 9, y + 6)], COB, ol=None); [cv.line([(x - 13, y + 7 + k * 3), (x - 6 + k, y + 9 + k * 3)], COB[2]) for k in range(3)]; luz(cv, (x + 4, y + 4), 3.6, LAR); cv.cabo([(x - 9, y + 14), (x - 13, b - 8), (a - 7, b)], 1.3); cv.cabo([(x + 8, y + 14), (x + 12, b - 9), (a + 7, b)], 1.3)
    hx, hy = x + 7, y - 14; cv.poly([(hx - 7, hy + 4), (hx - 7, hy - 3), (hx - 3, hy - 8), (hx + 3, hy - 8), (hx + 8, hy - 3), (hx + 8, hy + 4)], OLI, hl=2, sh=2); cv.px(hx, hy - 7, COB[1], 2, 4); vis(cv, hx + 1, hy - 2, 6, LAR); [cv.px(hx + 1 + k * 3, hy + 2, OUT, 1, 2) for k in range(2)]
    arm((x - 11, y + 1), hf, OLI); return cv.img()
def a_bruto():
    B = bruto; return dict(idle=[B(sho=(2, -48 + b), hf=(12, -18 + b), hb=(28, -22 + b)) for b in (0, 0, 1, 1)], walk=[B(hip=(0, -24 - u), sho=(3, -48 - u * 1.5), ff=(f[0] - 3, f[1]), fb=(t[0] + 3, t[1]), hf=(12 - c * 6, -19), hb=(26 + c * 6, -22)) for f, t, u, c in ciclo(8, 9, 4)], prepara=[B(hip=(-3, -23), sho=(-5, -48), hf=(-10, -80), hb=(8, -82), cot=-1, ff=(-10, 0), fb=(9, 0))], ataca=[B(hip=(4, -19), sho=(14, -39), hf=(33, -8), hb=(42, -10), ff=(-12, 0), fb=(13, 0), cot=-1)],
        **comuns(B, 150, 116, 70, 108, dict(hip=(-2, -23), sho=(-7, -45), hf=(8, -26), hb=(20, -28)), -2))
# --- Vigia: nave-drone com propulsores, a mesma que aparece no ceu das fases
def vigia(t=0, arma=0, brilho=0, inc=0):
    cv = Cv(96, 72, 46, 36); f = (9, 13, 10, 14)[t % 4]; J = ((40, 120, 230), CIA, (240, 255, 255)); L = (255, 236, 220) if brilho else VRM
    def motor(cx, cy, p, k):
        cv.poly([(cx - 5 * k, cy - 2.4 * k), (cx - (6 + f) * k, cy), (cx - 5 * k, cy + 2.4 * k)], J, ol=None); cv.poly([(cx - 6 * k, cy - 3 * k), (cx + 3 * k, cy - 4.4 * k), (cx + 9 * k, cy - 1 * k), (cx + 9 * k, cy + 1.6 * k), (cx + 3 * k, cy + 4 * k), (cx - 6 * k, cy + 3 * k)], p, hl=1, sh=2); cv.poly([(cx - 7 * k, cy - 3.4 * k), (cx - 4 * k, cy - 3.4 * k), (cx - 4 * k, cy + 3.4 * k), (cx - 7 * k, cy + 3.4 * k)], CLA); cv.px(cx + 1, cy - 1, VRM, 3 * k, 1)
    motor(-1, -14, AZE, .85); cv.poly([(-6, -5), (-2, -13), (4, -13), (5, -5)], AZE)                      # asa de tras
    cv.poly([(-13, -4), (-24, -12), (-20, -2), (-24, 3), (-12, 4)], AZE, sh=2); cv.px(-21, -8, VRM, 2, 2)      # leme
    cv.limb((4, 6), (4, 11), 2, 2, VAZ); cv.poly([(-3 - arma, 9), (6 - arma, 8), (9 - arma, 9.5), (9 - arma, 12.5), (6 - arma, 14), (-3 - arma, 13)], CAN); cv.poly([(9 - arma, 10), (18 - arma, 10), (18 - arma, 12), (9 - arma, 12)], CAN); cv.poly([(17 - arma, 9), (20 - arma, 9), (20 - arma, 13), (17 - arma, 13)], AZE)
    cv.poly([(-15, -4), (-7, -9), (8, -9), (17, -4), (19, 1), (15, 6), (4, 8), (-9, 7), (-16, 3)], AZA, hl=2, sh=3); cv.poly([(-6, -8), (1, -9), (4, -5), (-6, -3)], CLA, ol=None); [cv.line([(-12 + k * 2.4, 0), (-13 + k * 2.4, 4)], OUT, 1) for k in range(4)]
    cv.ell((12, -1), 6.6, 6.2, AZE); luz(cv, (12.6, -1), 3.8, L); cv.poly([(5, -7), (15, -8), (19, -4), (11, -4.6)], AZA)           # olho com sobrancelha
    motor(-5, 4, AZA, 1); brilho and brilho_boca(cv, (23 - arma, 11)); return cv.img()
def brilho_boca(cv, c): cv.ell(c, 3.6, 3.6, (CIA, CIA, CIA), ol=None); cv.ell(c, 2, 2, ((255, 255, 255),) * 3, ol=None)
def a_vigia(): return dict(idle=[vigia(i) for i in range(4)], walk=[vigia(i) for i in range(4)], prepara=[vigia(0, 0, 1), vigia(1)], ataca=[vigia(2, 4, 1)], dor=[vigia(1).rotate(20)], voando=[vigia(1).rotate(50)], caido=[vigia(2).rotate(120)])
# --- Raptor: ave blindada branca, dourada e roxa, da linha do Overlord
def raptor(corpo=(0, -34), cab=(17, -44), ff=(5, 0), fb=(-5, 0), cauda=(-25, -40), boca=0):
    cv = Cv(116, 92, 54, 84); x, y = corpo
    def leg(q, f, p):
        j, k = ik(q, (f[0] - 5, f[1] - 11), 13, 13, -1); cv.limb(q, j, 5.2, 3, p, hl=2, sh=2); cv.limb(j, k, 2.2, 1.8, VAZ); cv.plate(j, k, [(.05, -3), (.75, -2.4), (.75, 2.4), (.05, 3)], p); cv.ell(j, 2.6, 2.6, OUR); cv.limb(k, (f[0], f[1] - 2), 1.6, 1.5, VAZ); cv.poly([(f[0] - 3, f[1] - 3), (f[0] + 4, f[1] - 3), (f[0] + 9, f[1]), (f[0] - 3, f[1])], OUR); cv.px(f[0] + 8, f[1] - 1, CRI[2], 2, 1)
    def asa(s, p, k):
        for g, L in ((62, 26), (36, 24), (10, 18)): t = math.radians(180 - g - (cauda[1] + 40) * k); d = (math.cos(t), -math.sin(t)); n = (-d[1], d[0]); P = lambda u, v: (s[0] + d[0] * u + n[0] * v, s[1] + d[1] * u + n[1] * v); cv.poly([P(0, -3), P(L * .5, -4), P(L, 0), P(L * .5, 3), P(0, 3)], p, hl=1, sh=1); cv.line([P(5, 0), P(L * .35, -1.6), P(L * .5, .8), P(L * .85, -.4)], (255, 226, 255), 1)
    asa((x + 1, y - 5), ROX, 1.2); leg((x + 2, y + 4), fb, BRE)
    pts = [(x - 8 + (cauda[0] - x + 8) * t, y + (cauda[1] - y) * t + 5 * math.sin(t * 3)) for t in (0, .35, .7, 1)]; [cv.limb(pts[i], pts[i + 1], 3.4 - i, 2.6 - i * .8, VAZ if i % 2 else BRA) for i in range(3)]; c = pts[3]; [cv.poly([(c[0] + 2, c[1] - 1), (c[0] - 9, c[1] + d), (c[0] - 5, c[1] + d + 3), (c[0] + 1, c[1] + 2)], CRI) for d in (-7, 1)]
    cv.limb((x + 7, y - 4), (cab[0] - 4, cab[1] + 2), 3.2, 2.6, VAZ); cv.poly([(x - 12, y - 2), (x - 6, y - 9), (x + 6, y - 9), (x + 13, y - 3), (x + 9, y + 6), (x - 6, y + 7)], BRA, hl=2, sh=2); cv.line([(x - 8, y + 3), (x + 7, y + 3)], OUR[1]); luz(cv, (x + 6, y - 2), 2.2, LIL); leg((x - 1, y + 4), ff, BRA); asa((x - 4, y - 5), CRI, 1.2)
    a, b = cab; cv.poly([(a - 3, b + 2 + boca), (a + 11, b + 3 + boca), (a + 3, b + 6 + boca), (a - 4, b + 5)], VAZ); cv.poly([(a - 7, b - 3), (a - 1, b - 7), (a + 6, b - 4), (a + 16, b + 2), (a + 5, b + 3), (a - 5, b + 3)], BRA, hl=1, sh=1); cv.poly([(a + 6, b - 3), (a + 16, b + 2), (a + 6, b + 2)], OUR, ol=None); cv.poly([(a - 5, b - 4), (a - 14, b - 13), (a, b - 7)], CRI); vis(cv, a, b - 3, 4, LIL); return cv.img()
def a_raptor():
    R = raptor; return dict(idle=[R(corpo=(0, -34 + b), cab=(17, -44 + b), cauda=(-25, -40 + 2 * b)) for b in (0, 1, 1, 0)], walk=[R(corpo=(1, -34 - u), cab=(19, -43 - u + abs(c)), ff=f, fb=t, cauda=(-25, -40 + 3 * c)) for f, t, u, c in ciclo(8, 12, 8)], prepara=[R(corpo=(-4, -23), cab=(14, -28), ff=(4, 0), fb=(-6, 0), cauda=(-28, -38), boca=2)], ataca=[R(corpo=(0, -40), cab=(16, -48), ff=(20, -14), fb=(15, -20), cauda=(-24, -52), boca=5)],
        **comuns(R, 116, 92, 54, 84, dict(corpo=(-3, -34), cab=(9, -50), ff=(6, 0), fb=(-4, 0), cauda=(-26, -28), boca=3)))
# --- Artilheiro: caminhante de quatro patas com dois canhoes, o robo do Igapo
def artilheiro(c=(-2, -36), pf=((-22, 0), (14, 0)), pt=((-12, -3), (24, -3)), ang=0, brilho=0, rec=0, cab=0):
    cv = Cv(144, 112, 62, 102); x, y = c
    def leg(q, f, p, r):
        s = 1 if f[0] > x else -1; j = (q[0] + (f[0] - q[0]) * .75 + s * 6, q[1] + 4 + f[1] * .4); cv.limb(q, j, 4, 3.2, VAZ); cv.plate(q, j, [(.1, -5), (.95, -4), (.95, 4), (.1, 5)], p, hl=1, sh=2); k = (f[0], f[1] - 4); cv.limb(j, k, 3, 2.4, VAZ); cv.plate(j, k, [(.1, -4), (.6, -5), (.95, -3), (.95, 3), (.6, 5), (.1, 4)], p, hl=1, sh=2); cv.ell(j, 3, 3, r); cv.poly([(k[0] - 6, k[1] + 4), (k[0] - 3, k[1]), (k[0] + 3, k[1]), (k[0] + 7, k[1] + 4)], p)
    def canhao(o, p, k):
        d = (math.cos(ang), -math.sin(ang)); n = (-d[1], d[0]); P = lambda u, v: (o[0] + d[0] * (u - rec) + n[0] * v, o[1] + d[1] * (u - rec) + n[1] * v); cv.poly([P(6, -3), P(26, -2.6), P(26, 2.6), P(6, 3)], CAN if k else escurece(CAN), sh=2); cv.poly([P(24, -4.4), P(30, -4.4), P(30, 4.4), P(24, 4.4)], p, sh=1); cv.poly([P(-10, -5), P(8, -6), P(9, 5), P(-10, 5)], p, hl=2, sh=2); [cv.poly([P(-7 + k * 4, -4), P(-5 + k * 4, -4), P(-5 + k * 4, 0), P(-7 + k * 4, 0)], (VRM, VRM, (255, 170, 140)), ol=None) for k in range(3 if k else 0)]; [cv.line([P(u, -2.6), P(u, 2.6)], OUT, 1) for u in (12, 15, 18, 21)]; cv.poly([P(28.6, -2.4), P(30, -2.4), P(30, 2.4), P(28.6, 2.4)], VAZ, ol=None)
        if brilho: cv.ell(P(31, 0), 3.4, 3.4, ((255, 255, 255),) * 3 if brilho == 1 else ((90, 200, 50), VRD, (250, 255, 220)), ol=None)
        if brilho > 1 and k: cv.poly([P(31, -6), P(38, -2), P(47, 0), P(38, 3), P(31, 6)], ((90, 200, 50), VRD, (250, 255, 220)), ol=None)
    canhao((x + 7, y - 15), MUE, 0); [leg((x + (-7 if i == 0 else 9), y + 4), f, MUE, MUS) for i, f in enumerate(pt)]
    cv.poly([(x - 18, y - 4), (x - 11, y - 12), (x + 9, y - 12), (x + 19, y - 4), (x + 17, y + 5), (x + 8, y + 10), (x - 11, y + 10), (x - 18, y + 4)], MUS, hl=2, sh=3); cv.poly([(x - 12, y - 7), (x - 6, y - 10), (x + 3, y - 10), (x, y - 3), (x - 12, y - 2)], tuple(tuple(min(255, v + 24) for v in t) for t in MUS), ol=None); m = cv.m_poly([(x - 15, y + 4), (x - 1, y + 4), (x - 2, y + 8), (x - 12, y + 8)]); faixas(cv, m, passo=6); [cv.px(x - 10 + k * 5, y, OUT, 3, 2) for k in range(3)]
    hx, hy = x + 15 - cab, y - 1; cv.poly([(hx - 6, hy - 6), (hx + 2, hy - 7), (hx + 8, hy - 2), (hx + 7, hy + 5), (hx - 3, hy + 7)], MUS, hl=1, sh=2); cv.cabo([(x + 6, y + 6), (x + 12, y + 13), (hx, hy + 6)], 1); luz(cv, (hx + 2, hy - 1), 2.8, VRD); cv.px(hx + 5, hy + 3, VRM, 2, 2)
    [leg((x + (-11 if i == 0 else 7), y + 6), f, MUS, CAN) for i, f in enumerate(pf)]; canhao((x - 3, y - 15), MUS, 1); return cv.img()
def a_artilheiro():
    A = artilheiro; w = []
    for k in range(8): p = lambda bx, by, d: (bx + 7 * math.cos(k / 8 * 6.283 + d), by - max(0, 6 * math.sin(k / 8 * 6.283 + d))); w.append(A(c=(-2, -36 - k % 4 // 2), pf=(p(-22, 0, 0), p(14, 0, 3.14)), pt=(p(-12, -3, 3.14), p(24, -3, 0))))
    pr = dict(c=(-3, -31), pf=((-26, 0), (15, 0)), pt=((-14, -3), (27, -3))); return dict(idle=[A(c=(-2, -36 + b)) for b in (0, 0, 1, 1)], walk=w, prepara=[A(**pr, brilho=b) for b in (0, 1)], ataca=[A(**{**pr, 'c': (-7, -31)}, brilho=2, rec=5)], **comuns(A, 144, 112, 62, 102, dict(c=(-6, -33), ang=.5, cab=2), -2))
# --- Escorpiao: miniaranha de aco com ferrao de laser, da linha da Arachne
def escorpiao(c=(0, -12), fase=0, ferrao=(4, -40), cauda=(-20, -30), garra=0):
    cv = Cv(120, 84, 56, 74); x, y = c
    def pata(u, k, p, r): f = (u * 2 + 4 * math.cos(fase + k), -max(0, 3 * math.sin(fase + k))); j = (u * 1.75, y - 5); cv.limb((u * .8, y + 2), j, 1.8, 1.6, p); cv.poly([(j[0] - 2, j[1]), (j[0] + 2, j[1]), f], r); cv.px(j[0] - 1, j[1] - 1, CIA, 2, 2)
    [pata(u + 3, k * 2.1 + 3, AZE, AZE) for k, u in enumerate((-14, -2, 11))]; p0, p1, p2 = (x - 11, y - 3), cauda, ((cauda[0] + ferrao[0]) / 2 - 3, min(cauda[1], ferrao[1]) - 5)
    for a, b, r in ((p0, p1, 3), (p1, p2, 2.8), (p2, ferrao, 2.4)): cv.limb(a, b, r, r - .4, AZA); luz(cv, b, 1.7, CIA); u = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); cv.ell(u, r + .4, r + .4, CLA)
    cv.poly([(ferrao[0] - 4, ferrao[1] - 3), (ferrao[0] + 4, ferrao[1] - 3), (ferrao[0] + 6, ferrao[1] + 2), (ferrao[0] - 1, ferrao[1] + 3)], AZA); cv.poly([(ferrao[0] + 4, ferrao[1] - 1), (ferrao[0] + 12, ferrao[1] + 5), (ferrao[0] + 2, ferrao[1] + 3)], LAM)
    cv.ell((x - 4, y - 3), 12, 8.5, AZA, hl=2, sh=3); cv.line([(x - 9, y - 10), (x - 11, y + 3)], AZA[0]); cv.line([(x - 2, y - 11), (x - 3, y + 4)], AZA[0]); cv.poly([(x - 8, y - 9), (x - 3, y - 9.5), (x - 3, y - 5), (x - 8, y - 4.5)], VAZ); cv.px(x - 7, y - 8.5, CIA, 3, 3); [cv.line([(x - 13 + k * 1.6, y + 1), (x - 12.4 + k * 1.6, y + 4)], OUT, 1) for k in range(3)]
    [pata(u, k * 2.1, AZA, CLA) for k, u in enumerate((-13, 0, 11))]; cv.poly([(x + 4, y - 7), (x + 11, y - 8), (x + 17, y - 3), (x + 16, y + 3), (x + 9, y + 5), (x + 4, y + 2)], AZA, hl=1, sh=2); [luz(cv, (x + a, y + b), r, CIA) for a, b, r in ((9, -3.5, 2), (13.6, -2, 1.6), (11, 1.6, 1.3))]
    q = (x + 19 + garra, y + 2); [cv.poly([(q[0] - 4, q[1] + d), (q[0] + 1, q[1] + d * 3), (q[0] + 6, q[1] + d * 2.4), (q[0] + 9, q[1] + d * .4), (q[0] + 3, q[1] + d)], CLA) for d in (-1.6, 1.6)]; return cv.img()
def a_escorpiao():
    E = escorpiao; return dict(idle=[E(c=(0, -12 + b * .5), ferrao=(4 + b, -40 + b)) for b in (0, 1, 2, 1)], walk=[E(fase=k * 1.047, ferrao=(4, -40 + k % 2)) for k in range(6)], prepara=[E(c=(-3, -10), ferrao=(-14, -44), cauda=(-26, -28), garra=-3)], ataca=[E(c=(4, -12), ferrao=(30, -24), cauda=(-12, -34), garra=3)], **comuns(E, 120, 84, 56, 74, dict(c=(-2, -13), ferrao=(-12, -36), cauda=(-24, -24))))
TAM = dict(sucata=(96, 80, 46, 74), lamina=(120, 76, 52, 70), bruto=(150, 116, 70, 108), vigia=(96, 72, 46, 36), raptor=(116, 92, 54, 84), artilheiro=(144, 112, 62, 102), escorpiao=(120, 84, 56, 74))
if __name__ == '__main__':
    for n in sys.argv[1:] or TAM: grava(n, *TAM[n], globals()['a_' + n]())
