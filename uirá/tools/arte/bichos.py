"""Animacao das criaturas das fases 2 a 5 (Fairy). Cada perna vira uma camada presa no quadril e da um passo de verdade;
quem nada ou flutua ondula; a celula e o pivo saem sozinhos do tamanho dos quadros."""
import sys
from math import sin, cos, pi
from pixel import *
MARG = 170
def Q(p, d, **k): return (p, d, k)
def respira(p, n=8, d=7, a=12, **k): return [Q(p, d, resp=a * (.5 - .5 * cos(2 * pi * i / n)), **k) for i in range(n)]
def flutua(p, n=10, d=5, sobe=16, onda=10, **k): return [Q(p, d, sobe=sobe * sin(2 * pi * i / n), onda=(onda, 2 * pi * i / n), **k) for i in range(n)]
def nada(p, n=8, d=4, a=16, **k): return [Q(p[i * len(p) // n], d, ondax=(a, 2 * pi * i / n), **k) for i in range(n)]
L, F = True, False
def bate(p, a, seg=0, incl=-34, forca=34):      # antecipacao que segura, golpe que estica e acomoda
    return (F, [Q(p, 6, shear=incl * .4), Q(p, 50, shear=incl, sy=1.02)]), (F, [Q(a, 3, shear=forca, sx=1.05), Q(a, 6, shear=forca * .3), Q(a, 50 + seg)])
def comuns(dor='dor', tonto='tonto', morto='morto'):      # sufixo '~' na pose: de ponta-cabeca; '_': so os destrocos, da linha 'resto' para baixo
    d = dict(dor=(F, [Q(dor, 5, shear=-34), Q(dor, 14)]), morre=(F, [Q(dor, 7, shear=-30), Q(dor, 6, sy=.9, shear=-10), Q(morto, 5, sy=1.1), Q(morto, 5, sy=.95), Q(morto, 40)]))
    if tonto: d['tonto'] = (L, respira(tonto, 8, 7, 16))
    return d
def hum(golpes, n=8, t=5, tonto='tonto', dor='dor', morto='morto', **mais):
    a = dict(parado=(L, respira('guarda')), anda=(L, [('#a%d' % i, t, {}) for i in range(n)]), **comuns(dor, tonto, morto))
    for g, (p, k) in golpes.items(): a[g + '_prep'], a[g] = bate(p, k)
    return a | mais
def quad(golpes, t=4, sh=22, tonto=None, morto='morto', **mais):
    a = dict(parado=(L, respira('parado', 8, 7, 10)), anda=(L, [('#a%d' % i, t, {}) for i in range(8)]), **comuns('dor', tonto, morto))
    for g, (p, k) in golpes.items(): a[g + '_prep'], a[g] = bate(p, k)
    return a | mais
def voa(p, golpes, morto='morto', **mais):
    a = dict(parado=(L, flutua(p)), anda=(L, flutua(p, shear=26)), **comuns('dor', None, morto))
    for g, (x, k) in golpes.items(): a[g + '_prep'] = (L, flutua(x, 6, 4, 8, 8, shear=-20)); a[g] = (F, [Q(k, 3, shear=30, sx=1.05), Q(k, 6, onda=(8, 1)), Q(k, 6, onda=(8, 3)), Q(k, 40)])
    return a | mais
def npc(): return dict(parado=(L, respira('parada', 10, 9, 10)), fala=(L, respira('fala', 8, 7, 14)))
pulo = lambda p: (L, [Q(p, 4), Q(p, 4, sy=1.03)])
# passo: (altura do quadril em fracao do corpo a partir do topo, meia passada em px do desenho, altura do pe)
B = dict(
 jaguar=dict(esc=.185, patas=(.5, 44, 34, .55), anims=quad(dict(ataca=('prepara', 'ataca'), garra=('prepara', 'garra')), espreita=(L, respira('morto', 8, 8, 8)), corre=(L, [Q('anda1', 3, rot=5, sy=.97), Q('ataca', 4, rot=-2, sobe=26), Q('ataca', 3, rot=5, sobe=12), Q('anda2', 3, rot=-4, sx=.94)]))),
 aranha=dict(esc=.18, patas=(.42, 34, 40, .4), anims=quad(dict(ataca=('prepara', 'ataca'), cospe=('cospe', 'cospe')), t=3, sh=12, pende=(L, [Q('pende', 6, shear=14 * sin(2 * pi * i / 8), sobe=6 * cos(2 * pi * i / 8)) for i in range(8)])), corta=('pende',), vira=('morto',)),
 macaco=dict(esc=.13, patas=(.55, 46, 34, .7), sem={'parado': 2}, anims=quad(dict(ataca=('prepara', 'ataca')), sh=26, pula=pulo('pula'))),
 besouro=dict(esc=.175, patas=(.66, 30, 26, .42), anims=quad(dict(ataca=('prepara', 'ataca')), t=3, sh=10, tonto='tonto', casco=(L, respira('prepara', 6, 7, 5)), investe=(L, [Q('ataca', 3, shear=22, sobe=6), Q('ataca', 3, shear=28, rot=-2), Q('anda2', 3, shear=24, sobe=5)])), vira=('morto',)),
 gigante=dict(esc=.26, passo=(.62, 62, 34), anims=hum(dict(ataca=('prepara', 'ataca'), pisa=('pisa', 'guarda')), t=7)),
 yarai=dict(esc=.15, anims=npc()), maira=dict(esc=.15, anims=npc()), bento=dict(esc=.152, anims=npc()), raul=dict(esc=.155, anims=npc()),
 mapinguari=dict(esc=.47, passo=(.64, 78, 40), corrida=(.69, 120, 90), anims=dict(parado=(L, respira('guarda', 10, 6, 14)), anda=(L, [('#a%d' % i, 6, {}) for i in range(8)]), corre=(L, [('#c%d' % i, 3, dict(rot=2.5 * sin(pi * i / 2), sobe=10 + 9 * cos(pi * i / 2))) for i in range(8)]),
  esmaga_prep=(F, [Q('guarda', 6, sy=.95), Q('prepara', 8, sy=1.02), Q('prepara', 60, sy=1.05, shear=-30)]), esmaga=(F, [Q('ataca', 3, sy=1.06, shear=30), Q('ataca', 7, sy=.93), Q('ataca', 60)]),
  garra_prep=(F, [Q('garra0', 6), Q('garra0', 60, shear=-34)]), garra1=(F, [Q('garra1', 3, shear=40, sx=1.05), Q('garra1', 50, shear=8)]), garra2=(F, [Q('garra2', 3, shear=34, sx=1.04), Q('garra2', 50)]),
  agarra_prep=(F, [Q('agarra0', 8, shear=-20), Q('agarra0', 60, shear=-34)]), agarra=(F, [Q('agarra0', 4, shear=44, sx=1.06), Q('agarra0', 40, shear=20)]), aperta=(L, [Q('agarra1', 5, sy=.98), Q('agarra1', 5, sx=.97, sy=1.01)]),
  ruge=(L, [Q('ruge', 3, shear=-10, sy=1.02), Q('ruge', 3, shear=4), Q('ruge', 3, shear=-4, sx=1.02)]), dor=(F, [Q('dor', 6, shear=-40), Q('dor', 40)]), cansado=(L, respira('tonto', 8, 6, 24)), purifica=(L, respira('purifica', 10, 9, 10)), livre=(L, respira('livre', 10, 9, 10)))),
 operario=dict(esc=.162, passo=(.56, 62, 30), anims=hum(dict(ataca=('prepara', 'ataca'), varre=('prepara', 'varre')))),
 automato=dict(esc=.175, resto=.68, passo=(.62, 52, 26), anims=hum(dict(ataca=('prepara', 'ataca')), t=6, morto='morto_', investe=(L, [Q('ataca', 3, sobe=5), Q('ataca', 3, shear=8), Q('ataca', 3, sobe=8, shear=4)]))),
 salamandra=dict(esc=.15, patas=(.6, 34, 26, .55), anims=quad(dict(ataca=('prepara', 'ataca')))),
 drone=dict(esc=.13, anims=dict(parado=(L, [Q(('voa1', 'voa2')[i % 2], 2, sobe=14 * sin(2 * pi * i / 12)) for i in range(12)]), anda=(L, [Q(('voa1', 'voa2')[i % 2], 2, sobe=10 * sin(2 * pi * i / 12), rot=-8) for i in range(12)]), ataca_prep=(L, [Q('prepara', 2), Q('prepara', 2, rot=3)]), ataca=(F, [Q('ataca', 4, rot=10), Q('ataca', 40)]), **comuns('dor', None, 'dor~'))),
 colosso=dict(esc=.27, resto=.6, passo=(.62, 60, 30), anims=hum(dict(ataca=('prepara', 'ataca'), varre=('varre0', 'varre')), t=7, morto='morto_')),
 afogado=dict(esc=.162, passo=(.56, 60, 26), anims=hum(dict(ataca=('prepara', 'ataca')), t=6, emerge=(F, [Q('tonto', 8, sy=.8), Q('tonto', 10), Q('prepara', 12), Q('guarda', 6)]))),
 piranha=dict(esc=.085, anims=dict(parado=(L, nada(('nada1', 'nada2'))), anda=(L, nada(('nada1', 'nada2'), 8, 3)), ataca_prep=(L, nada(('prepara',), 6, 3, 8)), ataca=(L, nada(('ataca',), 6, 3, 14)), **comuns('dor', None, 'nada1~'))),
 caranguejo=dict(esc=.17, patas=(.6, 28, 26, .4), anims=quad(dict(ataca=('prepara', 'ataca')), t=3, sh=12, tonto='tonto', morto='tonto~', casco=(L, respira('guarda', 6, 7, 5)))),
 sereia=dict(esc=.155, anims=voa('flutua', dict(ataca=('prepara', 'ataca'), canta=('canta', 'canta')), canta=(L, flutua('canta', 10, 4, 14, 12)))),
 enguia=dict(esc=.15, anims=dict(parado=(L, nada(('nada1', 'nada2'), 8, 6, 22)), anda=(L, nada(('nada1', 'nada2'), 8, 4, 26)), ataca_prep=(L, nada(('prepara',), 6, 3, 8)), ataca=(L, nada(('ataca',), 6, 3, 16)), **comuns('dor', None, 'nada1~'))),
 iara=dict(esc=.27, anims=dict(parado=(L, flutua('flutua', 12, 5, 18, 14)), anda=(L, flutua('flutua', 10, 4, 14, 18, shear=30)), canta=(L, flutua('canta', 10, 4, 16, 16)), conjura_prep=(L, flutua('conjura0', 8, 4, 10, 12)), conjura=(F, [Q('conjura1', 3, shear=34, sx=1.04), Q('conjura1', 6, onda=(10, 1)), Q('conjura1', 6, onda=(10, 3)), Q('conjura1', 40, onda=(10, 5))]),
  mergulho=(L, [Q('mergulho', 3, ondax=(18, 2 * pi * i / 6)) for i in range(6)]), sobe=(L, [Q('sobe', 4, onda=(14, 2 * pi * i / 6)) for i in range(6)]), cauda_prep=(L, flutua('conjura0', 6, 4, 8, 10, shear=-30)), cauda=(F, [Q('cauda', 3, shear=30, sx=1.05), Q('cauda', 40)]), dor=(F, [Q('dor', 6, shear=-40), Q('dor', 40)]), cansado=(L, flutua('tonto', 8, 6, 10, 8)), ruge=(L, flutua('canta', 6, 3, 10, 22)), purifica=(L, flutua('purifica', 12, 6, 14, 10)), livre=(L, flutua('livre', 12, 6, 14, 10)))),
 reflexo=dict(esc=.19, passo=(.58, 60, 28), anims=hum(dict(ataca=('prepara', 'ataca'), varre=('prepara', 'varre')), tonto=None)),
 metamorfo=dict(esc=.155, fundo='verde', passo=(.62, 46, 24), anims=dict(parado=(L, respira('guarda')), anda=(L, [('#a%d' % i, 5, {}) for i in range(8)]), muda=(L, [Q('muda', 3, sx=1.0), Q('muda', 3, sx=1.07, sy=1.03), Q('muda', 3, sx=.98, shear=10)]), dor=(F, [Q('dor', 5, shear=-34), Q('dor', 14)]), morre=(F, [Q('dor', 8, shear=-30), Q('muda', 40)]), **dict(zip(('ataca_prep', 'ataca'), bate('prepara', 'ataca'))))),
 fera=dict(esc=.21, fundo='verde', passo=(.6, 58, 30), anims=hum(dict(ataca=('guarda', 'ataca'), pula=('tonto', 'pula')))),
 espectro=dict(esc=.165, fundo='verde', anims=voa('flutua', dict(ataca=('prepara', 'ataca')))),
 mascara=dict(esc=.12, anims=voa('flutua', dict(ataca=('prepara', 'ataca')), morto='dor~')),
 guardiao=dict(esc=.2, fundo='verde', passo=(.6, 54, 26), anims=hum(dict(ataca=('prepara', 'ataca'), estoca=('estoca0', 'estoca')), morto='tonto')),
 boto=dict(esc=.215, fundo='verde', passo=(.58, 58, 24), anims=dict(parado=(L, respira('guarda', 10, 6, 10)), anda=(L, [('#a%d' % i, 5, {}) for i in range(8)]), estala=(F, [Q('estala', 6, shear=-8), Q('estala', 4, shear=8), Q('estala', 50)]), conjura_prep=(F, [Q('estala', 8, shear=-20), Q('estala', 50, shear=-30)]), conjura=(F, [Q('conjura', 3, shear=30, sx=1.03), Q('conjura', 50, shear=6)]),
  reverencia=(F, [Q('guarda', 6, sy=.97), Q('reverencia', 8, shear=-8), Q('reverencia', 60)]), golpe_prep=(F, [Q('golpe0', 6), Q('golpe0', 50, shear=-26)]), golpe=(F, [Q('golpe', 3, shear=24, sx=1.05), Q('golpe', 40)]), dor=(F, [Q('dor', 6, shear=-34), Q('dor', 40)]), cansado=(L, respira('tonto', 8, 6, 16)), ruge=(L, respira('estala', 4, 3, 14)), purifica=(L, respira('purifica', 10, 9, 8)), livre=(L, respira('livre', 10, 9, 8)))),
 botof=dict(esc=.3, fundo='verde', passo=(.6, 64, 32), anims=dict(parado=(L, respira('guarda', 8, 5, 14)), anda=(L, [('#a%d' % i, 5, {}) for i in range(8)]), garra_prep=(F, [Q('garra0', 6), Q('garra0', 50, shear=-30)]), garra1=(F, [Q('garra1', 3, shear=36, sx=1.05), Q('garra1', 40, shear=8)]), garra2=(F, [Q('garra2', 3, shear=30, sx=1.04), Q('garra2', 40)]), investe_prep=(F, [Q('garra0', 8, sy=.92), Q('garra0', 50, sy=.88, shear=-20)]),
  investe=(L, [Q('investe', 3, ondax=(12, 2 * pi * i / 6)) for i in range(6)]), salta=(L, [Q('salta', 5), Q('salta', 5, sy=1.03)]), ruge=(L, [Q('ruge', 3, shear=-8), Q('ruge', 3, shear=5, sx=1.02), Q('ruge', 3)]), dor=(F, [Q('dor', 6, shear=-34), Q('dor', 40)]), cansado=(L, respira('tonto', 8, 6, 20)), estala=(L, [Q('ruge', 4), Q('ruge', 4, sx=1.02)]))),
 boitata=dict(esc=.3))
def sombra_fora(im):
    """Tira a sombra chapada que o motor pinta no chao (tom escuro do proprio fundo) e ciscos."""
    n, l, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 120).astype(np.uint8), connectivity=4); g = st[1:, 4].max() if n > 1 else 0
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 260 or (h < 26 and w > 3 * h and a < .1 * g): im[..., 3][l == i] = 0
    return im
def pes(im, lim=95):
    """Pe desenhado mais alto que o outro (perspectiva) desce ate o chao."""
    m = im[..., 3] > 128; H = m.shape[0]; col = np.where(m.any(0), H - np.argmax(m[::-1], 0), 0); b = col.max(); on = col > b - lim; x = 0; gr = []
    while x < len(on):
        if on[x]:
            x1 = x
            while x1 + 1 < len(on) and on[x1 + 1] and abs(int(col[x1 + 1]) - int(col[x1])) < 26: x1 += 1
            if x1 - x > 44: gr.append((x, x1, b - col[x:x1 + 1].max()))
            x = x1 + 1
        else: x += 1
    for x0, x1, v in gr:
        if 5 < v < lim: im = assenta(im, x0 + 20, x1 - 20, int(v), junta=170, folga=46)
    return im
def dobra(im, piv, onda=None, ondax=None, **k):
    """onda: tecido, cabelo e cauda balancam na vertical do corpo (mais embaixo). ondax: corpo de peixe serpenteia na horizontal (mais atras)."""
    if k: im = deforma(im, piv, **k)
    if onda is None and ondax is None: return im
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); m = im[..., 3] > 128; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    if onda: a, f = onda; t = np.clip((yy - y0) / (y1 - y0), 0, 1.1); xx = xx + a * 1.6 * t ** 1.5 * np.sin(f - t * 4.2)
    if ondax: a, f = ondax; t = np.clip((x1 - xx) / (x1 - x0), 0, 1.1); yy = yy + a * (t ** 1.2 * 1.5 + .12) * np.sin(f - t * 4.6)
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; o = cv2.remap(pm, xx.astype(np.float32), yy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); al = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / al, 0, 255); return o
def passada(im, piv, quadril, A, alto, n=8):
    """Ciclo de andar: cada perna e uma camada presa no quadril; apoio de 60% com o pe parado no chao, balanco com o pe erguido."""
    H, W = im.shape[:2]; m = im[..., 3] > 128; ys = np.nonzero(m.any(1))[0]; y0, y1 = ys.min(), ys.max(); hip = y0 + (y1 - y0) * quadril; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fx = np.nonzero(m[int(y1 - .07 * (y1 - y0)):y1].any(0))[0]; vaos = np.diff(fx); k = int(vaos.argmax()) if len(vaos) else 0; meio = (fx[k] + fx[k + 1]) / 2 if vaos.max(initial=0) > 6 else float(np.median(fx)); e, d = fx[fx <= meio], fx[fx > meio]
    pe = [float(e.mean()), float(d.mean()) if len(d) else float(e.mean()) + 60]; cx = piv[0]; t = np.clip((yy - hip) / (y1 - hip), 0, 1); corte = cx + (meio - cx) * t      # linha que separa as pernas
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; cam = []
    for s in (0, 1): q = pm.copy(); q[((xx > corte + 5) if s == 0 else (xx < corte - 5)) | (yy < hip - 6)] = 0; cam.append(q)
    tronco = pm.copy(); a = np.clip((hip + 26 - yy) / 26, 0, 1); tronco *= a[..., None]; out = []
    for i in range(n):
        u = i / n; bob = -7 * cos(4 * pi * u); T = np.zeros_like(pm)
        for s, tom in ((0, .8), (1, 1.)):      # perna de tras primeiro, mais escura
            v = (u + .5 * s) % 1
            if v < .6: w = v / .6; px, py = A * (1 - 2 * w), 0.
            else: w = (v - .6) / .4; px, py = -A * cos(pi * w), -alto * sin(pi * w)
            alvo = cx + (10 if s else -10) + px; dx = alvo - pe[s]; X, Y = xx - dx * t, yy - (bob * (1 - t) + py * t)
            o = cv2.remap(cam[s], X.astype(np.float32), Y.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); o[..., :3] *= tom; T = o + T * (1 - o[..., 3:] / 255)
        o = cv2.warpAffine(tronco, np.float32([[1, .012 * sin(4 * pi * u), -.012 * sin(4 * pi * u) * hip], [0, 1, bob]]), (W, H)); T = o + T * (1 - o[..., 3:] / 255)
        al = np.maximum(T[..., 3:], 1) / 255; T[..., :3] = np.clip(T[..., :3] / al, 0, 255); out.append(T.astype(np.float32))
    return out
def patas(im, piv, barriga, A, alto, lam, n=8):
    """Quatro, seis ou oito patas: a fase do passo muda ao longo do corpo, entao cada pata pisa na sua vez."""
    H, W = im.shape[:2]; m = im[..., 3] > 128; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); hip = y0 + (y1 - y0) * barriga; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = np.clip((yy - hip) / (y1 - hip), 0, 1); pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; out = []
    for i in range(n):
        v = (i / n + (xx - x0) / ((x1 - x0) * lam)) % 1; ap = v < .6; w = np.where(ap, v / .6, (v - .6) / .4); dx = np.where(ap, A * (1 - 2 * w), -A * np.cos(pi * w)); dy = np.where(ap, 0, -alto * np.sin(pi * w)); bob = -4 * cos(4 * pi * i / n)
        T = cv2.remap(pm, (xx - dx * t).astype(np.float32), (yy - dy * t - bob * (1 - t)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); al = np.maximum(T[..., 3:], 1) / 255; T[..., :3] = np.clip(T[..., :3] / al, 0, 255); out.append(T.astype(np.float32))
    return out
def boitata():
    """Serpente em pecas: cabeca (tres), rabo e uma faixa de corpo que o jogo dobra pelo caminho. A versao 2 e o fogo espiritual, azul."""
    CEL, PIV, ESC = (340, 250), (170, 125), .3; feitos, anims = [], {}
    def corte(n, piv):
        im = np.array(Image.open(SAI / f'boitata/{n}_s1.png').convert('RGB')).astype(np.float32); r, g, b = im[..., 0], im[..., 1], im[..., 2]; H, W = r.shape
        f = ((b > r * 1.25 + 30) & (b > 170)) | ((im.min(-1) > 150) & (b > r - 6)); q, l, st, _ = cv2.connectedComponentsWithStats(f.astype(np.uint8), connectivity=4); bd = set(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])) - {0}; f = np.isin(l, list(bd)) & f
        for z in range(1, q):
            if st[z, 4] > 500: f |= l == z
        a = 1 - cv2.dilate(f.astype(np.uint8), np.ones((3, 3), np.uint8)); q, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
        for z in range(1, q):
            if st[z, 4] < 200: a[l == z] = 0
        borda = cv2.dilate(f.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; s = borda & (b > np.maximum(r, g)); im[..., 2][s] = np.maximum(r, g)[s]
        if piv:
            yy, xx = np.mgrid[0:H, 0:W]; u, v = xx / W - piv[0], yy / H - piv[1]; a[v > .13 + np.maximum(0, u - .16) * 1.2] = 0; q, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8); a[l != 1 + st[1:, 4].argmax()] = 0 if n != 'boca' else a[l != 1 + st[1:, 4].argmax()]
        return np.dstack([im, a * 255.]).astype(np.float32)
    for n, e in dict(cabeca=(.68, .44), boca=(.63, .35), cabecax=(.65, .35)).items():
        p = (e[0] - .26, e[1] + .02); im = corte(n, p); H, W = im.shape[:2]; pv = (p[0] * W + 170, p[1] * H + 170); im = np.pad(im, ((170, 170), (170, 170), (0, 0))); l = []
        for k in range(6): l.append([len(feitos), 5]); feitos.append(realca(reduz(dobra(im, pv, None, (9, 2 * pi * k / 6)), pv, ESC, CEL, PIV)))
        anims[n] = dict(loop=True, quadros=l)
    im = np.pad(corte('cauda', None), ((200, 200), (200, 200), (0, 0))); ys, xs = np.nonzero(im[..., 3] > 128); pv = (float(xs.max() - 60), float(ys[xs > xs.max() - 200].mean())); l = []
    for k in range(6): l.append([len(feitos), 5]); feitos.append(realca(reduz(dobra(im, pv, None, (12, 2 * pi * k / 6)), pv, .24, CEL, PIV)))
    anims['cauda'] = dict(loop=True, quadros=l); pal = paleta(feitos, 48); from monta import limpa; qs = [limpa(aplica(q, pal)) for q in feitos]
    for q in qs: q[:, :2, 3] = 0      # ponta do rabo afina antes da borda
    atlas('boitata', qs, anims, list(CEL), list(PIV), 6)
    c = corte('corpo', None); ys, xs = np.nonzero(c[..., 3] > 128); c = c[ys.min():ys.max() + 1, xs.min() + 30:xs.max() - 30]; e = 62 / c.shape[0]; c = cv2.resize(c, None, fx=e * 1.0, fy=e, interpolation=cv2.INTER_AREA); from monta_cenario import laco; c = laco(c, 40); c = realca(c.astype(np.float32)); c[..., 3] = np.where(c[..., 3] > 120, 255, 0); c = c.clip(0, 255).astype(np.uint8); Image.fromarray(c).save(UIRA / 'assets/environments/boitata_corpo.png')
    # segunda fase: troca quente por frio
    A = UIRA / 'assets/spritesheets'; q = np.array(Image.open(A / 'boitata.png').convert('RGBA')); Image.fromarray(q[..., [2, 1, 0, 3]]).save(A / 'boitata2.png'); (A / 'boitata2.json').write_text((A / 'boitata.json').read_text('utf8'), 'utf8'); Image.fromarray(c[..., [2, 1, 0, 3]]).save(UIRA / 'assets/environments/boitata_corpo2.png'); print('boitata pronto', c.shape)
def reflexo():
    """O Reflexo Quebrado e o proprio Uira de vidro: usa os mesmos golpes, com a cor da folha do autor (branco azulado e rachado)."""
    d = json.loads((UIRA / 'assets/spritesheets/uira.json').read_text('utf8')); a = np.array(Image.open(UIRA / 'assets/spritesheets/uira.png').convert('RGBA')).astype(np.float32); an = d['anims']; q = lambda n, i, j=None: an[n]['quadros'][i:j]
    l = (a[..., :3] @ np.float32([.3, .55, .15])) / 255; l = np.clip(l * 1.5 + .06, 0, 1) ** .7; R = np.random.default_rng(3); c = np.dstack([40 + 205 * l, 62 + 190 * l, 92 + 163 * l]); h, w = l.shape; (cw, ch), co = d['celula'], d['colunas']; yy, xx = np.mgrid[0:h, 0:w]; u, v = xx % cw, yy % ch
    for k, m, o in ((.8, 1, 60), (-1.3, 1, 330), (2.1, 1, -140)): r = np.abs(v + u * k - o + 5 * np.sin(u * .5)) < 1.1; c[r & (l > .25)] = (120, 150, 205)
    Image.fromarray(np.dstack([c.clip(0, 255), a[..., 3]]).astype(np.uint8)).save(UIRA / 'assets/spritesheets/reflexo.png')
    seg = lambda x, s: x[:-1] + [[x[-1][0], s]]
    d['anims'] = dict(parado=an['parado'], anda=an['anda'], corre=an['corre'], dor=an['dor'], morre=an['morre'], ataca_prep=dict(loop=False, quadros=seg(q('leve2', 0, 2), 60)), ataca=dict(loop=False, quadros=q('leve2', 2)), varre_prep=dict(loop=False, quadros=seg(q('pesado', 0, 2), 60)), varre=dict(loop=False, quadros=q('pesado', 2)))
    (UIRA / 'assets/spritesheets/reflexo.json').write_text(json.dumps(d), 'utf8'); print('reflexo pronto')
def monta(n):
    if n in ('reflexo', 'boitata'): return globals()[n]()
    c = B[n]; fu = c.get('fundo', 'magenta'); base = {}; esc = c['esc']; bip = 'passo' in c or 'fala' in c['anims']
    def pose(r):
        if r in base: return base[r]
        cru = r.rstrip('~_'); s = c.get("sem", {}).get(cru, 1); s = s if (SAI / f"{n}/{cru}_s{s}.png").exists() else 1; im = recorta(SAI / f"{n}/{cru}_s{s}.png", fu); im = sombra_fora(im)
        if r in c.get('corta', ()): im[:int(im.shape[0] * .27), :, 3] = 0      # fio da teia: o jogo desenha
        if r.endswith('_'): y, mt = c['resto'], im[..., 3] > 128; h_ = mt.shape[0]; cor_ = int(h_ * y) + (12 * np.sin(np.arange(mt.shape[1]) * .09) + 7 * np.sin(np.arange(mt.shape[1]) * .31)).astype(int); im[np.arange(h_)[:, None] < cor_[None]] = 0; im = sombra_fora(im)
        if r in c.get('vira', ()) or r.endswith('~'): im = im[::-1].copy()
        im = np.pad(im, ((MARG, MARG), (MARG, MARG), (0, 0)))
        if bip and r not in ('morto', 'pula', 'salta', 'investe', 'tonto', 'pisa', 'golpe', 'golpe0', 'muda'): im = pes(im)
        base[r] = (im, centro_corpo(im)); return base[r]
    if 'patas' in c:
        im, pv = pose('anda1'); b, A, al, lam = c['patas']
        for i, w in enumerate(patas(im, pv, b, A, al, lam)): base['#a%d' % i] = (w, pv)
        d = c['anims']['anda'][1][0][1]; print(n, 'passada %.0f px/s' % (2 * A * esc / (.6 * 8 * d / 60)))
    if 'passo' in c:
        im, pv = pose('guarda'); q, A, al = c['passo']
        for i, w in enumerate(passada(im, pv, q, A, al)): base['#a%d' % i] = (w, pv)
        d = c['anims']['anda'][1][0][1]; print(n, 'passada %.0f px/s' % (2 * A * esc / (.6 * 8 * d / 60)))
    if 'corrida' in c:      # a pose de ataque com as pernas trocando de verdade
        im, pv = pose('guarda'); q, A, al = c['corrida']
        for i, w in enumerate(passada(im, pv, q, A, al)): base['#c%d' % i] = (w, pv)
    W = int(1500 * esc) // 2 * 2; cel, pcel = (W, W), (W // 2, int(W * .72)); feitos, chave, anims = [], {}, {}
    for a, (loop, qs) in c['anims'].items():
        l = []
        for r, d, k in qs:
            i_ = (r, tuple(sorted((x, tuple(round(z, 3) for z in y) if isinstance(y, tuple) else round(y, 3)) for x, y in k.items())))
            if i_ not in chave:
                im, pv = pose(r)
                if k: k = dict(k); alt = {x: y for x, y in k.items() if x not in ('onda', 'ondax')}; im = dobra(im, pv, k.get('onda'), k.get('ondax'), **(alt | {'alt': pv[1] - np.nonzero((im[..., 3] > 128).any(1))[0].min()} if alt else {}))
                chave[i_] = len(feitos); q = realca(reduz(im, pv, esc, cel, pcel)); z, l_, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 120).astype(np.uint8), connectivity=8)
                for j in range(1, z):
                    if st[j, 4] < 24: q[..., 3][l_ == j] = 0
                feitos.append(q)
            l.append([chave[i_], d])
        anims[a] = dict(loop=loop, quadros=l)
    m = np.max([q[..., 3] > 120 for q in feitos], 0); ys, xs = np.nonzero(m); x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(W, ys.max() + 3); borda = xs.min() == 0 or ys.min() == 0 or xs.max() == W - 1 or ys.max() == W - 1
    feitos = [q[y0:y1, x0:x1] for q in feitos]; pal = paleta(feitos, 48); w, h = int(x1 - x0), int(y1 - y0)
    atlas(n, [aplica(q, pal) for q in feitos], anims, [w, h], [int(pcel[0] - x0), int(pcel[1] - y0)], max(1, min(10, 8000 // w)))
    if borda: print('AVISO', n, 'encosta na borda da celula')
def confere(n):
    """Folha de revisao: um quadro de cada animacao e todo o andar."""
    d = json.loads((UIRA / f'assets/spritesheets/{n}.json').read_text('utf8')); A = Image.open(UIRA / f'assets/spritesheets/{n}.png'); w, h = d['celula']; co = d['colunas']; qs = []
    for a, v in d['anims'].items(): qs += [(a, q[0]) for q in (v['quadros'][::1] if a == 'anda' and 'curto' not in sys.argv else [v['quadros'][len(v['quadros']) // 2]])]
    W = Image.new('RGB', (len(qs) * w, h), (88, 104, 100))
    for i, (a, k) in enumerate(qs): q = A.crop((k % co * w, k // co * h, k % co * w + w, k // co * h + h)); W.paste(q, (i * w, 0), q)
    from PIL import ImageDraw
    D = ImageDraw.Draw(W); [D.text((i * w + 2, 1), a, fill='white') for i, (a, _) in enumerate(qs)]; D.line((0, d['pivo'][1], W.width, d['pivo'][1]), fill=(200, 60, 60)); return W
if __name__ == '__main__':
    import sys
    from multiprocessing import Pool
    a = sys.argv[1:]; ver = a and a[0] == 'ver'; a = [x for x in a if x not in ('ver', 'curto')]
    if not ver:
        with Pool(min(6, len(a))) as p: p.map(monta, a, 1)
    fs = [confere(n) for n in a]; W = Image.new('RGB', (min(1950, max(f.width for f in fs)), sum((f.height if f.width <= 1950 else (f.width // 1950 + 1) * f.height) for f in fs))); y = 0
    for f in fs:
        for x in range(0, f.width, 1950): W.paste(f.crop((x, 0, min(f.width, x + 1950), f.height)), (0, y)); y += f.height
    W.save(FONTE / 'previas/bichos.png'); print(W.size)
