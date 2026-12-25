"""Acabamento unico de todo mundo no jogo (herois, monstros, chefoes): a mesma paleta, o mesmo contorno escuro de 1 ponto,
linhas de dentro na cor da peca e tons chapados. Nao muda desenho, rosto, roupa nem golpe."""
import numpy as np, cv2
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent; OUT = np.array((24, 14, 26)); PAL = AQUI / 'paleta.png'; _p = None
lab = lambda c: cv2.cvtColor((np.asarray(c, np.float32).reshape(1, -1, 3) / 255), cv2.COLOR_RGB2LAB)[0]
def viz4(m): p = np.pad(m, 1); return p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
def faz_paleta(imgs, n=88, proprios=()):
    """uma paleta so, tirada de todos com o mesmo peso"""
    r = np.random.default_rng(3); am = []
    for a in imgs:
        c = a[a[..., 3] > 0][:, :3]; u = c[r.integers(0, len(c), 2200)]; sat = u.max(1).astype(int) - u.min(1); am += [u, u[sat > 110]]
    x = lab(np.concatenate(am)); cv2.setRNGSeed(5); _, _, k = cv2.kmeans(x, n, None, (3, 40, .1), 3, cv2.KMEANS_PP_CENTERS); c = np.clip(cv2.cvtColor(k[None], cv2.COLOR_LAB2RGB)[0] * 255, 0, 255).round().astype(int); c = np.vstack([OUT, (250, 250, 250), c[c.sum(1) > 90]]); 
    for a in proprios:                                          # tons de cabelo, pele e roupa de cada heroi
        u = a[a[..., 3] > 0][:, :3]; u = u[u.astype(int).sum(1) > 110]; _, _, k = cv2.kmeans(lab(u[r.integers(0, len(u), 9000)]), 14, None, (3, 40, .1), 2, cv2.KMEANS_PP_CENTERS); k = np.clip(cv2.cvtColor(k[None], cv2.COLOR_LAB2RGB)[0] * 255, 0, 255).round().astype(int)
        for q in k:
            if np.sqrt(((lab(c) - lab(q)) ** 2).sum(1)).min() > 3.5: c = np.vstack([c, q])
    c = c[np.argsort(c.sum(1))]; Image.fromarray(c[None].astype(np.uint8)).save(PAL); return c
def paleta(): 
    global _p
    if _p is None: _p = np.array(Image.open(PAL).convert('RGB'))[0].astype(int)
    return _p
def na_paleta(rgb):
    p = lab(paleta()); u, i = np.unique(rgb.reshape(-1, 3), axis=0, return_inverse=True); x = lab(u); q = np.concatenate([((x[j:j + 4000, None] - p[None]) ** 2 * (1, 1.3, 1.3)).sum(-1).argmin(1) for j in range(0, len(x), 4000)]); return paleta()[q][i.ravel()].reshape(rgb.shape).astype(np.uint8)
def arredonda(a):
    """PH e Gabriel foram feitos com ponto dobrado: tira a quina dos blocos, para o ponto ficar fino como o dos outros"""
    b = a.astype(int); b[b[..., 3] == 0] = (0, 0, 0, -600); d = lambda dy, dx: np.roll(b, (-dy, -dx), (0, 1)); ig = lambda x, y, t=30: np.abs(x - y).sum(-1) < t; o = a.copy()
    for sy in (-1, 1):
        for sx in (-1, 1):
            u, l = d(sy, 0), d(0, sx); m = ig(u, l, 60) & ig(b, d(-sy, 0)) & ig(b, d(0, -sx)) & ~ig(u, b, 60) & ~ig(d(-2 * sy, 0), u, 60) & ~ig(d(0, -2 * sx), l, 60); o[m] = np.where((u[m][:, 3:] < 0), 0, u[m]).astype(np.uint8)
    return o
def acaba(a, bloco=False, linhas=False, chapa=True):
    """a: folha RGBA com espaco entre os quadros"""
    if bloco: a = arredonda(a)
    m = a[..., 3] > 0; c = a[..., :3].copy()
    if chapa:                                                   # junta tons quase iguais sem borrar as bordas
        f = c.copy(); f[~m] = 0; g = cv2.bilateralFilter(f, 5, 26, 2); dentro = cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; c[dentro] = g[dentro]
    borda = m & ~np.logical_and.reduce(viz4(m)); esc = c.astype(int).sum(-1) < 150
    if linhas:                                                  # linha preta de dentro vira a cor da peca, so que escura
        l = m & esc & ~borda; bom = (m & ~esc).astype(np.float32); s = cv2.blur((c * bom[..., None]).astype(np.float32), (5, 5)); q = cv2.blur(bom, (5, 5)); t = np.where(q[..., None] > .04, s / np.maximum(q[..., None], 1e-4) * .36, c); fina = l & (q > .16); c[fina] = np.clip(t[fina] + (6, 2, 8), 0, 255).astype(np.uint8)
    if not linhas:                                              # falha no contorno do heroi: fecha no proprio ponto, sem criar serrilhado
        r, g, b = (c[..., i].astype(int) for i in range(3)); roxo = borda & (np.minimum(r, b) - g > 28) & (r + g + b < 420); d = cv2.blur((borda & (esc | roxo)).astype(np.float32), (5, 5)); q = cv2.blur(borda.astype(np.float32), (5, 5)); c[roxo | (borda & ~esc & (d > q * .55))] = OUT
    c = na_paleta(c); o = np.dstack([c, m * 255]).astype(np.uint8)
    falta = np.logical_or.reduce(viz4(borda & ~(c.astype(int).sum(-1) < 150))) & ~m
    if not linhas:                                              # pontinha solta vira contorno no ponto de dentro
        n, l, st, _ = cv2.connectedComponentsWithStats(falta.astype(np.uint8), connectivity=8); solta = np.isin(l, np.nonzero(st[:, 4] <= 4)[0]) & falta; falta &= ~solta; c[np.logical_or.reduce(viz4(solta)) & borda] = OUT; o[..., :3] = c
        for _ in (0, 1):                                        # ponto escuro espetado para fora, com so 1 vizinho
            u = o[..., 3] > 0; e = u & (sum(v.astype(int) for v in viz4(u)) <= 1) & (o[..., :3].astype(int).sum(-1) < 150); o[e] = 0
    o[falta] = (*OUT, 255); o[borda & (o[..., 3] > 0) & (c.astype(int).sum(-1) < 150), :3] = OUT; return o
