"""Manequim proprio com cinematica inversa: desenha a pose exata que o gerador deve vestir com o personagem.
Metodo do Pixel Character Craft (guia de pose por manequim), com proporcoes adultas e lanca.
Unidades: altura em pe = 100, pe em y=0, x positivo = frente (direita)."""
from math import cos, sin, radians, hypot, atan2, acos
from PIL import Image, ImageDraw
COXA, CANELA, TRONCO, BRACO, ANTE = 24.5, 23.5, 30, 16.5, 16
CORES = dict(longe=(70, 90, 170), perto=(230, 120, 60), tronco=(235, 215, 120), cabeca=(250, 235, 225), lanca=(120, 70, 40), ponta=(60, 200, 130))

def ik(a, b, l1, l2, lado):
    dx, dy = b[0] - a[0], b[1] - a[1]; d = max(1e-3, min(hypot(dx, dy), l1 + l2 - .05)); t = atan2(dy, dx)
    k = acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    j = (a[0] + l1 * cos(t + lado * k), a[1] + l1 * sin(t + lado * k)); q = (a[0] + d * cos(t), a[1] + d * sin(t)); return j, q

def desenha(p, lado=1024, esc=6.0, chao=900, cx=470):
    """p: quadril (x,y), tronco (graus a partir da vertical, + = frente), cabeca (graus), pe_p, pe_l, mao_p, mao_l, lanca (x0,y0,x1,y1)"""
    im = Image.new('RGB', (lado, lado), (255, 0, 255)); d = ImageDraw.Draw(im)
    X = lambda q: (cx + q[0] * esc, chao - q[1] * esc)
    def osso(a, b, w, c):
        A, B = X(a), X(b); r = w * esc / 2
        for (ww, cc) in ((w * esc + 8, (20, 20, 20)), (w * esc, c)):
            d.line([A, B], fill=cc, width=int(ww)); s = ww / 2
            for q in (A, B): d.ellipse([q[0] - s, q[1] - s, q[0] + s, q[1] + s], fill=cc)
    q = p['quadril']; t = radians(p.get('tronco', 5)); om = (q[0] + TRONCO * sin(t), q[1] + TRONCO * cos(t))
    def perna(pe, c, ang=0):
        torn = (pe[0], pe[1] + 4); j, a = ik(q, torn, COXA, CANELA, 1); osso(q, j, 9, c); osso(j, a, 7, c)
        g = radians(pe[2] if len(pe) > 2 else 0); osso(a, (a[0] + 7 * cos(g), a[1] - 1.5 + 7 * sin(g)), 5, c)
    def braco(m, c):
        j, a = ik(om, m, BRACO, ANTE, p.get('cotovelo', -1)); osso(om, j, 6.5, c); osso(j, a, 5.5, c); A = X(a); r = 3.6 * esc; d.ellipse([A[0] - r, A[1] - r, A[0] + r, A[1] + r], fill=(250, 235, 225), outline=(20, 20, 20), width=4)
    def lanca():
        if 'lanca' not in p: return
        x0, y0, x1, y1 = p['lanca']; osso((x0, y0), (x1, y1), 2, CORES['lanca']); n = hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / n, (y1 - y0) / n
        pts = [(x1 + ux * 17, y1 + uy * 17), (x1 + ux * 5 - uy * 4, y1 + uy * 5 + ux * 4), (x1, y1), (x1 + ux * 5 + uy * 4, y1 + uy * 5 - ux * 4)]; d.polygon([X(a) for a in pts], fill=CORES['ponta'], outline=(20, 20, 20))
    if p.get('mao_l'): braco(p['mao_l'], CORES['longe'])
    perna(p['pe_l'], CORES['longe'])
    if not p.get('lanca_frente', True): lanca()
    perna(p['pe_p'], CORES['perto']); osso(q, om, 13, CORES['tronco'])
    h = radians(p.get('cabeca', p.get('tronco', 5) * .5)); c = (om[0] + 12 * sin(h) + 1, om[1] + 12 * cos(h)); C = X(c); r = 7.2 * esc
    d.ellipse([C[0] - r * .9, C[1] - r, C[0] + r * .9, C[1] + r], fill=CORES['cabeca'], outline=(20, 20, 20), width=5); d.polygon([(C[0] + r * .8, C[1] - 6), (C[0] + r * 1.15, C[1] + 8), (C[0] + r * .8, C[1] + 12)], fill=(200, 60, 60))
    if p.get('lanca_frente', True): lanca()
    if p.get('mao_p'): braco(p['mao_p'], CORES['perto'])
    return im
