"""Cambalhota do Uira: o corpo gira apoiado no chao e a lanca segue firme na horizontal, sem furar o piso."""
from pixel import *
from corrida import gira, sobre
ESCALA = .62
LANCA = ((60, 615), (590, 259), (815, 108))      # cabo, base da lamina, ponta no desenho rola1
def _lanca():
    im = recorta(SAI / 'uira/rola1_s1.png'); (a, b, c) = [np.float32(p) for p in LANCA]; u = (c - a) / np.linalg.norm(c - a); v = np.float32([-u[1], u[0]])
    m = np.zeros(im.shape[:2], np.uint8)
    for p, q, g in ((a - u * 14, b, 13), (b - u * 60, c + u * 20, 46)): cv2.fillPoly(m, [np.int32([p + v * g, q + v * g, q - v * g, p - v * g])], 255)
    im[..., 3] = np.minimum(im[..., 3], m); return im, tuple((a + (c - a) * .42).tolist()), float(np.degrees(np.arctan2(-u[1], u[0])))
def quadros(giros=(0, 62, 124, 186, 248, 310)):
    corpo = recorta(SAI / 'uira/rola2_s1.png'); lan, meio, ang = _lanca(); F = 260; pad = lambda a: np.pad(a, ((F, F), (F, F), (0, 0))); corpo, lan = pad(corpo), pad(lan); meio = (meio[0] + F, meio[1] + F)
    ys, xs = np.nonzero(corpo[..., 3] > 128); cen = (float(xs.min() + xs.max()) / 2 + 20, float(ys.min() + ys.max()) / 2); chao = cen[1] + 215; out = []
    for g in giros:
        q = gira(corpo, cen, -g, cen); y = np.nonzero((q[..., 3] > 128).sum(1) > 14)[0].max(); q = np.roll(q, int(chao - y), 0)
        l = gira(lan, meio, -ang + 5 * np.sin(np.radians(g)), (cen[0], cen[1] + 10)); q = sobre(q, l)
        a = np.maximum(q[..., 3:], 1) / 255; q[..., :3] = np.clip(q[..., :3] / a, 0, 255); out.append(q.astype(np.float32))
    return out, (cen[0], chao + 1)
