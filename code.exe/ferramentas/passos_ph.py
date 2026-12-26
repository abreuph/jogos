"""Acrescenta no fim da folha do PH os quadros do especial farmar aura, de frente para o jogador.
Os desenhos (fontes/ph_aura) foram feitos do proprio PH original visto de frente, por fontes/ph_aura/aura_ph.py; aqui o corpo fica travado (so os bracos mexem), eles sao reduzidos e recebem o acabamento dos herois.
Os quadros que ja existem nao mudam.  Uso: python passos_ph.py [previa.png]"""
import json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
AQ = Path(__file__).resolve().parent; F = AQ / 'fontes/ph_aura'; A = AQ.parent / 'assets'; sys.path.insert(0, str(AQ / 'fontes/gepetto'))
from padrao import acaba
E, W, H, OX, OY = 2, 114, 92, 55, 85; ALT = 60                     # tamanho da folha dele e altura em pontos do jogo
def abre(n):
    """tira o fundo verde, inclusive o que vazou no contorno"""
    a = np.array(Image.open(F / f'{n}.png').convert('RGB')).astype(int); f = np.median(a[:8].reshape(-1, 3), 0); vd = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); perto = ((np.abs(a - f).sum(2) < 110) | (vd > 60)).astype(np.uint8); _, l = cv2.connectedComponents(perto); q = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])); fora = np.isin(l, q[q > 0]) | (vd > 70)
    viz = cv2.dilate(fora.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; a[viz & ~fora & (vd > 8)] = (24, 14, 26); return np.dstack([a, np.where(fora, 0, 255)]).astype(np.uint8)
D = {n: abre(n) for n in ('q0', 'm0', 'q1', 'q2', 'carga', 'solta')}
ys, xs = np.nonzero(D['q1'][..., 3]); TOPO, CHAO, CX = ys.min(), ys.max() + 1, (xs.min() + xs.max()) / 2; PT = (CHAO - TOPO) / ALT      # pontos do desenho por ponto do jogo
def camisa(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (a[..., 3] > 0) & (g < 60) & (b < 70)
def listras():
    """as mesmas faixas da camisa em todos os quadros: a cor de cada linha sai do meio do peito"""
    y0, y1 = int(TOPO + (CHAO - TOPO) * .285), int(TOPO + (CHAO - TOPO) * .585); x0, x1 = int(CX - 98), int(CX + 98); cor = {}
    for y in range(y0, y1):
        c = np.concatenate([D[n][y, int(CX - 9):int(CX + 9)] for n in ('q1', 'q2')]); m = camisa(c[None])[0]; cor[y] = np.median(c[m][:, :3], 0) if m.sum() > 6 else None
    ult = np.array((30, 19, 22))
    for y in range(y0, y1): ult = cor[y] if cor[y] is not None else ult; cor[y] = ult
    for n in ('q0', 'm0'):
        a = D[n]; pele = ((a[..., 0] > 170) & (a[..., 1] > 90)).astype(np.uint8); perto = cv2.dilate(pele, np.ones((23, 23), np.uint8)) > 0; m = camisa(a) & ~perto; m[:y0] = m[y1:] = False; m[:, :x0] = m[:, x1:] = False
        for y in range(y0, y1): a[y, m[y], :3] = cor[y]
    return cor
COR = listras()
PESC = int(TOPO + (CHAO - TOPO) * .272); QUAD = int(TOPO + (CHAO - TOPO) * .60)      # linhas do pescoco e do quadril
def parado(a, base):
    """so os bracos mudam: cabeca, pernas e pes vem sempre do mesmo desenho"""
    o = base.copy(); o[PESC:QUAD] = a[PESC:QUAD]; y1 = QUAD + int((CHAO - TOPO) * .11); q = a[QUAD:y1, :, :3].astype(int); mao = ((q[..., 0] > 150) & (q[..., 1] > 80) & (a[QUAD:y1, :, 3] > 0)).astype(np.uint8)      # a mao que desce na frente do short
    mao = cv2.dilate(mao, np.ones((15, 15), np.uint8)) > 0; o[QUAD:y1][mao] = a[QUAD:y1][mao]; return o
def reduz(a, dx=0, dy=0, chao=None):
    """cada ponto da folha recebe a cor mais comum do seu pedaco do desenho"""
    chao = CHAO if chao is None else chao; k = PT / E; o = np.zeros((H * E, W * E, 4), np.uint8); Y = lambda j: int(round(chao + (j - (OY + dy) * E) * k)); X = lambda i: int(round(CX + (i - (OX + dx) * E) * k))
    for j in range(H * E):
        y0, y1 = max(0, Y(j)), min(a.shape[0], Y(j + 1))
        if y1 <= y0: continue
        for i in range(W * E):
            x0, x1 = max(0, X(i)), min(a.shape[1], X(i + 1))
            if x1 <= x0: continue
            b = a[y0:y1, x0:x1].reshape(-1, 4); u = b[b[:, 3] > 0]
            if len(u) * 2 >= len(b): c = u[:, :3].astype(int); o[j, i] = (*u[np.abs(c - np.median(c, 0)).sum(1).argmin()][:3], 255)
    return o
def espelha(a):
    """o outro braco: vira o desenho e devolve o escudo da camisa para o lado certo"""
    s = int(round(2 * CX)) - (a.shape[1] - 1); v = np.roll(a[:, ::-1], s, 1).copy(); y0, y1, x0, x1 = 340, 440, 556, 646; e = np.zeros(a.shape[:2], bool)
    e[y0:y1, x0:x1] = a[y0:y1, x0:x1, :3].astype(int).sum(2) > 330; vira = lambda m: np.roll(m[:, ::-1], s, 1); apaga = vira(cv2.dilate(e.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0)
    for y in range(y0, y1): v[y, apaga[y], :3] = COR[y]
    m = e & camisa(v) | e & (np.abs(v[..., :3].astype(int) - np.array([COR.get(y, (0, 0, 0)) for y in range(a.shape[0])])[:, None]).sum(2) < 120); v[m] = a[m]; return v
def acende(q, cor, topo, pe):
    """olhos acesos: as lentes dos oculos viram luz"""
    y0, y1 = int((OY - ALT * topo) * E), int((OY - ALT * pe) * E); c = q[..., :3].astype(int); m = np.zeros(q.shape[:2], bool); m[y0:y1] = (q[y0:y1, :, 3] > 0) & (c[y0:y1].min(2) > 165)
    y, x = np.nonzero(m[:, :OX * E]); xs = np.nonzero(q[y0:y1, :, 3].any(0))[0]; s = xs.min() + xs.max()      # a lente da direita e o espelho da esquerda
    if len(y): y, a, d = slice(y.min(), y.max() + 1), x.min(), x.max() + 1; q[y, a:d, :3] = q[y, s - d + 1:s - a + 1, :3] = cor
    return q
def fecha(q): return Image.fromarray(acaba(np.pad(q, ((3, 3), (3, 3), (0, 0))), chapa=True)[3:-3, 3:-3])
Q = {n: parado(D[n], D['q1']) for n in ('q0', 'm0', 'q1', 'q2')}; V = {n: parado(espelha(D[n]), D['q1']) for n in ('q0', 'm0', 'q1')}
CICLO = [Q['q0'], Q['m0'], Q['q1'], Q['q2'], V['q1'], V['m0'], V['q0'], V['m0'], V['q1'], Q['q2'], Q['q1'], Q['m0']]      # um braco sobe enquanto o outro desce, e volta
fim = lambda n: int(np.nonzero((D[n][..., 3] > 0).sum(1) > 3)[0].max() + 1); OURO, VERM, BR = (255, 214, 80), (255, 60, 40), (255, 255, 255)
novos = dict(aura=[reduz(a) for a in CICLO],
    carga=[acende(reduz(D['carga'], dx, dy, fim('carga')), c, .83, .745) for dx, dy, c in ((0, 0, OURO), (.5, 0, VERM), (0, 0, BR), (-.5, 0, VERM))],
    solta=[acende(reduz(D['solta'], dx, dy, fim('solta')), c, .885, .80) for dx, dy, c in ((0, 0, BR), (.5, 0, OURO), (0, 0, BR), (-.5, 0, OURO))])
t = (A / 'sprites.js').read_text(encoding='utf8'); m = re.search(r'SPRITES\s*=\s*', t); S, z = json.JSONDecoder().raw_decode(t[m.end():]); s = S['ph']
for n in (*novos, 'jamal', 'pose', 'raio'): s['anims'].pop(n, None)
WW, HH = W * E, H * E; i = max(max(l) for l in s['anims'].values()) + 1; c = s['cols']; tot = i + sum(map(len, novos.values())); velha = Image.open(A / 'ph.png').convert('RGBA'); f = Image.new('RGBA', (c * WW, -(-tot // c) * HH))
for k in range(i): cx = (k % c * WW, k // c * HH, k % c * WW + WW, k // c * HH + HH); f.paste(velha.crop(cx), cx[:2])
v = Image.new('RGBA', (8 * 260, 3 * 330), (96, 104, 130, 255)); j = 0
for n, l in novos.items():
    s['anims'][n] = list(range(i, i + len(l)))
    for q in l: q = fecha(q); f.paste(q, (i % c * WW, i // c * HH)); i += 1; r = q.crop((45, 24, 175, 184)).resize((260, 320), 0); v.alpha_composite(r, (j % 8 * 260, j // 8 * 330)); j += 1
f.save(A / 'ph.png', optimize=True); (A / 'sprites.js').write_text(t[:m.end()] + json.dumps(S) + t[m.end() + z:], encoding='utf8'); print('quadros', i, f.size)
if len(sys.argv) > 1: v.save(sys.argv[1])
