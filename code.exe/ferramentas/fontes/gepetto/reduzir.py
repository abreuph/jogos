"""Leva os desenhos do Gepetto para a grade de pontos dos herois: 2 pontos por unidade do jogo, contorno escuro de 1 ponto, poucos tons."""
import numpy as np, cv2
from PIL import Image
from scipy.spatial import cKDTree
PESO = np.sqrt((3., 4., 2.))
OUT = np.array((20, 12, 22))
def recorta(p):
    """tira o fundo liso (verde ou magenta), a sombra que sobrou nele e o vazado da cor no contorno"""
    a = np.array(Image.open(p).convert('RGB')).astype(int); H, W = a.shape[:2]; borda = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]); f = np.median(borda, 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; verde = f[1] > f[0]; k = g - np.maximum(r, b) if verde else np.minimum(r, b) - g; kf = f[1] - max(f[0], f[2]) if verde else min(f[0], f[2]) - f[1]
    perto = np.abs(a - f).sum(-1) < 70; fora = (k > kf * .62) | perto; m = (~fora).astype(np.uint8)
    # mancha de sombra: tom do fundo mais escuro, ligada a ele
    luz = a.sum(-1) / max(1, f.sum()); prop = np.abs(a / np.maximum(a.sum(-1, keepdims=True), 1) - f / f.sum()).sum(-1); somb = (prop < .12) & (luz > .35); n, l = cv2.connectedComponents((somb | fora).astype(np.uint8), connectivity=4); ids = np.unique(l[fora]); fora |= somb & np.isin(l, ids[ids > 0])
    m = (~fora).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); mx = max(st[1:, 4]) if n > 1 else 0
    for i in range(1, n):
        canto = st[i, 0] + st[i, 2] < W * .3 and st[i, 1] + st[i, 3] < H * .3 and st[i, 4] < 6000
        risco = st[i, 3] < H * .012 and st[i, 2] > st[i, 3] * 5      # risco solto de chao
        if st[i, 4] < 60 or canto or risco: m[l == i] = 0
    v = cv2.dilate(1 - m, np.ones((7, 7), np.uint8)) & m & (k > kf * .1)
    o = a.copy()
    if verde: o[..., 1] = np.where(v > 0, np.maximum(r, b), g)
    else: o[..., 0] = np.where(v > 0, np.minimum(r, g + 12), r); o[..., 2] = np.where(v > 0, np.minimum(b, g + 12), b)
    return np.dstack([o, m * 255]).astype(np.uint8)
def caixa(a, corta=.0): y, x = np.nonzero(a[..., 3]); return x.min(), y.min(), x.max() + 1, y.max() + 1
def paleta(l, n=56):
    p = np.concatenate([a[a[..., 3] > 0][::17, :3] for a in l]); q = Image.fromarray(p[None]).quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=4, dither=0); c = np.array(q.getpalette()[:n * 3]).reshape(-1, 3); c[c.sum(1) < 96] = OUT; return np.unique(c, axis=0)
def reduz(a, w, h, pal, escuro=1.5):
    """cada ponto recebe a cor que mais aparece no bloco; o contorno pesa mais. Nada de borrado."""
    al = a[..., 3] > 0; H, W = al.shape; c = a[..., :3].astype(np.int32); idx = np.full((H, W), -1, np.int32); idx[al] = cKDTree(pal * PESO).query(c[al] * PESO)[1]      # cor mais perto
    cob = cv2.resize(al.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); melhor = np.full((h, w), -1., np.float32); qual = np.zeros((h, w), int)
    for i, p in enumerate(pal):
        v = cv2.resize(((idx == i) & al).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) * (escuro if (p == OUT).all() else 1); m = v > melhor; melhor[m] = v[m]; qual[m] = i
    return np.dstack([pal[qual], np.where(cob > .5, 255, 0)]).astype(np.uint8)
def contorno(a):
    """contorno escuro de 1 ponto por fora, como nos herois"""
    m = a[..., 3] > 0; p = np.pad(m, 1); viz = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]; dentro = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]; o = a.copy(); esc = a[..., :3].astype(int).sum(-1) < 200
    borda = m & ~dentro; o[borda & ~esc, :3] = (o[borda & ~esc, :3] * .35 + OUT * .65).astype(np.uint8) if False else o[borda & ~esc, :3]
    falta = np.zeros_like(m); q = np.pad(borda & ~esc, 1); perto = q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]; falta = perto & ~m; o[falta] = (*OUT, 255); return o
