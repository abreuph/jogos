"""Quadro final: o sol nascendo sobre o rio e Manaus acesa. python amanhecer.py -> out/f7_fundo.png (384x216)"""
from fundos import *
VW, VH, HZ, SX, SY = 384, 216, 122, 192, 118
def quadro():
    R = random.Random(77); cv = Cv(VW, VH); ceu(cv, [(44, 66, 132), (88, 96, 162), (168, 124, 172), (236, 148, 142), (252, 184, 120), (255, 220, 140)], HZ + 2)
    d = np.hypot(cv.xx - SX, (cv.yy - SY) * 1.05); b = BAY[cv.yy % 4, cv.xx % 4]
    for i in range(0, 360, 15):                                     # raios de sol
        a = np.degrees(np.arctan2(SY - cv.yy, cv.xx - SX)) % 360; m = (np.abs((a - i + 180) % 360 - 180) < 2.6) & (d > 58) & (cv.yy < HZ) & (b > np.clip(d / 230, .5, .97)); cv.paint(m, (255, 226, 160))
    nuvens(cv, R, 9, 10, 44, (150, 112, 168), (250, 190, 170)); nuvens(cv, R, 6, 62, 92, (236, 140, 130), (255, 224, 170))
    for r, c, k in ((62, (255, 206, 126), .5), (52, (255, 218, 138), .75)): cv.paint((d < r) & (cv.yy < HZ) & (b < k), c)
    cv.paint((d < 43) & (cv.yy < HZ), (255, 232, 150)); cv.paint((d < 38) & (cv.yy < HZ), (255, 246, 196)); cv.paint((d < 30) & (cv.yy < HZ), (255, 254, 236))
    # a cidade: teatro a esquerda, predios acesos, ponte a direita
    LO = ((74, 58, 104), (98, 76, 122), (150, 112, 140))
    for x, w, h in ((-4, 22, 38), (16, 16, 54), (30, 20, 30), (104, 14, 34), (116, 18, 22), (132, 12, 16)):
        cv.poly([(x, HZ - h), (x + w, HZ - h), (x + w, HZ), (x, HZ)], LO, ol=None); [cv.px(x + 3 + u * 4, HZ - h + 4 + v * 5, (255, 220, 120), 2, 2) for u in range((w - 4) // 4) for v in range((h - 6) // 5) if R.random() < .72]
    c = 74; DO = ((60, 82, 104), (92, 132, 116), (206, 186, 110)); cv.stamp(cv.m_ell((c, HZ - 27), 15, 16) & (cv.yy <= HZ - 26), DO, ol=None, hl=2, sh=2); cv.limb((c, HZ - 42), (c, HZ - 48), 1, .6, DO)
    RO = ((140, 74, 104), (196, 108, 118), (244, 172, 150)); cv.poly([(c - 26, HZ - 22), (c + 26, HZ - 22), (c + 26, HZ), (c - 26, HZ)], RO, ol=None, hl=1, sh=2); cv.poly([(c - 17, HZ - 28), (c + 17, HZ - 28), (c + 17, HZ - 20), (c - 17, HZ - 20)], RO, ol=None, hl=1, sh=1); cv.px(c - 27, HZ - 23, (255, 224, 190), 54, 1); [cv.px(c - 23 + k * 6, HZ - 17 + v, (255, 226, 130), 3, 5) for k in range(8) for v in (0, 9)]
    PO = ((86, 70, 118), (122, 98, 142), (214, 160, 160)); cv.px(236, HZ - 10, PO[1], 150, 3); cv.px(236, HZ - 10, PO[2], 150, 1)
    for x in range(244, 384, 14): cv.px(x, HZ - 8, PO[0], 2, 9)
    for x in (292, 350): cv.poly([(x - 5, HZ), (x - 1, HZ - 52), (x + 1, HZ - 52), (x + 5, HZ)], PO, ol=None, hl=1, sh=1); [cv.line([(x, HZ - 50 + k * 4), (x + s * (28 - k * 3), HZ - 10)], (232, 176, 160)) for k in range(6) for s in (-1, 1)]
    for x in range(-6, VW, 9): cv.ell((x, HZ), 7, R.randrange(2, 5), ((50, 52, 84), (66, 66, 98), (120, 92, 108)), ol=None) if abs(x - SX) > 46 else None      # mata na margem
    agua(cv, R, HZ, [(226, 142, 120), (166, 104, 128), (104, 78, 128), (62, 56, 108)], [(255, 214, 150), (244, 170, 130), (120, 90, 140), (84, 70, 126)], 330)
    for y in range(HZ, 182): w = 40 - (y - HZ) * .28 + 9 * math.sin(y * 1.7); cv.px(SX - w + R.randrange(-4, 5), y, (255, 240, 180) if y % 3 else (255, 206, 130), w * 2 if y % 3 else w * 2.3, 1)      # caminho do sol no rio
    barco(cv, 292, 143, .62, ((60, 50, 90), (96, 76, 116), (190, 140, 140)))
    # mirante de madeira onde os quatro param
    MD = ((62, 40, 58), (98, 64, 70), (158, 104, 86)); cv.px(0, 178, MD[1], VW, 38)
    for k, y in enumerate((178, 184, 191, 199, 208)): cv.px(0, y, MD[2], VW, 1); cv.px(0, y + 1, MD[0], VW, 1); [cv.px(x + k * 23 % 61, y + 1, MD[0], 1, 9) for x in range(0, VW, 61)]
    return cv
if __name__ == '__main__': Image.fromarray(quadro().a).convert('RGB').save(AQUI / 'out/f7_fundo.png', optimize=True)
