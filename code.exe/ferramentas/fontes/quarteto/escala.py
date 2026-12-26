"""Mede a cabeca de cada pose contra o desenho oficial: quanto a pose saiu maior (>1) ou menor (<1). python escala.py quem"""
import sys
from animar import *
import cv2
q = sys.argv[1]; b = Boneco.__new__(Boneco); R = D.limpa(AQUI / 'raw' / f'ref_{q}.png'); c = poly(R, F[q]['cabeca']); ys, xs = np.nonzero(c[..., 3]); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def cinza(a): f = a[..., 3:] > 0; return cv2.cvtColor(np.where(f, a[..., :3], 128).astype(np.uint8), cv2.COLOR_RGB2GRAY)
S = 832 / 1088 / 2; t0 = cinza(c); nomes = sorted({n for l in POSES[q].values() for n, _ in l} | {'dor', 'pulo', 'caido', 'levanta', 'vitoria', 'ergue', 'preso'}); r = []
for n in nomes:
    i = Image.fromarray(D.limpa(AQUI / 'raw' / 'ia' / f'{q}_{n}_{ESCOLHA.get(q + "_" + n, 1)}.png')); m = (0, 1, 0); i = i.resize((i.width // 2, i.height // 2), Image.BILINEAR)
    for ang in (0, 12, -12, 24, -24, 40):
        g_ = cinza(np.array(i.rotate(ang, expand=True)))
        for k in np.arange(.72, 1.5, .04):
            t = cv2.resize(t0, None, fx=S * k, fy=S * k, interpolation=cv2.INTER_AREA); v = cv2.matchTemplate(g_, t, cv2.TM_CCOEFF_NORMED).max()
            if v > m[0]: m = (v, k, ang)
    r.append(f'{n} {m[1]:.2f} ({m[0]:.2f},{m[2]})')
print(q, ' | '.join(r))
