"""Golpes dos monstros comuns com quadros de verdade (gerador de movimento). python bichos_mov.py gera <nomes> | monta <nomes>
gera: repouso -> preparo -> golpe, 13 quadros cada. monta: troca so os golpes na folha que o jogo ja usa."""
import sys, json, shutil
import bichos, movimento as mv, clipes
from pixel import *
from monta_clipes import solta_fundo, farelo
QUEM = dict(jaguar='a corrupted black jaguar with glowing spots', aranha='a giant jungle spider', macaco='a wild corrupted monkey', besouro='a giant armored beetle', gigante='a giant tree-bark golem', operario='an undead factory worker with a heavy tool', automato='a rusty humanoid robot', salamandra='a fire salamander',
    caranguejo='a giant armored crab', afogado='a drowned zombie covered in algae', fera='a big wild beast', guardiao='an armored tribal guardian with a weapon', colosso='a huge molten iron golem', metamorfo='a shapeshifter creature')
TXT = ('{} winds up an attack, pulling its body back', '{} strikes forward with a fast powerful attack')
# quadros aprovados no olho, um golpe de cada vez: (quadros, duracao de cada um)
P6 = [3, 3, 3, 3, 3, 50]
ESCOLHA = dict(
    aranha=dict(ataca_prep=([2, 4, 6, 8, 10, 12], P6), ataca=([1, 2, 3, 4, 5, 8, 12], [1, 1, 2, 2, 3, 5, 50])),
    jaguar=dict(ataca_prep=([1, 3, 5, 7, 9, 12], P6), garra_prep=([1, 3, 5, 7, 9, 12], P6)),
    besouro=dict(ataca_prep=([2, 4, 6, 8, 10, 12], P6), ataca=([1, 2, 3, 4, 6, 9, 12], [1, 1, 2, 2, 3, 5, 50])),
    caranguejo=dict(ataca_prep=([2, 5, 7, 9, 12], [3, 3, 3, 3, 50]), ataca=([4, 5, 6, 9, 12], [1, 2, 3, 5, 50])),
    fera=dict(ataca=([7, 8, 10, 12], [2, 3, 5, 50]), pula_prep=([1, 3, 5, 7, 9, 12], P6), pula=([2, 12], [2, 50])),
    salamandra=dict(ataca_prep=([2, 4, 6, 8, 10, 12], P6), ataca=([6, 7, 8, 11, 12], [2, 2, 3, 5, 50])),
    macaco=dict(ataca_prep=([3, 4, 6, 8, 10, 12], P6), ataca=([1, 2, 3, 7, 9, 12], [1, 2, 2, 3, 5, 50])),
    operario=dict(ataca_prep=([1, 2, 3, 6, 8, 12], P6), ataca=([4, 5, 6, 8, 12], [1, 1, 3, 5, 50]), varre_prep=([1, 2, 3, 6, 8, 12], P6), varre=([6, 8, 10, 12], [2, 3, 5, 50])),
)
def pose(n, p):
    c = bichos.B[n]; s = c.get('sem', {}).get(p, 1); s = s if (SAI / f'{n}/{p}_s{s}.png').exists() else 1; im = bichos.sombra_fora(recorta(SAI / f'{n}/{p}_s{s}.png', c.get('fundo', 'magenta'))); im = np.pad(im, ((80, 80), (80, 80), (0, 0)))
    if 'passo' in c and p not in ('pisa',): im = bichos.pes(im)
    return im, centro_corpo(im)
def golpes(n):
    """{golpe: (repouso, preparo, golpe)} lido da tabela do montador."""
    j = json.loads((UIRA / f'assets/spritesheets/{n}.json').read_text('utf8'))['anims']; r = 'guarda' if 'passo' in bichos.B[n] else 'parado'; o = {}
    for g in bichos.B[n]['anims']:
        if g + '_prep' in bichos.B[n]['anims'] and g in j:
            q = lambda a: bichos.B[n]['anims'][a][1][-1][0]
            if not str(q(g)).startswith('#'): o[g] = (r, q(g + '_prep'), q(g))
    return o
def quadro_de(n):
    """Escala e tamanho do quadro que cabem todas as poses dos golpes."""
    e = d = c = b = 0
    for t in golpes(n).values():
        for p in t: im, (px, py) = pose(n, p); ys, xs = np.nonzero(im[..., 3] > 128); e, d, c, b = max(e, px - xs.min()), max(d, xs.max() - px), max(c, py - ys.min()), max(b, ys.max() - py)
    k = min(.5, 400 / (e + d), 300 / (c + b)); W, H = [int(-(-(x * k + 56) // 16) * 16) for x in (e + d, c + b)]; return k, (W, H), (int(e * k + 28), int(c * k + 36))
def gera(n):
    k, tam, piv = quadro_de(n); K = lambda p: mv.quadro(*pose(n, p), k, tam, piv)
    for g, (r, a, b) in golpes(n).items():
        for c, x, y, t in ((g + '_prep', r, a, TXT[0]), (g, a, b, TXT[1])):
            if x == y: continue
            A, Z = K(x), K(y); l = piv[1] - 26; f = [np.abs(q[l:].astype(int) - mv.FUNDO[0]).max(-1) > 14 for q in (A, Z)]; pr = l if (f[0] & f[1]).sum() / max((f[0] | f[1]).sum(), 1) > .45 else 9999
            mv.gera(f'm_{n}/{c}', [(A, 0), (Z, 12)], 13, '2D game character animation, ' + t.format(QUEM[n]) + clipes.ESTILO, tam=tam, seed=3, ref=K(r), prende=pr)
def monta(n):
    f = UIRA / f'assets/spritesheets/{n}'; g_ = UIRA / 'arte_fonte/folhas_velhas'
    if not (g_ / f'{n}.png').exists(): [shutil.copy(f'{f}.{x}', g_ / f'{n}.{x}') for x in ('png', 'json')]
    j = json.loads((g_ / f'{n}.json').read_text('utf8')); im = np.array(Image.open(g_ / f'{n}.png').convert('RGBA')); w, h = j['celula']; co = j['colunas']; px, py = j['pivo']; tot = 1 + max(q[0] for v in j['anims'].values() for q in v['quadros'])
    qs = [im[i // co * h:i // co * h + h, i % co * w:i % co * w + w].astype(np.float32) for i in range(tot)]; M = 90; qs = [np.pad(q, ((M, M), (M, M), (0, 0))) for q in qs]; pal = paleta([q for q in qs if (q[..., 3] > 128).any()], 56)
    k, tam, piv = quadro_de(n); esc = bichos.B[n]['esc'] / k; W, H = w + 2 * M, h + 2 * M
    for g in golpes(n):
        for c in (g + '_prep', g):
            d = mv.MOV / f'm_{n}/{c}'
            if not (d / 'receita.json').exists(): continue
            if c not in ESCOLHA.get(n, {}): continue      # quadros ruins: fica o golpe que ja existia
            pega, t = ESCOLHA[n][c]; l = []
            for i, z in zip(pega, t):
                q = solta_fundo(np.array(Image.open(d / f'{i:02d}.png').convert('RGB')), 14); y = int(np.nonzero((q[..., 3] > 128).any(1))[0].max()) + 1
                l.append([len(qs), z]); qs.append(aplica(farelo(realca(reduz(q, (piv[0], y), esc, (W, H), (px + M, py + M)))), pal).astype(np.float32))
            j['anims'][c] = dict(loop=False, quadros=l)
    m = np.max([q[..., 3] > 120 for q in qs], 0); ys, xs = np.nonzero(m); x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(H, max(ys.max() + 3, py + M + 4)); usa = sorted({q[0] for v in j['anims'].values() for q in v['quadros']}); novo = {a: b for b, a in enumerate(usa)}
    for v in j['anims'].values(): v['quadros'] = [[novo[q[0]], q[1]] for q in v['quadros']]
    atlas(n, [qs[i][y0:y1, x0:x1].astype(np.uint8) for i in usa], j['anims'], [int(x1 - x0), int(y1 - y0)], [int(px + M - x0), int(py + M - y0)], 10)
if __name__ == '__main__':
    for n in sys.argv[2:]: globals()[sys.argv[1]](n)
