"""Ruinas e objetos do primeiro plano e os pisos das cinco fases. python primeiro_plano.py"""
from fundos import *
CON = ((58, 52, 72), (92, 84, 106), (130, 122, 142)); MAD = ((74, 46, 44), (118, 78, 60), (164, 118, 86)); RT = ((58, 50, 74), (90, 80, 106), (128, 118, 142))
P = 600
def base(cores, n, seed): cv = Cv(P, 80); r = np.random.RandomState(seed).rand(80, P); cv.a[..., :3] = np.array(cores, np.uint8)[np.where(r < n, 0, np.where(r > 1 - n, 2, 1))]; cv.a[..., 3] = 255; return cv, r
def calcada(cv, c, h=13):
    cv.px(0, 0, c[1], P, h); [cv.line([(x + 6, 0), (x, h - 1)], c[0]) for x in range(0, P, 20)]; cv.px(0, 0, c[0], P, 2); cv.px(0, h, c[2], P, 1); cv.px(0, h + 1, c[0], P, 3); cv.px(0, h + 4, (38, 32, 50), P, 2)
def estrago(cv, R, n, esc, det, y0=20, cr=4):
    for _ in range(n):
        a, b = R.randrange(30, P - 60), R.randrange(y0, 74); p = [(a, b)]
        for _ in range(R.randrange(3, 7)): a += R.randrange(-14, 15); b += R.randrange(-4, 6); p.append((a, max(y0, b)))
        cv.line(p, esc)
    for _ in range(cr): a, b, r = R.randrange(40, P - 40), R.randrange(y0 + 10, 70), R.randrange(9, 20); cv.paint(cv.m_ell((a, b), r + 2, r * .34 + 1.5), det[0]); cv.paint(cv.m_ell((a, b + 1), r, r * .34), esc); cv.paint(cv.m_ell((a + 1, b + 2), r * .7, r * .2), PRE)
    for _ in range(n * 3): a, b, w = R.randrange(P - 6), R.randrange(4, 76), R.randrange(1, 5); cv.px(a, b, R.choice(det), w, 2); cv.px(a, b + 2, esc, w + 1, 1)
def p1():      # paralelepipedo do Largo de Sao Sebastiao
    cv, r = base([(62, 56, 74), (72, 66, 86), (80, 74, 96)], .1, 1); R = random.Random(1)
    y, k = 19, 0
    while y < 80:
        h = 4 + (y - 19) // 14; cv.px(0, y + h, (46, 40, 58), P, 1); w = 10 + (y - 19) // 6; w = P / round(P / w); [cv.px(i * w + (k % 2) * w / 2, y, (46, 40, 58), 1, h) for i in range(round(P / w))]
        for _ in range(16): i = R.randrange(round(P / w)); cv.px(i * w + (k % 2) * w / 2 + 1, y, R.choice(((88, 80, 102), (62, 54, 74), (92, 76, 88))), w - 2, h)
        y += h + 1; k += 1
    calcada(cv, ((84, 76, 94), (116, 106, 124), (156, 146, 158))); estrago(cv, R, 12, (36, 30, 46), ((104, 94, 112), (134, 124, 136), (120, 80, 64))); return cv
def p2():      # pista da ponte
    cv, r = base([(50, 40, 62), (62, 50, 72), (74, 60, 82)], .08, 2); R = random.Random(2); cv.px(0, 0, CON[1], P, 9); cv.px(0, 0, CON[2], P, 1); cv.px(0, 9, CON[0], P, 2); cv.px(0, 11, (36, 28, 48), P, 2); [cv.px(x, 1, CON[0], 1, 8) for x in range(0, P, 60)]
    cv.px(0, 16, (206, 160, 76), P, 2); [cv.poly([(x, 44), (x + 40, 44), (x + 36, 48), (x - 4, 48)], ((206, 196, 190),) * 3, ol=None) for x in range(16, P, 100)]; cv.paint((r > .7) & (((cv.yy > 43) & (cv.yy < 50)) | ((cv.yy > 15) & (cv.yy < 18))), (62, 50, 72))
    for x in range(0, P, 200): cv.line([(x + 60, 13), (x + 44, 80)], (30, 24, 40)); cv.line([(x + 63, 13), (x + 47, 80)], (30, 24, 40)); [cv.px(x + 61 - i * 1.33, 14 + i * 5, CON[1], 3, 2) for i in range(13)]
    estrago(cv, R, 16, (32, 24, 42), ((104, 84, 104), (134, 110, 126), (130, 74, 60)), 20, 5); return cv
def p3():      # calcadao de ondas da Ponta Negra
    cv, r = base([(168, 158, 172), (186, 176, 188), (200, 192, 202)], .12, 3); R = random.Random(3); y = cv.yy - 12.; z = 6 + y * .24; o = np.floor((y * 1.25 / (1 + y * .012) + 5.5 * np.sin(cv.xx * 2 * math.pi / 60)) / 11) % 2 == 0
    cv.paint(o & (cv.yy > 12), (54, 50, 74)); cv.paint(o & (cv.yy > 12) & (r < .1), (66, 62, 88)); g = (cv.xx + (cv.yy // 4 % 2) * 3) % 6 == 0; cv.a[(g | (cv.yy % 4 == 0)) & (cv.yy > 12), :3] = (cv.a[(g | (cv.yy % 4 == 0)) & (cv.yy > 12), :3] * .9).astype(np.uint8)
    calcada(cv, ((80, 72, 96), (114, 104, 128), (166, 154, 170)), 9); cv.a[..., :3] = (cv.a[..., :3] * .66 + np.array((40, 38, 84)) * .2).astype(np.uint8); estrago(cv, R, 9, (34, 30, 54), ((110, 100, 122), (90, 80, 104), (130, 104, 84)), 20, 3); return cv
def p4():      # trapiche de madeira e lama do igapo
    cv, r = base([(38, 40, 40), (48, 50, 46), (60, 62, 52)], .14, 4); R = random.Random(4); cv.px(0, 0, (28, 58, 50), P, 14); [cv.px(R.randrange(P - 20), R.randrange(1, 13), R.choice(((66, 110, 84), (20, 44, 44))), R.randrange(4, 18), 1) for _ in range(90)]
    for x in range(0, P, 5): h = R.randrange(2, 8); cv.px(x, 14 - h, R.choice(VDA), 2, h + 2)
    for _ in range(26): a, b, w = R.randrange(20, P - 60), R.randrange(22, 74), R.randrange(12, 34); cv.paint(cv.m_ell((a, b), w, w * .16), (30, 58, 54)); cv.px(a - w * .5, b - 1, (74, 118, 94), w * .7, 1)
    y = 30
    for k in range(5):
        h = 7 + k; cv.px(0, y, MAD[1], P, h); cv.px(0, y, MAD[2], P, 1); cv.px(0, y + h - 2, MAD[0], P, 2); 
        for x in range(0, P, 100): u = x + k * 37 % 100; cv.px(u, y, PRE, 1, h); cv.px(u - 4, y + 3, PRE); cv.px(u + 4, y + 3, PRE)
        for _ in range(22): cv.px(R.randrange(P - 24), y + R.randrange(2, h - 2), MAD[0], R.randrange(6, 22), 1)
        for _ in range(3): u = R.randrange(20, P - 40); cv.px(u, y, (34, 40, 42), R.randrange(8, 20), h)
        y += h + 1
    for _ in range(50): a, b = R.randrange(P - 8), R.randrange(18, 76); cv.px(a, b, R.choice((VDA[1], VDA[2], (130, 96, 50))), 3, 1); cv.px(a + 1, b + 1, VDA[0], 2, 1)
    return cv
def p5():      # deque de aco do porto flutuante
    cv, r = base([(50, 54, 72), (60, 64, 84), (70, 76, 98)], .07, 5); R = random.Random(5)
    for i, y in enumerate((16, 34, 55)): h = (18, 21, 25)[i]; cv.px(0, y, (92, 98, 122), P, 1); cv.px(0, y + h - 1, (34, 36, 54), P, 1); [(cv.px(x + i * 25, y, (34, 36, 54), 1, h), cv.px(x + i * 25 + 1, y, (92, 98, 122), 1, h), [cv.px(x + i * 25 + d, y + q, (104, 110, 134), 2, 1) for d in (4, 92) for q in (3, h - 5)]) for x in range(0, P, 100)]
    for x in range(0, P, 10): [cv.px(x + (y // 5 % 2) * 5, y, (76, 82, 106), 3, 1) for y in range(20, 78, 5)]
    m = (cv.yy >= 4) & (cv.yy < 13); cv.paint(m, (214, 160, 50)); cv.paint(m & ((cv.xx + cv.yy) % 20 < 10), (38, 32, 44)); cv.px(0, 0, FERRO[2], P, 4); cv.px(0, 3, FERRO[0], P, 1); cv.px(0, 13, FERRO[0], P, 3)
    for _ in range(22): a, b, w = R.randrange(20, P - 40), R.randrange(20, 74), R.randrange(6, 20); m = cv.m_ell((a, b), w, w * .24) & (r > .25); cv.paint(m, (104, 62, 58)); cv.paint(m & (r > .8), (140, 84, 64))
    estrago(cv, R, 7, (34, 34, 50), ((112, 112, 130), (90, 92, 114), (130, 74, 60)), 20, 2); return cv
def tela(w=300, h=150): return Cv(w, h, 20, h - 4)
def o_casa(seed, w, h, pal): cv = tela(); R = random.Random(seed); casarao(cv, R, 4, w, h, pal, 0, ruina=1); entulho(cv, R, w - 34, 56, 18, pal, 0); entulho(cv, R, -14, 40, 10, CON, 0); return cv
def o_hotel(seed, w, h, neon, nome):
    """torre da orla com a ponta arrancada"""
    cv = tela(); R = random.Random(seed); pal = ((52, 48, 78), (80, 74, 110), (118, 110, 146)); pts = [(0, 0), (0, -h + 26), (10, -h + 18), (16, -h + 30), (w * .4, -h + 8), (w * .5, -h), (w, -h + 4), (w, 0)]; m = cv.stamp(cv.m_poly(pts), pal, hl=2, sh=4); a0 = cv.a.copy()
    for y in range(-h + 12, -34, 15):
        for x in range(6, w - 14, 18): q = R.random(); cv.px(x, y, PRE if q < .5 else (236, 180, 96) if q < .68 else (70, 84, 126), 13, 8); cv.px(x - 2, y + 8, pal[2], 17, 2); cv.px(x - 2, y + 10, pal[0], 17, 1); q > .93 and cv.px(x + 1, y + 3, (240, 110, 44), 11, 5)
    cv.poly([(w * .62 + math.cos(k * .7) * R.uniform(10, 17), -h * .55 + math.sin(k * .7) * R.uniform(9, 14)) for k in range(9)], (PRE,) * 3, ol=pal[2]); cv.a[~m] = a0[~m]
    cv.px(4, -29, pal[0], w - 8, 29)
    for x in range(8, w - 24, 30): cv.px(x, -24, (44, 52, 92), 24, 24); cv.line([(x, -4), (x + 20, -24)], (110, 126, 180)); cv.poly([(x + 6, -1), (x + 9, -14), (x + 16, -10), (x + 19, -1)], (PRE,) * 3, ol=None)
    l = len(nome) * 6 + 8; cv.poly([(w / 2 - l / 2, -42), (w / 2 + l / 2, -42), (w / 2 + l / 2, -29), (w / 2 - l / 2, -29)], ((20, 14, 30), (34, 24, 46), neon)); text(cv, w / 2 - l / 2 + 5, -39, nome, neon); entulho(cv, R, -16, 60, 20, CON, 0); entulho(cv, R, w - 24, 44, 15, CON, 0); return cv
def o_mureta():
    cv = Cv(204, 60, 2, 56); [cv.poly([(x, -40), (x + 5, -40), (x + 6, 0), (x - 1, 0)], CON, sh=2) for x in (0, 48, 144, 194)]
    for y in (-37, -24): cv.limb((0, y), (92, y), 1.8, 1.8, FERRO); cv.limb((104, y - 2), (198, y), 1.8, 1.8, FERRO)
    cv.limb((92, -37), (106, -22), 1.8, 1.6, FERRO); [cv.px(x, -24, FERRO[1], 1, 16) for x in range(8, 196, 8) if not 90 < x < 108]; cv.poly([(-2, -9), (200, -9), (200, 0), (-2, 0)], CON, hl=2, sh=2); return cv
def o_mastro():
    cv = Cv(300, 150, 150, 146); C = ((74, 60, 88), (118, 98, 122), (170, 146, 158))
    for k in range(9):
        for s in (-1, 1): cv.line([(s * 4, -142 + k * 9), (s * (142 - k * 9), -8)], (150, 122, 140) if k % 3 else (190, 158, 160))
    cv.poly([(-18, 0), (-12, -146), (12, -146), (18, 0), (8, 0), (5, -80), (-5, -80), (-8, 0)], C, hl=2, sh=4); cv.poly([(-14, -92), (14, -92), (14, -80), (-14, -80)], C, hl=2, sh=2); [cv.line([(-9, -120 + k * 34), (-3, -112 + k * 34), (-6, -102 + k * 34)], C[0]) for k in range(3)]; return cv
def o_palmeira(): cv = tela(150, 150); palmeira(cv, 60, 0, 104, 12); cv.poly([(44, 0), (48, -9), (74, -9), (78, 0)], CON, sh=2); return cv
def o_quiosque():
    cv = tela(150, 110); R = random.Random(5); A = ((36, 88, 108), (62, 136, 148), (134, 200, 196)); cv.poly([(6, 0), (6, -52), (84, -52), (84, 0)], ((72, 44, 48), (110, 72, 62), (150, 108, 82)), hl=2, sh=3); cv.px(12, -46, PRE, 66, 24); [cv.px(14 + k * 11, -44, R.choice(((214, 70, 70), (90, 190, 110), (240, 190, 80), (100, 150, 220))), 6, 9) for k in range(6)]; cv.px(12, -34, MAD[1], 66, 2); cv.poly([(0, -22), (90, -22), (90, -17), (0, -17)], MAD)
    [cv.px(8 + k * 7, -16, MAD[0], 1, 16) for k in range(11)]; cv.poly([(-8, -50), (14, -76), (70, -76), (98, -50)], A, hl=2, sh=2); [cv.line([(14 + k * 14, -76), (-8 + k * 26.5, -50)], A[0]) for k in range(1, 4)]; cv.poly([(16, -92), (76, -92), (76, -80), (16, -80)], ((20, 14, 30), (34, 24, 46), (255, 90, 170))); text(cv, 22, -89, 'TACACA', (255, 120, 190)); return cv
def o_guardasol():
    cv = tela(80, 70); cv.limb((22, 0), (26, -46), 1.2, 1.2, BRC); [cv.poly([(26, -54), (0 + k * 11, -36), (11 + k * 11, -36)], ((150, 40, 60), (214, 72, 80), (250, 130, 120)) if k % 2 else BRC, ol=None) for k in range(5)]; cv.line([(0, -36), (26, -55), (55, -36), (0, -36)], OUT); cv.poly([(34, 0), (36, -8), (56, -14), (57, -11), (40, -5), (40, 0)], BRC); return cv
def o_banco():
    cv = tela(90, 40); [cv.poly([(x, 0), (x, -10), (x + 5, -10), (x + 5, 0)], FERRO) for x in (3, 45)]; cv.poly([(0, -13), (54, -13), (54, -9), (0, -9)], MAD); cv.poly([(0, -24), (54, -24), (54, -20), (0, -20)], MAD); cv.poly([(0, -18), (54, -18), (54, -15), (0, -15)], MAD); return cv
def o_barreira():
    cv = tela(90, 40); cv.poly([(0, 0), (4, -8), (9, -24), (49, -24), (54, -8), (58, 0)], CON, hl=2, sh=3); m = cv.m_poly([(10, -21), (48, -21), (51, -12), (7, -12)]); cv.paint(m, (214, 160, 50)); cv.paint(m & ((cv.xx + cv.yy) % 14 < 7), (40, 32, 44)); return cv
def o_tronco():
    cv = Cv(150, 150, 74, 146); R = random.Random(8); T = ((38, 28, 34), (70, 52, 48), (112, 86, 66)); cv.oy = 0; cv.ox = 0; tronco(cv, R, 74, 146, 25, T, -6); [cipo(cv, R, x, 0, L, (52, 80, 50)) for x, L in ((58, 84), (82, 58), (98, 100), (46, 60))]; [cv.ell((x, y), 7, 3, ((120, 60, 40), (190, 104, 60), (240, 170, 110))) for x, y in ((57, 92), (92, 78), (60, 64))]; return cv
def o_caido():
    cv = tela(230, 70); R = random.Random(9); T = ((38, 28, 34), (76, 56, 50), (118, 90, 68)); cv.limb((8, -12), (170, -20), 13, 9, T, hl=2, sh=5); cv.ell((8, -12), 8, 13, ((90, 64, 48), (150, 112, 78), (190, 150, 104))); cv.ell((8, -12), 4, 7, ((90, 64, 48),) * 3, ol=None); [cv.limb((x, -20), (x + d, -44), 3, 1.4, T) for x, d in ((60, -9), (118, 12))]; [cv.ell((R.randrange(20, 164), -26 - R.randrange(5)), 9, 4, VDA) for _ in range(9)]; return cv
def o_palafita():
    """casa de madeira sobre estacas, meio destruida"""
    cv = tela(230, 150); R = random.Random(6); [cv.limb((x, -44), (x + d, 0), 2.4, 2.4, MAD) for x, d in ((8, 0), (44, -3), (82, 3), (120, 0))]; cv.limb((8, -8), (44, -40), 1.5, 1.5, MAD); cv.limb((82, -8), (120, -40), 1.5, 1.5, MAD); cv.poly([(-6, -48), (140, -48), (140, -42), (-6, -42)], MAD, sh=2)
    P1 = ((36, 74, 84), (58, 112, 118), (108, 164, 156)); cv.poly([(4, -48), (4, -94), (92, -94), (98, -80), (108, -84), (124, -62), (124, -48)], P1, hl=2, sh=3); [cv.px(x, -92, P1[0], 1, 44) for x in range(12, 92, 9)]; cv.px(16, -82, PRE, 16, 15); cv.px(18, -80, (238, 184, 96), 12, 11); cv.px(23, -82, P1[2], 2, 15); cv.px(48, -84, (96, 56, 48), 18, 36); cv.px(62, -66, OURO, 2, 2)
    TL = ((96, 58, 54), (150, 92, 72), (200, 140, 106)); cv.poly([(-8, -92), (14, -116), (88, -116), (100, -104), (92, -98), (104, -90)], TL, hl=2, sh=2); [cv.line([(14 + k * 9, -115), (0 + k * 11, -93)], TL[0]) for k in range(8)]; entulho(cv, R, 100, 50, 16, MAD, -44); return cv
def o_mata():
    cv = tela(110, 50); R = random.Random(3)
    for x in range(6, 70, 7):
        for a in (-65, -35, -8, 22, 50): t = math.radians(a - 90); L = R.randrange(16, 30); cv.limb((x, 0), (x + math.cos(t) * L, math.sin(t) * L), 3.2, 1, VDA, hl=1, sh=1)
    return cv
CX = [((104, 44, 44), (168, 70, 58), (220, 120, 92)), ((40, 62, 98), (62, 96, 142), (112, 150, 190)), ((130, 92, 36), (196, 146, 56), (240, 200, 110)), ((40, 86, 70), (64, 128, 96), (120, 180, 136))]
def cx(cv, x, y, w, h, pal, nome=None):
    cv.poly([(x, y - h), (x + w, y - h), (x + w, y), (x, y)], pal, hl=2, sh=3)
    for u in range(x + 6, x + w - 6, 6): cv.px(u, y - h + 5, pal[0], 2, h - 9); cv.px(u + 2, y - h + 5, pal[2], 1, h - 9)
    if nome: l = len(nome) * 6 + 5; cv.px(x + w / 2 - l / 2, y - h / 2 - 6, pal[1], l, 12); text(cv, x + w / 2 - l / 2 + 3, y - h / 2 - 3, nome, (244, 236, 224))
    [cv.px(x + a, y - b, FERRO[1], 4, 4) for a in (0, w - 4) for b in (h, 4)]
def o_caixas(): cv = tela(260, 150); cx(cv, 0, 0, 110, 40, CX[1], 'MANAUS'); cx(cv, 112, 0, 90, 40, CX[0]); cx(cv, 14, -41, 110, 40, CX[2], 'CODE.EXE'); cx(cv, 30, -82, 88, 38, CX[3]); fogo(cv, random.Random(2), 170, -40, 10); return cv
def o_caixa2(): cv = tela(190, 110); cx(cv, 0, 0, 104, 40, CX[3], 'RIO NEGRO'); cv.poly([(30, -41), (128, -62), (136, -24), (106, -18), (104, -40)], CX[0], hl=2, sh=3); [cv.line([(40 + k * 11, -42 - k * 2.2), (42 + k * 11, -40 - k * 1)], CX[0][0]) for k in range(6)]; entulho(cv, random.Random(1), 98, 56, 18, CON, 0); return cv
def o_grua(): cv = Cv(280, 150, 60, 146); guindaste(cv, 60, 0, 1.4); return cv
def o_barco(): cv = tela(190, 110); barco(cv, 10, 0, 1.8, CX[3]); text(cv, 40, -14, 'CMTE PH', (244, 236, 224)); return cv
def o_poste(): cv = Cv(60, 120, 30, 116); lampiao(cv, 0, 0, 92, 0); return cv
OBJ = dict(casa1=o_casa(3, 104, 130, ROS), casa2=o_casa(8, 118, 118, AMA), casa3=o_casa(14, 92, 134, AZC), hotel=o_hotel(4, 118, 134, (255, 80, 200), 'TROPICAL'), hotel2=o_hotel(9, 96, 124, (90, 230, 240), 'NEGRA'), mureta=o_mureta(), mastro=o_mastro(), palmeira=o_palmeira(), quiosque=o_quiosque(), guardasol=o_guardasol(), banco=o_banco(), barreira=o_barreira(), tronco=o_tronco(), caido=o_caido(), palafita=o_palafita(), mata=o_mata(), caixas=o_caixas(), caixa2=o_caixa2(), grua=o_grua(), barco=o_barco(), poste=o_poste())
if __name__ == '__main__':
    for n, f in enumerate((p1, p2, p3, p4, p5), 1): salva(f(), f'f{n}_piso', k=.95, m=.03)
    for n, c in OBJ.items(): salva(c, 'o_' + n, k=.97, m=.03)
