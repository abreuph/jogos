"""Objetos com que se joga nas arenas da Iara e do Boto, e a pedra do Mapinguari. Uso: python objetos_arena.py gera | monta"""
import sys
from ia import gera
BASE = "16-bit pixel art game sprite, single isolated object centered, side view, crisp dark outlines, flat solid pure magenta background #FF00FF, no shadow on background, no text, no characters"
O = {
 'pedra': ("a single rough grey-brown boulder chunk of rainforest rock with a patch of green moss and a few cracks", (512, 512)),
 'regia': ("one giant Amazon water lily pad (Victoria amazonica) seen exactly from the side at a very low angle, wide flat green disc with a raised reddish rim, one small pink-white flower at the edge, wide and thin", (1024, 512)),
 'sino': ("a large old bronze ship bell hanging from a short rusty iron chain, greenish patina, small clapper visible below", (512, 768)),
 'lustre': ("a large ornate old crystal and brass ballroom chandelier with glowing pink-violet candles, hanging from a short chain, symmetrical", (768, 768)),
 'mesa': ("one long broken wooden ballroom floor raft: parquet floor planks with an ornate gilded edge floating, seen exactly from the side, wide and thin, some water weeds hanging below", (1024, 512)),
}
if __name__ == '__main__' and sys.argv[1] == 'gera':
    for n, (d, t) in O.items():
        for s in (1, 2): gera(f'objetos/{n}', f"{d}. {BASE}", [], s, t)
def monta():
    import cv2, numpy as np
    from PIL import Image
    from ia import SAI, UIRA
    from pixel import reduz, realca, paleta, aplica
    for n, s, larg in (('pedra', 2, 46), ('regia', 2, 112), ('sino', 1, 62), ('lustre', 1, 156), ('mesa', 2, 146)):
        a = np.array(Image.open(SAI / f'objetos/{n}_s{s}.png').convert('RGB')).astype(np.float32); cor = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), 0)
        f = (np.abs(a - cor).max(-1) < 62).astype(np.uint8); m = 1 - cv2.dilate(f, np.ones((3, 3), np.uint8)); q, l, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
        for i in range(1, q):
            if st[i, 4] < 120: m[l == i] = 0
        borda = (cv2.dilate(f, np.ones((7, 7), np.uint8)) > 0) & (np.minimum(a[..., 0], a[..., 2]) > a[..., 1] * 1.5); a[borda] = a[borda] * .25 + np.float32([20, 14, 24]) * .75
        ys, xs = np.nonzero(m); im = np.dstack([a, m * 255.]).astype(np.float32)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; e = larg / im.shape[1]; cel = (larg + 2, int(im.shape[0] * e) + 2)
        g = realca(reduz(im, (0, 0), e, cel, (1, 1))); Image.fromarray(aplica(g, paleta([g], 24))).save(UIRA / f'assets/environments/{n}.png'); print(n, cel)
if __name__ == '__main__' and sys.argv[1] == 'monta': monta()
