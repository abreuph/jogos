"""Recorte do fundo, deformacoes suaves em alta resolucao e reducao para pixel art com paleta unica."""
import numpy as np, cv2
from ia import *

def recorta(p, fundo='magenta'):
    a = np.array(Image.open(p).convert('RGB')).astype(np.float32); R, G, B = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1)
    if fundo == 'preto':
        al = np.clip((mx - 10) / 90, 0, 1); return np.dstack([a, al * 255])
    k = (np.minimum(R, B) - G) if fundo == 'magenta' else (G - np.maximum(R, B)) if fundo == 'verde' else (B - np.maximum(R, G))
    f = (k > .30 * mx + 8) & (mx > 45)
    f = cv2.morphologyEx(f.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    m = 1 - cv2.dilate(f, np.ones((3, 3), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)     # tira ciscos soltos
    for i in range(1, n):
        if st[i, 4] < 150: m[l == i] = 0
    borda = cv2.dilate(f, np.ones((7, 7), np.uint8)) > 0                    # sobra de cor do fundo no contorno
    if fundo == 'magenta':
        s = borda & (np.minimum(R, B) > G * 1.15); c = np.minimum(np.minimum(R, B), G * 1.1); a[..., 0][s] = c[s]; a[..., 2][s] = c[s]
    elif fundo == 'verde':
        s = borda & (G > np.maximum(R, B) * 1.1); a[..., 1][s] = np.maximum(R, B)[s]
    else:
        s = borda & (B > np.maximum(R, G) * 1.1); a[..., 2][s] = np.maximum(R, G)[s]
    return np.dstack([a, m * 255.]).astype(np.float32)

def maior(im):
    n, l, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 0).astype(np.uint8), connectivity=8); k = 1 + int(st[1:, 4].argmax()); im[..., 3][l != k] = 0; return im

def centro_corpo(im):
    m = (im[..., 3] > 128).astype(np.uint8); o = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((25, 25), np.uint8)); o = o if o.sum() > 400 else m
    ys, xs = np.nonzero(o); y2 = np.nonzero(m.any(1))[0].max(); return float(np.median(xs)), float(y2 + 1)

def assenta(im, x0, x1, vao, junta=230, folga=70):
    """Leva ao chao um pe desenhado mais alto (perspectiva do desenho): estica so a canela, entre a junta e o tornozelo; o pe desce inteiro. vao < 0 sobe."""
    H, W = im.shape[:2]; m = im[..., 3] > 128; b = np.nonzero(m.any(1))[0].max() + 1; pe = b - max(vao, 0); topo = pe - junta; fim = pe - 60
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); lado = np.clip(np.minimum(xx - (x0 - folga), (x1 + folga) - xx) / folga, 0, 1); lado = lado * lado * (3 - 2 * lado)
    Y = np.where(yy < topo, yy, np.where(yy < fim + vao, topo + (yy - topo) * (fim - topo) / (fim + vao - topo), yy - vao)); Y = yy + (Y - yy) * lado
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; o = cv2.remap(pm, xx, Y.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); al = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / al, 0, 255); return o

def deforma(im, piv, shear=0., sx=1., sy=1., rot=0., resp=0., pernas=1., alt=450., sobe=0.):
    """shear inclina (px no topo), sx/sy escala pelo pe, resp levanta so o tronco (respiracao)."""
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    px, py = piv; X, Y = xx - px, yy - py + sobe
    if rot: r = np.deg2rad(rot); cy = -190; c, s = np.cos(r), np.sin(r); X, Y = c * X + s * (Y - cy), -s * X + c * (Y - cy) + cy
    k = np.clip(-Y / alt, 0, 1.3); X = X - shear * k ** 1.3; X = X / sx; Y = Y / sy
    if resp: Y = Y + resp * np.clip((k - .28) / .4, 0, 1)
    if pernas != 1: X = X / (1 + (pernas - 1) * np.clip(1 + Y / (.45 * alt), 0, 1))
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255
    o = cv2.remap(pm, (X + px).astype(np.float32), (Y + py).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); al = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / al, 0, 255); return o

def reduz(im, piv, esc, cel, pcel):
    """Reduz por area para a celula do jogo com o pivo no lugar certo."""
    w, h = cel; M = np.float32([[esc, 0, pcel[0] - piv[0] * esc], [0, esc, pcel[1] - piv[1] * esc]]); S = 4
    pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; k = max(1, int(1 / esc / S)); pm = cv2.blur(pm, (k, k)) if k > 1 else pm
    g = cv2.warpAffine(pm, M * S + np.float32([[0, 0, 0], [0, 0, 0]]), (w * S, h * S), flags=cv2.INTER_LINEAR); g = cv2.resize(g, (w, h), interpolation=cv2.INTER_AREA)
    al = g[..., 3:] / 255; g[..., :3] = np.clip(g[..., :3] / np.maximum(al, .02), 0, 255); return g

def realca(g):
    b = cv2.GaussianBlur(g[..., :3], (0, 0), 1.0); g[..., :3] = np.clip(g[..., :3] + .55 * (g[..., :3] - b), 0, 255); return g

def paleta(qs, n=48):
    px = np.concatenate([q[q[..., 3] > 128][:, :3] for q in qs]).astype(np.float32); rng = np.random.default_rng(1); px = px[rng.choice(len(px), min(60000, len(px)), False)]
    _, _, c = cv2.kmeans(px, n, None, (3, 30, .5), 2, cv2.KMEANS_PP_CENTERS); return c

def aplica(q, pal, duro=True):
    h, w = q.shape[:2]; o = np.zeros((h * w, 3), np.float32); v = q[..., 3].reshape(-1) > 0; k = np.sqrt(np.float32([.3, .59, .11])); f = q[..., :3].reshape(-1, 3)[v].astype(np.float32) * k; p = pal.astype(np.float32) * k
    if len(f): o[v] = pal[((p ** 2).sum(1) - 2 * f @ p.T).argmin(1)]
    o = o.reshape(h, w, 3)
    a = np.where(q[..., 3] > 120, 255, 0) if duro else np.clip(q[..., 3], 0, 255); return np.dstack([o, a]).astype(np.uint8)

def atlas(nome, quadros, anims, cel, piv, col=10):
    lin = -(-len(quadros) // col); W = np.zeros((lin * cel[1], col * cel[0], 4), np.uint8)
    for i, q in enumerate(quadros): y, x = i // col * cel[1], i % col * cel[0]; W[y:y + cel[1], x:x + cel[0]] = q
    d = UIRA / 'assets/spritesheets'; Image.fromarray(W).save(d / f'{nome}.png')
    (d / f'{nome}.json').write_text(json.dumps(dict(id=nome, celula=cel, pivo=piv, colunas=col, versao=1, origem='folhas do autor + FLUX.2 klein local', anims=anims), ensure_ascii=False), 'utf8')
    print(nome, len(quadros), 'quadros', W.shape)
