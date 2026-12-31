"""Anota no .json de cada folha quanto o desenho ocupa em cada quadro, a partir do pivo: [esquerda, direita, pe esquerdo, pe direito].
O jogo usa isso para o chefe nao passar do portao nem ficar com o pe sobre o fosso. python tools/larguras.py [folhas]"""
import sys, json, pathlib, numpy as np
from PIL import Image
D = pathlib.Path(__file__).resolve().parent.parent / 'assets/spritesheets'
CHEFES = ['curupira', 'mapinguari', 'iara', 'boto', 'botof']
def anota(n):
    j = json.loads((D / f'{n}.json').read_text('utf8')); im = np.array(Image.open(D / f'{n}.png').convert('RGBA'))[..., 3] > 100; w, h = j['celula']; c = j['colunas']; px, py = j['pivo']; o = []
    for i in range(1 + max(q[0] for a in j['anims'].values() for q in a['quadros'])):
        q = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w]; xs = np.nonzero(q.sum(0) > 2)[0]; ys = np.nonzero(q.any(1))[0]
        if not len(xs) or not len(ys): o.append([0, 0, 0, 0]); continue
        p = np.nonzero(q[max(0, ys[-1] - 7):ys[-1] + 1].any(0))[0]; o.append([int(v - px) for v in (xs[0], xs[-1], p[0], p[-1])])
    j['larguras'] = o; (D / f'{n}.json').write_text(json.dumps(j, ensure_ascii=False), 'utf8'); a = np.array(o); print(n, len(o), 'maior', a[:, 0].min(), a[:, 1].max(), 'pes', a[:, 2].min(), a[:, 3].max())
if __name__ == '__main__':
    for n in sys.argv[1:] or CHEFES: anota(n)
