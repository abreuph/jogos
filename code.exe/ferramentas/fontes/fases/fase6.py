"""Fase 6, dentro do Overlord: panorama, piso e pecas (imagem do PH em gepetto/fase6/4.webp). python fase6.py"""
from fundos import *
CI = (110, 226, 240); VI = ((14, 34, 58), (24, 62, 90), (52, 116, 142)); VL = ((10, 26, 46), (18, 46, 70), (34, 82, 108)); MA = ((34, 90, 114), (62, 148, 170), (150, 232, 240)); VE = (110, 240, 130); VM = (44, 140, 84); RX = (190, 100, 236); LJ = (255, 150, 60); RS = (255, 90, 170); ESC = (8, 16, 32)
def circuito(cv, R, x, y, w, h, n, cs=(VM, (40, 130, 150), VM, (120, 60, 160))):
    for _ in range(n):
        a, b, c = x + R.randrange(max(1, w)), y + R.randrange(max(1, h)), R.choice(cs)
        for _ in range(R.randrange(2, 5)):
            d = R.randrange(4, 12)
            if R.random() < .5: d = min(d, x + w - a - 1); d > 0 and cv.px(a, b, c, d, 1); a += max(0, d)
            else: d = min(d // 2 + 1, y + h - b - 1); d > 0 and cv.px(a, b, c, 1, d); b += max(0, d)
        cv.px(a, b, VE if c == VM else CI, 2, 2)
def bloco(cv, R, x, y, w, h, pal=VI, bor=CI, topo=8, n=None):
    """bloco de vidro: tampo clarinho em perspectiva e frente com circuitos; y = base"""
    cv.poly([(x, y - h), (x + w, y - h), (x + w, y), (x, y)], pal, ol=bor, hl=1, sh=2); circuito(cv, R, x + 2, y - h + 3, w - 5, h - 5, n if n is not None else w * h // 260 + 1)
    cv.poly([(x, y - h), (x + topo, y - h - topo), (x + w + topo, y - h - topo), (x + w, y - h)], MA, ol=bor, hl=1, sh=1); cv.poly([(x + w, y - h), (x + w + topo, y - h - topo), (x + w + topo, y - topo), (x + w, y)], (pal[0],) * 3, ol=bor)
def servidor(cv, R, x, w, h, base=CHAO, pal=VL, bor=(56, 150, 172)):
    cv.poly([(x, base - h), (x + w, base - h), (x + w, base), (x, base)], pal, ol=bor, hl=1, sh=2)
    for y in range(int(base - h + 5), base - 3, 4):
        u = x + 3
        while u < x + w - 5: l = R.randrange(1, 6); R.random() < .7 and cv.px(u, y, R.choice((VM, (40, 120, 140), (30, 90, 112))), min(l, x + w - 3 - u), 1); u += l + 2
    for _ in range(2): a, b, q = x + R.choice((-7, w - 5)), base - h + R.randrange(4, max(5, int(h * .7))), R.randrange(9, 16); cv.poly([(a, b), (a + q, b), (a + q, b + q), (a, b + q)], VI, ol=bor)
def ico(cv, x, y, r):
    p = [(x + math.cos(math.radians(a)) * r, y + math.sin(math.radians(a)) * r) for a in range(-90, 270, 60)]; cv.poly(p, VI, ol=CI, hl=2, sh=3); t = [(x + math.cos(math.radians(a)) * r * .55, y + math.sin(math.radians(a)) * r * .55) for a in (-90, 30, 150)]; cv.line(t + t[:1], CI)
    for i, a in enumerate(t):
        for k in (i * 2 - 1, i * 2, i * 2 + 1): cv.line([a, p[k % 6]], (70, 170, 190))
def nucleo(cv, R, x, y, r):
    for k, c in ((2.3, (12, 34, 58)), (1.9, (14, 46, 70)), (1.5, (18, 62, 88))): m = cv.m_ell((x, y), r * k, r * k); cv.paint(m & (BAY[cv.yy % 4, cv.xx % 4] < .5), c)
    for a in range(0, 360, 24): q = math.radians(a); cv.line([(x + math.cos(q) * r, y + math.sin(q) * r), (x + math.cos(q) * r * R.uniform(1.6, 3.2), y + math.sin(q) * r * R.uniform(1.4, 2.4))], (34, 110, 130) if a % 48 else VM)
    cv.stamp(cv.m_ell((x, y), r, r), ((18, 70, 110), (36, 130, 176), (120, 226, 240)), ol=CI, hl=2, sh=3); pts = [(x + math.cos(i * 2.4) * r * math.sqrt(i / 26) * .97, y + math.sin(i * 2.4) * r * math.sqrt(i / 26) * .97) for i in range(1, 27)]
    for i, a in enumerate(pts):
        for b in sorted(pts, key=lambda o: math.dist(o, a))[1:4]: cv.line([a, b], (90, 196, 222))
    for a in pts: cv.px(a[0], a[1], (236, 255, 255), 2, 2)
    for k, c in ((.42, (90, 214, 236)), (.26, (180, 246, 250)), (.12, (255, 255, 255))): cv.paint(cv.m_ell((x, y), r * k, r * k), c)
    for s in (-1, 1): cv.paint(cv.m_ell((x, y), r * 1.7, r * .5) & ~cv.m_ell((x, y), r * 1.7 - 1.5, r * .5 - 1.5) & ~cv.m_ell((x, y), r, r) & (((cv.xx - x) * s) > 0), RX)
def f6():
    R = random.Random(66); cv = Cv(W, H); ceu(cv, [(6, 12, 28), (8, 20, 40), (10, 30, 54), (12, 42, 66), (16, 56, 80)], 140)
    for x in range(4, W, 11):                                       # chuva de codigo parada ao fundo; a que se mexe o jogo desenha
        y = R.randrange(-30, 90); l = R.randrange(20, 90)
        for k in range(0, l, 5): R.random() < .8 and cv.px(x, y + k, (30, 110, 74) if k < l - 10 else (90, 200, 120), 1 if R.random() < .5 else 3, 3)
    for x in range(-10, W, 46): servidor(cv, R, x + R.randrange(-8, 9), R.randrange(16, 30), R.randrange(24, 70), 146, ((8, 20, 38), (12, 34, 56), (18, 54, 78)), (24, 78, 100))
    nucleo(cv, R, 1366, 56, 42); nucleo(cv, R, 300, 40, 17)
    for x, w, h in ((60, 34, 96), (180, 26, 72), (420, 38, 112), (560, 30, 80), (690, 36, 100), (850, 26, 70), (1150, 34, 104), (1240, 34, 84), (1470, 36, 104), (1000, 38, 114)): servidor(cv, R, x, w, h, 146)
    for x, y, r in ((130, 30, 13), (510, 34, 16), (760, 26, 12), (1080, 28, 15), (1240, 30, 11)): ico(cv, x, y, r)
    for x0, y0, n, d in ((90, 128, 5, 1), (380, 92, 5, -1), (600, 122, 6, 1), (900, 126, 5, -1), (1180, 100, 5, 1), (1440, 124, 5, -1)):      # escadas de vidro que sobem entre as torres
        for k in range(n): i = k if d > 0 else n - 1 - k; bloco(cv, R, x0 + k * 15, y0 - i * 5 + 12, 15, 12, VL, (74, 184, 204), 5, 1)
        a = x0 + (n * 15 if d > 0 else -44); bloco(cv, R, a, y0 - (n - 1) * 5 + 12, 44, 14, VL, (74, 184, 204), 6)
    for x, y, l in ((235, 104, 120), (700, 112, 150), (1010, 118, 150)):                               # pontes de dados
        for j in range(7):
            for u in range(0, l, 6): R.random() < .75 and cv.px(x + u + R.randrange(3), y + j, R.choice((VM, VE, (60, 170, 100))), R.randrange(2, 6), 1)
    for _ in range(26):
        x, y, q = R.randrange(W), R.randrange(12, 120), R.randrange(4, 9)
        if min(abs(x - 1366) / 60, abs(x - 300) / 30) < 1: continue
        cv.poly([(x, y), (x + q, y), (x + q, y + q), (x, y + q)], VI, ol=(70, 180, 200))
    return cv
def p6():
    cv = Cv(P6, 80); R = random.Random(7); g = BAY[cv.yy % 4, cv.xx % 4]; cv.a[..., 3] = 255; cv.a[..., :3] = np.array([(16, 48, 72), (20, 58, 82)], np.uint8)[(g > .55).astype(int)]
    ys = [14, 24, 36, 51, 70]                                      # placas de vidro em perspectiva
    for i, y in enumerate(ys[:-1] + [70]):
        b = (ys + [80])[i + 1]; w = (30, 40, 50, 60, 75)[i]
        for k in range(P6 // w + 1):
            x = k * w + (i % 2) * w // 2; q = R.random()
            if q < .3: cv.px(x % P6, y + 1, (24, 72, 98) if q < .16 else (12, 40, 64), w - 1, b - y - 1)
            cv.px(x % P6, y, (52, 142, 164), 1, b - y)
        cv.px(0, y, (62, 160, 180), P6, 1)
    circuito(cv, R, 0, 16, P6, 62, 46, ((40, 128, 84), (36, 112, 132), (40, 128, 84), (98, 56, 140)))
    for x in (120, 420):                                            # trechos em que a placa vira ponte de dados
        cv.px(x, 14, (8, 34, 40), 74, 66); [cv.px(x + R.randrange(70), R.randrange(15, 79), R.choice(((44, 130, 78), (70, 190, 104), (30, 92, 66), (110, 240, 130))), R.randrange(3, 14), 1) for _ in range(190)]
        for u in (x, x + 73): cv.px(u, 14, VE, 2, 66)
    cv.px(0, 0, VI[1], P6, 12); circuito(cv, R, 0, 2, P6, 9, 34); cv.px(0, 0, CI, P6, 1); cv.px(0, 12, CI, P6, 1); cv.px(0, 13, ESC, P6, 1); return cv
P6 = 600
def tela6(w=150, h=150): return Cv(w, h, 12, h - 4)
def o_firewall(c, c2):
    cv = tela6(90, 100); R = random.Random(4); F = ((60, 44, 74), (104, 78, 118), (160, 130, 172)); cv.poly([(8, -4), (54, -4), (54, -66), (8, -66)], (mix(ESC, c, .22),) * 3, ol=c)
    for k in range(5): cv.line([(10 + k * 10 + R.randrange(-3, 4), -66), (8 + k * 11, -48 + R.randrange(-5, 6)), (12 + k * 9, -28 + R.randrange(-5, 6)), (9 + k * 11, -5)], c if k % 2 else c2)
    for k in range(5): cv.line([(9, -58 + k * 12), (24, -54 + k * 12 + R.randrange(-5, 6)), (40, -58 + k * 12 + R.randrange(-5, 6)), (53, -55 + k * 12)], c if k % 2 == 0 else c2)
    for x in (0, 54): cv.poly([(x, 0), (x, -72), (x + 8, -72), (x + 8, 0)], F, hl=2, sh=3); cv.poly([(x - 3, 0), (x - 1, -9), (x + 9, -9), (x + 11, 0)], F, hl=2, sh=2); [cv.px(x + 3, -62 + k * 16, c2, 2, 7) for k in range(4)]
    return cv
def o_servidor(seed, w, h): cv = tela6(110, 150); servidor(cv, random.Random(seed), 14, w, h, 0, VI, CI); return cv
def o_escada():
    cv = tela6(230, 110); R = random.Random(8)
    for k in range(6): bloco(cv, R, k * 14, 0, 15, 10 + k * 8, VI, CI, 7, 1)
    bloco(cv, R, 84, 0, 104, 58, VI, CI, 8, 12); [cv.px(110 + R.randrange(40), -30 + k, R.choice((VE, VM)), R.randrange(4, 12), 1) for k in range(0, 26, 2)]; return cv
def o_blocos():
    cv = tela6(150, 90); R = random.Random(9); bloco(cv, R, 0, 0, 46, 26, VI, CI, 8, 4); bloco(cv, R, 56, 0, 34, 40, VI, CI, 8, 4); bloco(cv, R, 12, -34, 22, 18, VI, CI, 6, 2); return cv
def o_cristal(): cv = tela6(70, 90); bloco(cv, random.Random(1), 0, 0, 36, 12, VI, CI, 7, 2); ico(cv, 22, -46, 17); return cv
if __name__ == '__main__':
    salva(f6(), 'f6_fundo', k=0); salva(p6(), 'f6_piso', k=0)
    for n, c in dict(fw1=o_firewall(LJ, (255, 226, 130)), fw2=o_firewall(RS, (255, 190, 230)), servidor=o_servidor(1, 44, 128), servidor2=o_servidor(5, 34, 96), escada=o_escada(), blocos=o_blocos(), cristal=o_cristal()).items(): salva(c, 'o_' + n, k=0)
