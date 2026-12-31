"""Encosta no piso os quadros de chao de todas as folhas. python tools/assenta_folhas.py [ver]
Mede a distancia entre o ultimo pixel cheio do desenho e a linha do piso (pivo) e desce ou sobe o quadro. Golpes no ar, voadores e nadadores ficam como estao."""
import json, sys, glob, os
import numpy as np
from PIL import Image
FORA = {'boitata', 'boitata2', 'iara', 'drone', 'vespa', 'enguia', 'piranha', 'mascara', 'espectro', 'sereia', 'taina', 'araci', 'curupira', 'mapinguari', 'boto', 'botof'}      # voam, nadam, boiam ou ja foram assentados na montagem
AR = {'ar', 'desce', 'sobe', 'apice', 'cai', 'esquiva_ar', 'passo', 'nado', 'pula', 'salta', 'investe', 'pende', 'emerge', 'muda', 'pula_prep', 'arco', 'voa', 'absorve', 'esquiva', 'recuo'}
FOLGA = {'corre': 3}      # na corrida ha um instante no ar
ver = 'ver' in sys.argv
for f in sorted(glob.glob('assets/spritesheets/*.json')):
    n = os.path.basename(f)[:-5]; j = json.load(open(f, encoding='utf8'))
    if n in FORA or 'anims' not in j: continue
    im = np.array(Image.open(f[:-5] + '.png').convert('RGBA')); w, h = j['celula']; py = j['pivo'][1]
    if h - py < 4:
        k = 4 - (h - py); im = np.concatenate([np.concatenate([im[q * h:(q + 1) * h], np.zeros((k, im.shape[1], 4), np.uint8)]) for q in range(im.shape[0] // h)]); h += k; j['celula'] = [w, h]
    py = j['pivo'][1]; col = j['colunas']; feito, no_ar, muda = {}, set(), []
    for a, v in j['anims'].items():
        if a in AR: no_ar |= {q[0] for q in v['quadros']}
    for a, v in j['anims'].items():
        if a in AR: continue
        for i, _ in v['quadros']:
            if i in feito or i in no_ar: continue
            y, x = i // col * h, i % col * w; c = im[y:y + h, x:x + w]; l = np.nonzero((c[..., 3] > 0).sum(1) > 0)[0]
            if not len(l): continue
            d = py - (int(l.max()) + 1); feito[i] = d
            if d > FOLGA.get(a, 0) or d < -3:
                d = d - FOLGA.get(a, 0) if d > 0 else d + 2; o = np.zeros_like(c)
                if d > 0: o[d:] = c[:-d]
                else: o[:d] = c[-d:]
                im[y:y + h, x:x + w] = o; muda.append((a, d))
    if muda:
        if not ver: json.dump(j, open(f, 'w', encoding='utf8'), ensure_ascii=False)
        r = {}
        for a, d in muda: r.setdefault(a, []).append(d)
        print(n, r)
        if not ver: Image.fromarray(im).save(f[:-5] + '.png')
