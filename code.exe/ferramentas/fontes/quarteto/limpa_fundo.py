"""Pinta de rosa vivo o fundo (e os vaos: argola do cadeado, anel, fone) dos desenhos que o recorte nao pega. python limpa_fundo.py nome ..."""
import sys, numpy as np; from PIL import Image
for n in sys.argv[1:]:
    f = f'raw/ia/{n}.png'; a = np.array(Image.open(f).convert('RGB')).astype(int); m = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), 0); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fundo = (np.abs(a - m).sum(2) < 130) & (np.minimum(r, b) - g > 50); a[fundo] = (255, 0, 255); Image.fromarray(a.astype(np.uint8)).save(f); print(n, m, round(fundo.mean(), 2))
