"""Quadros da introducao (384x216): Manaus a noite, Manaus atacada e a sala dos quatro desenvolvedores. python abertura.py"""
from fundos import *
VW, VH = 384, 216
def cidade(atq):
    R = random.Random(64); cv = Cv(VW, VH)
    ceu(cv, [(24, 14, 40), (58, 20, 52), (112, 30, 56), (176, 58, 52), (232, 112, 60)] if atq else [(10, 12, 34), (18, 24, 58), (30, 42, 86), (52, 64, 116), (86, 90, 140)], 172)
    if atq: nuvens(cv, R, 14, 4, 60, (38, 16, 44), (130, 40, 60)); nuvens(cv, R, 8, 60, 100, (92, 30, 50), (220, 96, 66))
    else:
        [cv.px(R.randrange(VW), R.randrange(100), R.choice(((150, 160, 210), (220, 226, 255))), 1, 1) for _ in range(110)]; cv.paint(cv.m_ell((320, 34), 15, 15), (240, 236, 214)); cv.paint(cv.m_ell((326, 30), 13, 13), (18, 24, 58)); nuvens(cv, R, 5, 70, 100, (34, 44, 88), (62, 74, 124))
    P = ((40, 20, 40), (62, 30, 50), (120, 52, 60)) if atq else ((26, 30, 62), (40, 46, 84), (74, 82, 126))
    alto = (92, 120, 76, 104, 132, 88); resto = (40, 34, 76, 30, 44, 88)      # atq 2: predios que ja cairam
    for x, w, h in ((-8, 34, 92), (28, 28, 120), (58, 24, 76), (300, 26, 104), (328, 34, 132), (362, 30, 88)): torre(cv, R, x, w, resto[alto.index(h)] if atq == 2 else h, P, 184, 0 if atq else .8, None if atq else R.choice((None, (255, 80, 130), (90, 230, 240))))
    teatro(cv, R, 62, 188); cv.px(0, 188, (40, 32, 48) if atq else (44, 48, 76), VW, 28); cv.px(0, 188, (90, 60, 66) if atq else (96, 100, 134), VW, 1); [cv.px(R.randrange(VW), R.randrange(192, 215), (58, 44, 60) if atq else (62, 66, 98), R.randrange(6, 24), 1) for _ in range(60)]
    for x, r in ((14, 15), (44, 12), (348, 15), (376, 13)): arvore(cv, R, x, 190, r)
    if atq:
        a = cv.a.astype(float); t = np.array((120, 34, 48)); m = (cv.yy > 40)[..., None]; a[..., :3] = np.where(m & (a[..., :3].sum(-1, keepdims=True) > 0), a[..., :3] * .55 + t * .22, a[..., :3]); cv.a = a.astype(np.uint8); cv.a[..., 3] = 255
        for x, y, r in (((40, 156, 9), (110, 112, 8), (246, 108, 9), (342, 146, 10)) if atq == 2 else ((40, 70, 7), (110, 112, 8), (246, 108, 9), (342, 62, 8))) + ((20, 184, 9), (180, 186, 8), (300, 186, 11), (368, 186, 8)): fogo(cv, R, x, y, r)
        for x, y in ((40, 144), (246, 94), (342, 134), (300, 168)) if atq == 2 else ((40, 58), (246, 94), (342, 48), (300, 168)): fumaca(cv, R, x, y, 8, ((34, 18, 38), (54, 28, 46), (92, 44, 54)))
        entulho(cv, R, 120, 90, 14, CON if 'CON' in globals() else PEDRA, 196); entulho(cv, R, 280, 70, 12, PEDRA, 200)
    else:
        for x in (30, 200, 356): lampiao(cv, x, 200, 46, 0)
    return cv
def sala():
    """a janela fica transparente: o jogo desenha a cidade atras dela"""
    R = random.Random(8); cv = Cv(VW, VH); P = ((26, 26, 50), (36, 38, 68), (52, 56, 92)); cv.px(0, 0, P[1], VW, 158)
    for y in range(8, 158, 10): cv.px(0, y, (32, 33, 61), VW, 1); [cv.px((x + (y // 10 % 2) * 12) % VW, y, (32, 33, 61), 1, 10) for x in range(0, VW, 24)]
    MD = ((44, 28, 44), (66, 42, 56), (98, 62, 66)); cv.px(0, 154, MD[2], VW, 1); cv.px(0, 155, MD[0], VW, 5); cv.px(0, 160, MD[1], VW, 56)
    for k, y in enumerate((160, 167, 176, 188, 202)): cv.px(0, y, MD[0], VW, 1); [cv.px(x + k * 29 % 70, y, MD[0], 1, 13) for x in range(-70, VW, 70)]
    FE = ((40, 42, 60), (66, 70, 94), (112, 118, 146)); cv.poly([(118, 22), (266, 22), (266, 104), (118, 104)], FE, hl=2, sh=2); cv.poly([(112, 104), (272, 104), (272, 109), (112, 109)], FE, hl=1, sh=2); jan = [(123, 27, 66, 72), (195, 27, 66, 72)]
    for x, y, w, h in jan: cv.px(x - 1, y - 1, OUT, w + 2, h + 2)
    # quadro branco com o plano da sprint
    cv.poly([(22, 34), (100, 34), (100, 84), (22, 84)], ((150, 156, 176), (206, 212, 224), (240, 244, 250)), hl=1, sh=1); text(cv, 28, 39, 'SPRINT 42', (200, 60, 70))
    for i, (w, c) in enumerate(((44, (60, 90, 160)), (34, (60, 90, 160)), (50, (60, 130, 90)))): cv.px(28, 53 + i * 9, c, 4, 4); cv.px(36, 54 + i * 9, (110, 116, 140), w, 2)
    # estante com servidor
    cv.poly([(290, 26), (326, 26), (326, 118), (290, 118)], ((16, 16, 30), (26, 28, 46), (56, 60, 88)), hl=1, sh=2)
    for k in range(8): cv.px(294, 31 + k * 11, (40, 44, 68), 28, 8); cv.px(296, 34 + k * 11, (110, 240, 130) if k % 3 else (255, 180, 80), 2, 2); cv.px(300, 34 + k * 11, (70, 200, 230), 2, 2); [cv.px(306 + j * 3, 33 + k * 11, (20, 22, 38), 1, 4) for j in range(5)]
    # poster
    cv.poly([(336, 34), (378, 34), (378, 82), (336, 82)], ((20, 40, 30), (24, 52, 40), (60, 130, 80)), hl=1, sh=1); text(cv, 342, 42, 'HELLO', (140, 255, 168)); text(cv, 342, 54, 'WORLD', (140, 255, 168)); cv.px(342, 68, (140, 255, 168), 8, 2)
    for x in (70, 192, 312): cv.px(x, 0, OUT, 1, 9); cv.poly([(x - 9, 14), (x - 4, 8), (x + 4, 8), (x + 9, 14)], FE, hl=1, sh=1); cv.px(x - 6, 15, (255, 236, 170), 13, 1)
    VS = ((110, 58, 40), (160, 90, 56), (206, 136, 90)); [cv.limb((14, 142), (14 + a, 142 - b), 2.4, .8, VDA, hl=1, sh=1) for a, b in ((-10, 20), (-4, 28), (3, 30), (9, 22), (13, 12))]; cv.poly([(6, 142), (22, 142), (19, 158), (9, 158)], VS, hl=1, sh=2)
    for x, y, w, h in jan: cv.a[y:y + h, x:x + w] = 0
    return cv
def destruida():
    """a sala depois do ataque: buraco na parede (transparente), servidor tombado, luminaria pendurada, mesas viradas e entulho"""
    R = random.Random(21); cv = sala(); P = ((26, 26, 50), (36, 38, 68), (52, 56, 92)); FE = ((40, 42, 60), (66, 70, 94), (112, 118, 146)); TJ = ((58, 32, 44), (112, 58, 60), (158, 88, 78)); MES = ((30, 18, 22), (62, 36, 34), (96, 58, 48)); PT = ((14, 12, 20), (30, 28, 40), (60, 58, 76))
    cv.px(280, 20, P[1], 60, 104); cv.px(106, 14, P[1], 172, 100); cv.px(18, 30, P[1], 90, 60)
    for y in range(8, 158, 10): cv.px(18, y, (32, 33, 61), 322, 1); [cv.px((x + (y // 10 % 2) * 12) % VW, y, (32, 33, 61), 1, 10) for x in range(24, 336, 24)]
    # o buraco: borda de tijolo aparente em volta do rombo
    n = 30; bor = []; furo = []
    for i in range(n):
        a = i / n * math.tau; k = R.uniform(.86, 1.12); u, v = 190 + math.cos(a) * 92 * k, 74 + math.sin(a) * 62 * k; furo.append((u, v)); bor.append((190 + math.cos(a) * (92 * k + R.uniform(5, 12)), 74 + math.sin(a) * (62 * k + R.uniform(4, 9))))
    cv.poly(bor, TJ, hl=2, sh=2)
    for y in range(4, 150, 5): [cv.px(x + (y // 5 % 2) * 5, y, TJ[0], 1, 5) for x in range(80, 300, 10) if cv.a[y, min(VW - 1, x + (y // 5 % 2) * 5), 0] in (112, 158)]
    m = cv.m_poly(furo); m[156:] = False; cv.a[m] = 0
    # rachaduras que saem do rombo
    for x, y, d in ((92, 40, -1), (84, 96, -1), (292, 52, 1), (288, 112, 1), (240, 8, 1)):
        for _ in range(9): u, v = x + d * R.randrange(3, 8), y + R.randrange(-5, 6); cv.line([(x, y), (u, v)], OUT); x, y = u, v
    # quadro da sprint torto
    cv.poly([(16, 52), (76, 66), (68, 112), (8, 98)], ((150, 156, 176), (190, 196, 210), (226, 230, 240)), hl=1, sh=1); cv.line([(26, 68), (58, 76)], (200, 60, 70)); cv.line([(25, 69), (57, 77)], (200, 60, 70)); cv.line([(20, 80), (50, 87)], (110, 116, 140)); cv.line([(40, 58), (30, 82), (42, 104)], OUT)
    # luminarias: uma pendurada, uma caida
    cv.px(192, 0, OUT, 1, 1); cv.px(186, 6, (0, 0, 0), 1, 1); cv.a[0:20, 180:204][cv.a[0:20, 180:204, 3] > 0] = cv.a[0:20, 180:204][cv.a[0:20, 180:204, 3] > 0]
    # servidor tombado, com fios
    cv.poly([(296, 150), (372, 128), (380, 156), (304, 176)], ((16, 16, 30), (26, 28, 46), (56, 60, 88)), hl=1, sh=2)
    for k in range(6): x, y = 306 + k * 11, 153 - k * 3.2; cv.poly([(x, y), (x + 8, y - 2), (x + 12, y + 14), (x + 4, y + 16)], ((20, 22, 38), (40, 44, 68), (60, 66, 96)), ol=None); cv.px(x + 4, y + 4, (255, 80, 70) if k % 2 else (70, 60, 80), 2, 2)
    for c, x in (((200, 60, 70), 374), ((70, 200, 230), 377), ((240, 200, 90), 371)): cv.line([(x, 130), (x - 6, 118), (x + 3, 108), (x - 2, 98)], c)
    # mesas viradas e monitor no chao
    def mesa(x, y, f=1):
        cv.poly([(x, y), (x + 6 * f, y - 34), (x + 13 * f, y - 34), (x + 8 * f, y)], MES, hl=1, sh=1); cv.limb((x + 9 * f, y - 28), (x + 36 * f, y - 24), 1.6, 1.4, MES); cv.limb((x + 8 * f, y - 6), (x + 34 * f, y - 2), 1.6, 1.4, MES)
    mesa(20, 182); mesa(262, 180, -1)
    cv.poly([(74, 178), (94, 172), (98, 186), (80, 190)], PT, hl=1, sh=1); cv.poly([(78, 179), (92, 175), (95, 184), (82, 187)], ((20, 40, 60), (30, 60, 90), (60, 110, 150)), ol=None); cv.line([(84, 176), (87, 181), (84, 186), (93, 180)], (190, 220, 240))
    cv.limb((280, 188), (300, 182), 3, 2.4, PT); cv.ell((276, 189), 4, 4, PT); cv.ell((302, 188), 4, 4, PT); cv.limb((292, 184), (298, 170), 2.4, 2, PT)      # cadeira caida
    VS = ((110, 58, 40), (160, 90, 56), (206, 136, 90)); cv.px(0, 110, P[1], 34, 44); [cv.px(0, y, (32, 33, 61), 34, 1) for y in (118, 128, 138, 148)]; cv.px(64, 15, (40, 42, 60), 13, 1); cv.px(306, 15, (40, 42, 60), 13, 1); cv.px(0, 154, (98, 62, 66), 26, 1); cv.px(0, 155, (44, 28, 44), 26, 5)
    # o entulho do rombo
    entulho(cv, R, 104, 172, 26, TJ, 166); entulho(cv, R, 128, 120, 14, FE, 170); entulho(cv, R, 0, 60, 9, FE, 200); entulho(cv, R, 330, 54, 12, TJ, 204); entulho(cv, R, 170, 60, 6, TJ, 212)
    for _ in range(70): cv.px(R.randrange(VW), R.randrange(164, 214), R.choice(((112, 58, 60), (30, 18, 30), (190, 220, 240), (98, 62, 66))), R.randrange(1, 4), 1)
    for x, y in ((66, 194), (212, 206), (330, 192)):
        for d in (-1, 1): cv.line([(x, y), (x + d * 12, y + 3), (x + d * 19, y - 2), (x + d * 30, y + 2)], OUT)
    fogo(cv, R, 340, 136, 7); fogo(cv, R, 36, 152, 6)
    cv.a[m & (cv.yy + (cv.oy if hasattr(cv, 'oy') else 0) < 132)] = 0
    return cv
if __name__ == '__main__':
    for n, c in (('f8_noite', cidade(0)), ('f8_ataque', cidade(1)), ('f8_ruina', cidade(2)), ('f8_sala', sala()), ('f8_destruida', destruida())): Image.fromarray(c.a).save(AQUI / f'out/{n}.png', optimize=True)
