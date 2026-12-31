"""Retrato do Boitata para a caixa de conversa: a mesma cabeca e o mesmo corpo da luta, no enquadramento dos outros retratos."""
import cv2, numpy as np
from PIL import Image
from ia import SAI, UIRA
T = 768
def abre(n):
    im = np.array(Image.open(SAI / f'boitata/{n}.png').convert('RGB')).astype(np.float32); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    f = (b > r + 90) & (b > g + 70) & (b > 175) & (r < 70); a = 1 - cv2.dilate(f.astype(np.uint8), np.ones((3, 3), np.uint8)); im[..., 2] = np.minimum(b, np.maximum(r, g))
    q, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8); a[l != 1 + st[1:, 4].argmax()] = 0; return im, a.astype(np.float32)
def poe(base, im, a): a = a[..., None]; base[:] = base * (1 - a) + im * a
yy, xx = np.mgrid[0:T, 0:T].astype(np.float32)
fundo = np.float32([44, 56, 68]) + 14 * np.clip(1 - np.hypot(xx - 384, yy - 330) / 460, 0, 1)[..., None]
im, a = abre('r_fechada_s1'); a[:, 640:] = 0      # corpo: a faixa vira um arco que sobe atras da cabeca e desce pela frente
def arco(cx, cy, R, K, meio, luz, de=0, crista=True):      # a faixa enrolada em volta de (cx, cy), com a barriga para dentro
    ang = np.arctan2(xx - cx, cy - yy) - meio; mx = (330 + (ang + np.pi) % (2 * np.pi) * R / K - np.pi * R / K).astype(np.float32); my = (374 - (np.hypot(xx - cx, yy - cy) - R) / K).astype(np.float32)
    poe(fundo, cv2.remap(im, mx, my, cv2.INTER_LINEAR) * luz, cv2.remap(a, mx, my, cv2.INTER_LINEAR) * (yy > de) * (crista | (my > 296)))
arco(384, 860, 380, 2.0, 0, .6); arco(1010, 700, 600, 2.1, -np.pi / 2, .9, 480, False)      # volta de tras e pescoco
im, a = abre('v_meio_s2'); ys, xs = np.nonzero(a); e = 640 / (ys.max() - ys.min()); M = np.float32([[e, 0, 400 - e * (xs.min() + xs.max()) / 2], [0, e, 40 - e * ys.min()]])
s = cv2.warpAffine(a, M, (T, T)); poe(fundo, fundo * .45, np.clip(cv2.GaussianBlur(np.roll(s, (14, -8), (0, 1)), (0, 0), 9), 0, 1)); poe(fundo, cv2.warpAffine(im, M, (T, T)), s)
Image.fromarray(fundo.clip(0, 255).astype(np.uint8)).resize((128, 128), 3).save(UIRA / 'assets/ui/retrato_boitata.png')
