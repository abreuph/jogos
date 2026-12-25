"""Panoramas das cinco fases. python fundos.py [1..5]"""
from pecas import *
ROS = ((132, 58, 82), (190, 96, 110), (232, 150, 150)); AMA = ((140, 104, 60), (200, 160, 88), (240, 212, 136)); AZC = ((62, 92, 112), (98, 140, 154), (156, 196, 200)); BRC = ((130, 120, 138), (186, 176, 188), (232, 224, 226)); TEL = ((92, 44, 50), (140, 68, 62), (184, 104, 84))
def teatro(cv, R, x, y):
    B = ((150, 134, 150), (212, 200, 204), (248, 240, 236)); c = x + 130
    cv.stamp(cv.m_ell((c, y - 88), 41, 41) & (cv.yy <= y - 88), ((24, 70, 60), (44, 116, 82), (120, 176, 90)), hl=2, sh=3); m = cv.m_ell((c, y - 88), 40, 40) & (cv.yy < y - 89)      # cupula com escamas verde, amarela e azul
    lo = ((cv.xx - c) + 400 + (cv.yy // 4 % 2) * 4) // 8 % 5; cv.paint(m & (cv.yy % 4 > 0) & (lo == 0), (232, 190, 70)); cv.paint(m & (cv.yy % 4 > 0) & (lo == 2), (60, 110, 170)); cv.paint(m & (np.abs(cv.yy - (y - 104)) < 3) & ((cv.xx - c) % 12 < 8), (240, 206, 96))
    cv.poly([(c - 5, y - 126), (c + 5, y - 126), (c + 6, y - 136 + 7), (c - 6, y - 129)], AMA); cv.limb((c, y - 129), (c, y - 135), 1.5, .7, B); cv.poly([(c - 46, y - 94), (c + 46, y - 94), (c + 46, y - 86), (c - 46, y - 86)], B, hl=2)
    cv.poly([(x + 10, y - 86), (x + 250, y - 86), (x + 260, y - 78), (x, y - 78)], TEL, hl=1, sh=2)
    cv.poly([(x, y - 78), (x + 260, y - 78), (x + 260, y - 14), (x, y - 14)], ROS, hl=2, sh=3)
    for k in range(4):
        for u in (x + 9 + k * 19, x + 178 + k * 19): arco(cv, u, y - 70, 9, 19, 'luz' if (k + u) % 3 == 0 else '', B[1]); arco(cv, u, y - 41, 9, 22, '' if k % 2 else 'vidro', B[1])
    for v in (-80, -47): cv.px(x - 2, y + v, B[1], 264, 3); cv.px(x - 2, y + v + 3, B[0], 264, 1)
    for u in (x, x + 78, x + 176, x + 256): cv.px(u, y - 77, B[1], 5, 62); cv.px(u + 4, y - 77, B[0], 1, 62)
    cv.poly([(x + 82, y - 80), (x + 176, y - 80), (x + 176, y - 14), (x + 82, y - 14)], ROS, hl=2, sh=3); cv.stamp(cv.m_ell((c - 1, y - 78), 47, 17) & (cv.yy <= y - 79), B, hl=2, sh=2); cv.paint(cv.m_ell((c - 1, y - 79), 39, 12) & (cv.yy <= y - 81), ROS[1]); cv.ell((c - 1, y - 84), 5, 4, AMA)
    for k in range(5): u = x + 88 + k * 17; cv.px(u, y - 73, PRE, 13, 24); arco(cv, u + 1, y - 41, 11, 26, 'luz' if k % 2 == 0 else '', B[1])
    for k in range(6): u = x + 84 + k * 17; cv.px(u, y - 74, B[1], 4, 27); cv.px(u + 3, y - 74, B[0], 1, 27); cv.px(u - 1, y - 75, B[2], 6, 2); cv.px(u - 1, y - 48, B[2], 6, 2)
    cv.px(x + 82, y - 78, B[1], 94, 3); cv.px(x + 82, y - 47, B[1], 94, 3); [cv.px(x + 86 + k * 4, y - 54, B[1], 1, 6) for k in range(22)]; cv.px(x + 86, y - 55, B[1], 86, 1)
    cv.poly([(x - 16, y - 14), (x + 276, y - 14), (x + 276, y), (x - 16, y)], TEL, hl=2, sh=2); cv.px(x - 18, y - 17, B[1], 296, 3)
    for k in range(5): cv.px(x + 98 - k * 5, y - 14 + k * 3, B[1 if k % 2 else 0], 62 + k * 10, 3)
def f1():
    R = random.Random(11); cv = Cv(W, H); ceu(cv, [(30, 32, 58), (44, 46, 78), (66, 66, 100), (104, 92, 122), (150, 118, 132)], 124); nuvens(cv, R, 26, 6, 60, (40, 40, 68), (62, 62, 94)); nuvens(cv, R, 16, 30, 90, (58, 56, 86), (92, 84, 114))
    for x, w, h, n in ((226, 34, 70, None), (262, 28, 48, None), (300, 40, 84, (255, 80, 130)), (700, 32, 66, None), (738, 44, 82, None), (800, 30, 56, (255, 80, 130)), (850, 38, 74, None), (906, 28, 60, None), (1030, 40, 88, None), (1090, 34, 64, None), (1140, 46, 78, (90, 230, 240)), (1204, 30, 58, None)): torre(cv, R, x, w, h, ((54, 54, 82), (78, 78, 108), (112, 112, 140)), 128, .3, n)
    for x, y in ((330, 40), (770, 66), (1168, 50)): fumaca(cv, R, x, y, 7)
    cv.px(0, 126, (92, 84, 104), W, 20); cv.px(0, 126, (130, 120, 138), W, 1)
    for x, w, h, p in ((-6, 92, 104, AMA), (88, 70, 88, ROS), (160, 58, 76, AZC), (1180, 60, 74, AZC), (1242, 66, 84, AMA), (1310, 84, 96, BRC), (1396, 100, 108, ROS), (1498, 80, 98, AMA)): casarao(cv, R, x, w, h, p, 130)
    for x, r in ((236, 20), (274, 17), (322, 21), (700, 22), (748, 18), (790, 24), (842, 20), (986, 22), (1026, 26), (1078, 21), (1130, 24)): arvore(cv, R, x, 130, r)
    teatro(cv, R, 396, 131)
    x = 912; P_ = PEDRA; cv.poly([(x - 30, 131), (x - 26, 122), (x + 26, 122), (x + 30, 131)], P_); cv.poly([(x - 18, 122), (x - 15, 108), (x + 15, 108), (x + 18, 122)], P_, hl=2, sh=2); cv.poly([(x - 9, 108), (x - 7, 66), (x + 7, 66), (x + 9, 108)], P_, hl=2, sh=2); cv.poly([(x - 12, 66), (x + 12, 66), (x + 9, 60), (x - 9, 60)], P_)      # monumento a abertura dos portos
    BZ = ((34, 52, 52), (60, 88, 80), (110, 142, 120)); cv.poly([(x - 6, 60), (x - 4, 42), (x + 4, 42), (x + 7, 60)], BZ, sh=2); cv.ell((x, 38), 3, 3.4, BZ); cv.limb((x + 3, 44), (x + 11, 30), 1.5, 1.2, BZ); cv.limb((x - 3, 45), (x - 9, 53), 1.5, 1.2, BZ); cv.ell((x + 12, 28), 2, 2.6, ((200, 120, 40), OURO, (255, 250, 210))); [cv.ell((x + u, 112), 4, 6, BZ) for u in (-21, 21)]
    for x in (214, 372, 688, 860, 968, 1160): lampiao(cv, x, 132, 48, 0)
    for x in (296, 726, 1100): fogo(cv, R, x, 133, 8)
    return cv
def f2():
    R = random.Random(22); cv = Cv(W, H); ceu(cv, [(40, 26, 74), (74, 38, 96), (124, 54, 108), (184, 78, 100), (236, 126, 84), (255, 186, 104)], 106); nuvens(cv, R, 22, 8, 48, (66, 36, 92), (120, 60, 116)); nuvens(cv, R, 18, 40, 84, (142, 60, 104), (228, 128, 110))
    cv.paint(cv.m_ell((560, 96), 22, 22), (255, 226, 150)); m = np.zeros((H, W), bool)
    for x in range(-10, W, 13): m |= cv.m_ell((x, 100), 12, R.randrange(5, 12))
    cv.paint(m, (54, 38, 76)); cv.paint(m & ~shift(m, 0, 1), (92, 54, 92)); agua(cv, R, 101, [(104, 54, 92), (70, 42, 88), (46, 34, 74)], [(214, 116, 96), (150, 74, 100), (56, 38, 80), (56, 38, 80)], 520)
    CO = ((74, 60, 88), (118, 98, 122), (170, 146, 158)); [cv.px(544 + R.randrange(-14, 24), y, (255, 200, 120), R.randrange(8, 26), 1) for y in range(102, 128, 2)]
    for x in list(range(20, 420, 58)) + list(range(1180, W, 58)): cv.poly([(x - 5, 66), (x + 5, 66), (x + 5, 108), (x - 5, 108)], CO, sh=2); cv.px(x - 8, 104, CO[0], 17, 5)
    for x in (470, 800, 1130):                                                                   # mastros estaiados
        for k in range(1, 13):
            for s in (-1, 1): cv.line([(x, 12 + k * 2), (x + s * (12 + k * 12.2), 64)], (196, 150, 150) if k % 3 else (232, 190, 170))
        cv.poly([(x - 9, 112), (x - 5, 10), (x - 1, 4), (x + 3, 4), (x + 6, 10), (x + 10, 112), (x + 3, 112), (x + 1, 70), (x - 1, 70), (x - 3, 112)], CO, hl=2, sh=2); cv.px(x - 2, 1, (255, 70, 70), 4, 3); cv.px(x - 13, 108, CO[0], 28, 6); cv.px(x - 7, 58, CO[2], 15, 3)
    cv.poly([(-4, 62), (W + 4, 62), (W + 4, 70), (-4, 70)], CO, hl=1, sh=2); cv.px(0, 59, CO[1], W, 1)
    for x in range(0, W, 8): cv.px(x, 59, CO[1], 1, 3)
    for x in range(18, W, 44): cv.px(x, 48, CO[0], 1, 12); cv.px(x, 48, OURO, 4, 2)
    for x in (640, 960, 1290): cv.poly([(x, 61), (x + 7, 72), (x + 16, 64), (x + 24, 71), (x + 30, 61)], (PRE,) * 3, ol=CO[2]); fogo(cv, R, x + 15, 64, 8); fumaca(cv, R, x + 16, 52, 6, ((60, 36, 66), (84, 48, 78), (118, 66, 90)))
    iate(cv, 600, 128, .8); barco(cv, 250, 124, .75); barco(cv, 1010, 126, .85, ((92, 40, 50), (150, 62, 60), (206, 110, 90))); iate(cv, 1300, 125, .6)
    for x, y in ((130, 122), (430, 126), (900, 122), (1210, 128), (1470, 122)): cv.poly([(x - 20, y), (x - 12, y - 10), (x + 6, y - 14), (x + 20, y - 4), (x + 16, y)], FERRO, sh=2); fogo(cv, R, x, y - 8, 6); fumaca(cv, R, x, y - 18, 5, ((60, 36, 66), (84, 48, 78), (118, 66, 90)))
    return cv
def f3():
    R = random.Random(33); cv = Cv(W, H); ceu(cv, [(16, 18, 48), (24, 28, 68), (38, 38, 92), (66, 50, 112), (114, 66, 122)], 112)
    for _ in range(160): cv.px(R.randrange(W), R.randrange(60), R.choice(((150, 160, 210), (90, 100, 160))))
    nuvens(cv, R, 18, 20, 80, (32, 30, 74), (58, 48, 102)); cv.ell((1180, 30), 11, 11, ((196, 200, 220), (236, 238, 246), (255, 255, 255)), ol=None); cv.px(1176, 26, (206, 210, 228), 4, 3); cv.px(1182, 33, (206, 210, 228), 5, 3)
    m = np.zeros((H, W), bool)
    for x in range(640, W, 12): m |= cv.m_ell((x, 100), 12, R.randrange(3, 8))
    cv.paint(m, (22, 24, 52)); agua(cv, R, 100, [(28, 44, 92), (32, 62, 116), (40, 84, 138)], [(80, 130, 180), (54, 96, 150), (22, 36, 80)], 460); [cv.px(1180 + R.randrange(-16, 10), y, (200, 214, 236), R.randrange(4, 18), 1) for y in range(102, 134, 2)]
    x = 560
    for i in range(16): w = R.randrange(18, 30); torre(cv, R, x, w, 62 - i * 2.7 + R.randrange(-6, 8), ((34, 34, 72), (52, 50, 94), (82, 78, 126)), 104, .5, (255, 80, 160) if i in (1, 5) else None); x += w + R.randrange(-2, 5)
    AR = ((128, 98, 82), (184, 146, 104), (226, 192, 136)); pr = cv.m_poly([(430, 146), (520, 106), (880, 101), (1010, 103), (960, 110), (900, 120), (870, 146)]); cv.paint(pr, AR[1]); cv.paint(pr & ~shift(pr, -4, -1), (150, 178, 190)); cv.paint(pr & ~shift(pr, -7, -2) & shift(pr, -4, -1), AR[0]); [cv.px(R.randrange(500, 860), R.randrange(112, 134), R.choice((AR[0], AR[2])), 3, 1) for _ in range(120)]
    TO = [((48, 46, 80), (76, 72, 112), (116, 110, 150)), ((60, 50, 76), (94, 78, 106), (140, 118, 142)), ((40, 54, 84), (62, 84, 118), (104, 130, 160))]
    for i, (x, w, h, n) in enumerate(((-8, 78, 130, None), (76, 64, 104, (255, 60, 120)), (146, 82, 134, None), (234, 60, 96, (255, 80, 200)), (300, 76, 122, None), (384, 54, 90, (90, 230, 240)), (444, 62, 108, None), (512, 48, 78, (255, 60, 120)))): torre(cv, R, x, w, h, TO[i % 3], 130, .42, n); [cv.px(x + 2, y, TO[i % 3][2], w - 4, 1) for y in range(130 - h + 10, 120, 12)]
    cv.poly([(-4, 128), (640, 128), (560, 148), (-4, 148)], ((66, 60, 84), (96, 88, 112), (150, 140, 158)), hl=1, sh=0)
    for x in (120, 330, 560): cv.poly([(x, 131), (x, 112), (x + 38, 112), (x + 38, 131)], ((110, 76, 60), (168, 120, 84), (214, 170, 120)), sh=2); cv.px(x + 4, 115, (250, 206, 130), 30, 8); cv.px(x + 12, 117, PRE, 3, 6); cv.poly([(x - 7, 113), (x + 12, 102), (x + 26, 102), (x + 45, 113)], ((40, 92, 110), (64, 138, 150), (130, 196, 194)), hl=2, sh=2); cv.px(x + 9, 98, (255, 90, 170), 20, 3)
    for x, h in ((52, 74), (222, 66), (292, 80), (430, 70), (512, 60), (640, 46), (716, 40)): palmeira(cv, x, 133, h, 7 if x % 4 else -7, k=1 if h > 50 else .7)
    iate(cv, 900, 124, .85); iate(cv, 1370, 118, .6); barco(cv, 1090, 130, .7)
    for x, y in ((1040, 114), (1260, 126), (1500, 122)): cv.poly([(x - 24, y), (x - 20, y - 8), (x + 18, y - 9), (x + 24, y)], ((30, 38, 40), (54, 66, 60), (96, 110, 90)), sh=2); cv.poly([(x - 9, y - 8), (x - 6, y - 15), (x + 7, y - 15), (x + 10, y - 8)], ((30, 38, 40), (54, 66, 60), (96, 110, 90))); cv.limb((x - 8, y - 12), (x - 28, y - 14), 1.3, 1.1, FERRO)
    fogo(cv, R, 1504, 108, 7); fumaca(cv, R, 1506, 98, 7, ((26, 24, 54), (38, 34, 70), (54, 48, 90)))
    return cv
def tronco(cv, R, x, y, r, pal, topo=-6, raiz=True):
    """arvore do igapo com raizes tabulares"""
    if raiz:
        for s in (-1, 1):
            for k in (2.6, 1.8): cv.poly([(x + s * r * .4, y - r * 3.2), (x + s * r * k, y + 1), (x + s * r * (k - .9), y + 1), (x, y - r)], pal, hl=2, sh=2)
    cv.poly([(x - r, y), (x - r * .72, y - 40), (x - r * .66, topo), (x + r * .7, topo), (x + r * .72, y - 44), (x + r, y)], pal, hl=2, sh=max(2, int(r * .3)))
    for k in range(int(r * 1.4)): a, b = x + R.uniform(-.55, .5) * r, R.randrange(4, int(y) - 14); cv.line([(a, b), (a + R.randrange(-1, 2), b + R.randrange(6, 16))], pal[0])
def cipo(cv, R, x, y, L, cor):
    for k in range(L): cv.px(x + math.sin(k * .13 + x) * 2, y + k, cor); k % 7 == 3 and cv.px(x + math.sin(k * .13 + x) * 2 + 1, y + k, (74, 124, 60), 3, 2)
def copa(cv, R, x0, x1, y, r, pal, n):
    for _ in range(n): cv.ell((R.randrange(x0, x1), y + R.uniform(-1, 1) * r * .7), r * R.uniform(.8, 1.4), r * R.uniform(.5, .8), pal, hl=2, sh=3)
def f4():
    R = random.Random(44); cv = Cv(W, H); ceu(cv, [(18, 40, 46), (24, 58, 56), (40, 82, 68), (74, 112, 82), (120, 140, 92)], 118)
    ab = cv.m_ell((790, 86), 170, 86); c2 = Cv(W, H); ceu(c2, [(70, 40, 98), (142, 64, 118), (220, 104, 108), (255, 168, 104), (255, 222, 146)], 112); cv.a[ab] = c2.a[ab]; cv.paint(cv.m_ell((790, 94), 16, 16), (255, 240, 184))
    L1, L2, L3 = ((28, 66, 62), (38, 84, 72), (54, 104, 80)), ((22, 48, 48), (34, 66, 58), (54, 92, 68)), ((38, 28, 34), (68, 50, 46), (108, 82, 62))
    for x in range(-10, W, 26):
        if abs(x - 790) > 116: cv.limb((x + R.randrange(-8, 8), 120), (x + R.randrange(-8, 8), -4), R.uniform(2.5, 5), R.uniform(2, 4), L1, ol=None)
    copa(cv, R, -20, 660, 14, 22, L1, 34); copa(cv, R, 910, W + 20, 14, 22, L1, 34); copa(cv, R, 600, 720, 6, 16, L1, 8); copa(cv, R, 870, 990, 6, 16, L1, 8)
    for x in range(-10, W, 9): h = R.randrange(8, 26) if abs(x - 790) > 110 else R.randrange(3, 8); cv.ell((x, 112), 9, h, L1, ol=None, hl=2)
    agua(cv, R, 112, [(46, 84, 70), (30, 62, 58), (20, 44, 48)], [(96, 140, 96), (60, 104, 80), (18, 38, 42)], 420); [cv.px(790 + R.randrange(-60, 40), y, R.choice(((255, 190, 120), (230, 120, 110))), R.randrange(8, 34), 1) for y in range(113, 144) for _ in range(2)]
    for x in list(range(30, 640, 92)) + list(range(960, W, 92)): tronco(cv, R, x + R.randrange(-14, 14), 122, R.randrange(7, 11), L2)
    copa(cv, R, -20, 640, 8, 20, L2, 26); copa(cv, R, 940, W + 20, 8, 20, L2, 26)
    for x, r in ((110, 17), (330, 20), (560, 15), (1010, 16), (1240, 20), (1460, 17)): tronco(cv, R, x, 132, r, L3)
    for x in range(8, W, 19):
        if abs(x - 790) > 150: cipo(cv, R, x, R.randrange(8, 22), R.randrange(24, 78), (40, 62, 44))
    copa(cv, R, -20, 610, -2, 18, VDA, 30); copa(cv, R, 970, W + 20, -2, 18, VDA, 30)
    for x, k in ((230, 1), (470, .9), (1120, .9), (1350, 1)):                                                         # androides de patas parados na mata
        y = 124; E = ((22, 28, 36), (38, 46, 54), (66, 78, 82))
        for u in (-20, -9, 9, 20): cv.limb((x + u * .5 * k, y - 30 * k), (x + u * k * 1.2, y - 20 * k), 2, 1.8, E); cv.limb((x + u * k * 1.2, y - 20 * k), (x + u * k * 1.35, y), 1.8, 1.2, E)
        cv.poly([(x - 17 * k, y - 32 * k), (x - 12 * k, y - 46 * k), (x + 11 * k, y - 47 * k), (x + 18 * k, y - 34 * k), (x + 9 * k, y - 26 * k), (x - 10 * k, y - 26 * k)], E, hl=2, sh=2); cv.px(x + 3 * k, y - 38 * k, (190, 255, 90), 6, 3)
    for x in range(-6, W, 15):
        if abs(x - 790) > 170 and R.random() < .8:
            for a in (-60, -30, -5, 25, 55): t = math.radians(a - 90); L = R.randrange(9, 19); cv.limb((x, 138), (x + math.cos(t) * L, 138 + math.sin(t) * L), 2.4, .8, VDA)
    for x in (700, 840, 890): cv.ell((x, 130), 11, 3, ((30, 74, 50), (56, 122, 68), (120, 172, 90))); cv.px(x + 2, 126, (240, 130, 170), 4, 3)      # vitoria-regia
    return cv
def navio(cv, R, x, y, k=1.):
    P = lambda u, v: (x + u * k, y + v * k); C = [((104, 44, 44), (168, 70, 58), (220, 120, 92)), ((40, 62, 98), (62, 96, 142), (112, 150, 190)), ((130, 92, 36), (196, 146, 56), (240, 200, 110)), ((40, 86, 70), (64, 128, 96), (120, 180, 136))]
    cv.poly([P(0, -20), P(150, -20), P(164, -26), P(152, 0), P(8, 0)], ((70, 34, 44), (114, 52, 56), (160, 86, 76)), hl=2, sh=3)
    for i in range(6):
        for j in range(R.randrange(1, 4)): conteiner(cv, *P(34 + i * 18, -20 - j * 10), 17 * k, 9 * k, R.choice(C))
    cv.poly([P(6, -20), P(6, -50), P(28, -50), P(28, -20)], BRC, hl=2, sh=2); [cv.px(*P(9, -46 + j * 8), PRE, 16 * k, 3) for j in range(3)]; cv.px(*P(12, -60), (190, 60, 60), 8 * k, 10 * k)
def f5():
    R = random.Random(55); cv = Cv(W, H); ceu(cv, [(48, 40, 84), (74, 66, 116), (112, 100, 144), (160, 138, 164), (212, 178, 172)], 102); nuvens(cv, R, 20, 10, 54, (84, 74, 122), (140, 124, 160)); nuvens(cv, R, 14, 50, 86, (146, 128, 158), (226, 200, 190))
    cv.ell((720, 22), 30, 11, ((60, 26, 110), (96, 44, 160), (150, 86, 220)), ol=None, hl=2, sh=2); cv.ell((720, 22), 17, 5, ((190, 120, 255), (236, 190, 255), (255, 255, 255)), ol=None)      # fenda no ceu: o CODE.EXE chama o ultimo chefao
    m = np.zeros((H, W), bool)
    for x in range(-10, W, 12): m |= cv.m_ell((x, 98), 12, R.randrange(4, 10))
    cv.paint(m, (52, 60, 76)); cv.paint(m & ~shift(m, 0, 1), (88, 94, 100))
    agua(cv, R, 99, [(52, 54, 86), (40, 42, 74), (30, 32, 60)], [(92, 94, 128), (66, 68, 104), (24, 26, 52)], 300); b = 700 + 26 * np.sin(cv.yy * .23) + 14 * np.sin(cv.yy * .61) + (cv.yy - 99) * 2; am = (cv.yy >= 99) & (cv.xx > b); i = np.floor(np.clip((cv.yy - 99) / 48, 0, .99) * 2 + BAY[cv.yy % 4, cv.xx % 4]).astype(int).clip(0, 2)
    cv.a[am, :3] = np.array([(178, 134, 100), (150, 106, 80), (120, 82, 68)], np.uint8)[i][am]; cv.paint((cv.yy >= 99) & (np.abs(cv.xx - b) < 3), (226, 200, 176)); cv.paint((cv.yy >= 99) & (np.abs(cv.xx - b - 9) < 1.5) & (cv.yy % 5 < 3), (206, 170, 140))      # o encontro das aguas
    for _ in range(260): y = R.randrange(100, 146); x = R.randrange(780, W); cv.px(x, y, R.choice(((208, 166, 126), (126, 88, 70))), R.randrange(4, 18), 1)
    for x in (900, 1080): navio(cv, R, x, 112, .8)
    for x, k in ((1010, .8), (1180, .95), (1390, 1)): guindaste(cv, x, 122, k)
    C = [((104, 44, 44), (168, 70, 58), (220, 120, 92)), ((40, 62, 98), (62, 96, 142), (112, 150, 190)), ((130, 92, 36), (196, 146, 56), (240, 200, 110)), ((40, 86, 70), (64, 128, 96), (120, 180, 136))]
    cv.poly([(1130, 122), (W + 4, 122), (W + 4, 146), (1120, 146)], PEDRA, hl=2, sh=0); [cv.px(x, 126, PEDRA[0], 2, 20) for x in range(1140, W, 24)]
    for x in range(1240, W, 36):
        for j in range(R.randrange(1, 4)): conteiner(cv, x, 123 - j * 13, 34, 12, R.choice(C))
    iate(cv, 190, 130, 1.25); iate(cv, 30, 112, .5); iate(cv, 470, 114, .6); barco(cv, 600, 130, .9, ((40, 86, 70), (64, 128, 96), (120, 180, 136))); barco(cv, 800, 134, .9)
    for x, y in ((90, 108), (520, 98), (960, 128), (1300, 84)): fogo(cv, R, x, y, 8); fumaca(cv, R, x, y - 12, 9 if y > 90 else 7, ((58, 48, 74), (84, 72, 98), (120, 106, 126)))
    return cv
if __name__ == '__main__':
    for n in sys.argv[1:] or '12345': salva(globals()['f' + n](), f'f{n}_fundo', k=.84, m=.14)
