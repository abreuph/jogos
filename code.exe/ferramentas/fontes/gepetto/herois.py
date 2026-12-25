"""Passa o acabamento unico nos herois, agentes, moto e objetos. Le herois_antes/ (originais) e grava em jogo-ph/assets."""
import json, re, sys
from padrao import *
A = Path.home() / 'GamePH/DevGamer/jogo-ph/assets'; V = AQUI / 'herois_antes'
t = (V / 'sprites.js').read_text(encoding='utf8'); m = re.search(r'SPRITES\s*=\s*', t); S, fim = json.JSONDecoder().raw_decode(t[m.end():])
def scale2x(a):
    p = np.pad(a.astype(int), ((1, 1), (1, 1), (0, 0)), 'edge'); p[p[..., 3] == 0] = (0, 0, 0, 0); u, d, l, r, c = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:], p[1:-1, 1:-1]; q = lambda x, y: (x == y).all(-1, keepdims=True); o = np.repeat(np.repeat(c, 2, 0), 2, 1)
    o[::2, ::2] = np.where(q(l, u) & ~q(l, d) & ~q(u, r), u, c); o[::2, 1::2] = np.where(q(u, r) & ~q(u, l) & ~q(r, d), r, c); o[1::2, ::2] = np.where(q(d, l) & ~q(d, r) & ~q(l, u), l, c); o[1::2, 1::2] = np.where(q(r, d) & ~q(r, u) & ~q(d, l), r, c); return o.astype(np.uint8)
for n in ('ph', 'gabriel', 'cassio', 'breno', 'agente', 'moto', 'obj'):
    a = np.array(Image.open(V / f'{n}.png').convert('RGBA')); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; s = S[n]
    if s.get('e', 1) == 1: a = scale2x(a); s['e'] = 2
    w, h = s['w'] * 2, s['h'] * 2; o = np.zeros_like(a)
    for y in range(0, a.shape[0], h):
        for x in range(0, a.shape[1], w): q = np.pad(a[y:y + h, x:x + w], ((3, 3), (3, 3), (0, 0))); o[y:y + h, x:x + w] = acaba(q, bloco=n in ('ph', 'gabriel'), chapa=n in ('ph', 'gabriel', 'cassio', 'breno'))[3:-3, 3:-3] if q[..., 3].any() else 0
    Image.fromarray(o).save(A / f'{n}.png', optimize=True); print(n, len(np.unique(o[o[..., 3] > 0][:, :3], axis=0)), 'cores')
for n in ('sucata', 'lamina', 'bruto', 'raptor', 'artilheiro', 'escorpiao', 'vigia', 'colosso'): S.pop(n, None)      # inimigos antigos, fora do jogo
(A / 'sprites.js').write_text(t[:m.end()] + json.dumps(S) + t[m.end() + fim:], encoding='utf8')
