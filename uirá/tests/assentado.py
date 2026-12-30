"""Nada pode levitar: python tests/assentado.py. Confere tabuas, lajes, base do cenario e os dois pes de cada pose de pe."""
import json, re, sys
import numpy as np
from PIL import Image
from pathlib import Path
R = Path(__file__).resolve().parent.parent; B = 32; falhas = []
def ok(c, t): print('  ok    ' if c else '  FALHOU', t); c or falhas.append(t)
for reg in 'mindu ducke distrito porto ponta'.split():
    m = json.loads((R / f'resources/mapas/{reg}.json').read_text('utf8')); w, h = m['largura'], m['altura']
    W = Image.new('RGBA', (w * B, h * B))
    for f, x, y, t in json.loads((R / f'assets/environments/{reg}_pedacos.json').read_text('utf8'))['pedacos']:
        if t == 'frente': W.paste(Image.open(R / 'assets/environments' / f), (x, y))
    a = np.array(W)[..., 3] > 100; S = np.ones((h, w), bool)
    for k, v in (('ar', False), ('solido', True)):
        for x, y, c, d in m[k]: S[y:y + d, x:x + c] = v
    def vao(x, y): c = a[y - 4:y + 14, x]; return int(np.argmax(c)) - 4 if c.any() else 99
    v = max(vao(i, y * B) for x, y, n in m['plataformas'] for i in range(x * B + 2, (x + n) * B - 2)); ok(v <= 1, f'{reg} tabuas: maior folga entre onde se pisa e a madeira = {v} px')
    v = max(vao(i, y * B) for y in range(1, h) for x in range(w) if S[y, x] and not S[y - 1, x] for i in range(x * B, x * B + B)); ok(v <= 4, f'{reg} lajes: maior folga = {v} px')
    # cenario: toda coluna da base entra no chao, e a base nao passa da beira de buraco
    ent = json.loads(re.search((r'const ENTERRA := (' if reg == 'mindu' else r'const ENTERRA2 := (') + r'\{.*?\})', (R / 'scripts/world/mapa.gd').read_text('utf8')).group(1))
    BASE = dict(arvore=(.0, .94), arvore2=(.13, .87), predio=(0, 1), coreto=(0, 1), cerca=(0, 1), pedras=(0, 1), estatua=(0, 1), placa=(.06, .22), guindaste=(0, .96), barco=(.22, .78), barco2=(.22, .68), maquina=(.1, .86), tubos=(.25, 1), barris=(.08, .9), hotel2=(.3, .7))
    for n, x, y, *_ in m['decor']:
        if n not in BASE and reg == 'mindu' or n in ('samambaia', 'poste'): continue
        q = R / f'assets/environments/{n}_{reg}.png'; im = np.array(Image.open(q if q.exists() else R / f'assets/environments/{n}.png'))[..., 3] > 100; H, L = im.shape; x0, x1 = int(L * BASE.get(n, (0, 1))[0]), int(L * BASE.get(n, (0, 1))[1]); e = ent.get(n, 5 if reg == 'mindu' else 6)
        ruim = 0
        for i in range(x0, x1):
            if not im[:, i].any(): continue
            g = H - 1 - np.nonzero(im[:, i])[0].max(); X = int((x * B - L / 2 + i) // B)
            chao = next((k for k in range(max(int(y) - 5, 0), h) if S[k, X] and not S[k - 1, X]), h)      # aqui embaixo do desenho
            if g > 60: continue                                                                        # copa ou placa, nao base
            if y * B + e - g < chao * B - 1: ruim += 1
        ok(ruim <= 8, f'{reg}: {n} em x={x}: {ruim} colunas da base no ar')
# pes: o mais alto dos dois encosta no chao nas poses paradas de pe
DE_PE = dict(uira='parado beira cansado defende apara leve1 pesado contra carrega cura', curupira='parado corte_prep corte1 clone livre', cacador='parado ataca dor', sentinela='parado ataca varre_prep varre', araci='parado fala')
for n, an in DE_PE.items():
    d = json.loads((R / f'assets/spritesheets/{n}.json').read_text('utf8')); im = np.array(Image.open(R / f'assets/spritesheets/{n}.png'))[..., 3] > 60; (cw, ch), (px, py), col = d['celula'], d['pivo'], d['colunas']
    for an_ in an.split():
        pior = 0
        for i, _ in d['anims'][an_]['quadros']:
            c = im[i // col * ch:i // col * ch + py, i % col * cw:i % col * cw + cw]; b = c[-12:]; cs = np.nonzero(b.any(0))[0]; gr = np.split(cs, np.nonzero(np.diff(cs) > 3)[0] + 1)
            pior = max([pior] + [11 - int(np.nonzero(b[:, g].any(1))[0].max()) for g in gr if len(g) >= 9 and not (n == 'sentinela' and g[-1] < px - 45)])      # o porrete pende da mao, atras dos pes: nao e pe
        ok(pior <= 2, f'{n}/{an_}: pe mais alto a {pior} px do chao')
print('RESULTADO assentado:', 'OK' if not falhas else f'{len(falhas)} FALHA(S)'); sys.exit(bool(falhas))
