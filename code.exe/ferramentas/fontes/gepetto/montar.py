"""Junta os desenhos do Gepetto em folhas para o jogo: python montar.py [nome ...]  -> out/<nome>.png e .json"""
import json, math, sys
from concurrent.futures import ProcessPoolExecutor
from reduzir import *
from padrao import acaba
from lista import M, POSES
from ajustes import ESCALA, SEED, TROCA, EIXO
from pathlib import Path
cv2.setNumThreads(1); AQUI = Path(__file__).resolve().parent; IA = AQUI / 'raw/ia'; SAI = AQUI / 'out'; E, SUB = 2, 4
ALT = dict(gigas=114, juggernaut=118, samurai=112, aracne=104, overlord=144, leviata=138, cranio=124)
VOA = {'maestro', 'piranhao', 'cranio', 'olho', 'quadri', 'drone', 'jato', 'feiticeira', 'orbital', 'harpia', 'piranha', 'arara', 'oraculo', 'wisp', 'glitch', 'fantasma', 'aurora'}
FICHAS = {v[0]: v for v in M.values()}; FINAL = dict(aurora=66, costas_ph=68, costas_gabriel=82, costas_cassio=82, costas_breno=68, mesa_ph=60, mesa_gabriel=66, mesa_cassio=66, mesa_breno=60, mesa_vazia=50); FICHAS.update({n: (n, '', a, '', '', '') for n, a in FINAL.items()})      # final.py desenha estes
def tom(a): c = (a[..., :3] / 255.) ** .95; l = c.mean(-1, keepdims=True); c = np.clip(l + (c - l) * 1.16, 0, 1); c = np.clip((c - .5) * 1.05 + .5, 0, 1); o = a.copy(); o[..., :3] = (c * 255).astype(np.uint8); return o
CLARO = {'serrador': .5}      # desenho escuro demais para a rua: clareia os tons medios, o contorno fica
def clareia(a, g): o = a.copy(); c = a[..., :3] / 255.; o[..., :3] = np.where(a[..., :3].astype(int).sum(-1, keepdims=True) > 75, 255 * c ** g, a[..., :3]).astype(np.uint8); return o
def sem_halo(a): o = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); o[(g > r - 6) & (g > 130) & (r + g + b < 735), 3] = 0; return o      # brilho roxo misturado com o fundo verde
def azul(a): o = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = (b > 205) & (b > g + 60) & (b > r + 60); o[m, :3] = (a[m, :3] * .84).astype(np.uint8); return o      # azul vivo virava roxo na paleta
def tom_igual(a, b): f = lambda c: (c[..., 3] > 0) & (c[..., 1].astype(int) > c[..., 0].astype(int) + 14) & (c[..., 1].astype(int) > c[..., 2].astype(int) + 14); m, n = f(a), f(b); o = a.astype(float); x, y = o[m][:, :3], b[n][:, :3].astype(float); o[m, :3] = (x - x.mean(0)) * np.minimum(1.4, y.std(0) / x.std(0)) + y.mean(0); return o.clip(0, 255).astype(np.uint8)      # poses da mesma cor do desenho base
def sem_rosa(a): o = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > g + 14) & (b > g + 14) & (r > 150) & (a[..., 3] > 0); o[m, :3] = np.stack([g[m] + (255 - g[m]) * .7, 200 + g[m] * .2, 120 + g[m] * .4], -1).clip(0, 255).astype(np.uint8); return o      # o fundo magenta vazava no brilho do nucleo
class Boneco:
    def __init__(s, nome):
        s.nome, s.im = nome, {}; s.chefe = nome in ALT; alt = ALT[nome] if s.chefe else FICHAS[nome][2]; b = tom(recorta(IA / f"b_{nome}_{SEED.get((nome, 'base'), 1)}.png")); x0, y0, x1, y1 = caixa(b); s.k = (y1 - y0) / (alt * E); s.im['base'] = (b, s.k)
        kp = s.k * (int(768 * .84) if s.chefe else int(672 * .8)) / b.shape[0]
        for p in sorted({q.stem.rsplit('_', 1)[0][len(nome) + 3:] for q in IA.glob(f'p_{nome}_*.png')}):
            if (nome, p) in TROCA: continue
            f = IA / f'p_{nome}_{p}_{SEED.get((nome, p), 1)}.png'
            if f.exists(): s.im[p] = (tom(recorta(f)), kp * ESCALA.get((nome, p), 1))
        if nome == 'viuva': s.im = {p: (sem_halo(a), k) for p, (a, k) in s.im.items()}
        if nome == 'leviata': s.im = {p: (sem_rosa(a), k) for p, (a, k) in s.im.items()}
        if nome == 'jato': s.im = {p: (azul(a), k) for p, (a, k) in s.im.items()}
        if nome == 'serpente': s.im = {p: (tom_igual(a, b), k) for p, (a, k) in s.im.items()}
        if nome in CLARO: s.im = {p: (clareia(a, CLARO[nome]), k) for p, (a, k) in s.im.items()}
        s.pal = paleta([a for a, _ in s.im.values()], 64); s.voa = nome in VOA or nome == 'overlord'; s.cy = (caixa(b)[1] + y1) / 2 / s.k / E
        s.qs, s.an = [], {}
    def tem(s, p): return p in s.im
    def quadro(s, p='base', ang=0, dx=0, dy=0, resp=0, onda=None, deita=False, meio=False):
        """ang em graus (positivo = cai para a frente); resp desce o peito 1 ponto; onda = funcao de deslocamento por linha"""
        a, k = s.im[p if p in s.im else 'base']; al = a[..., 3] > 0; ys, xs = np.nonzero(al); x0, y0, x1, y1 = caixa(a); cx = EIXO.get((s.nome, p)); h = y1 - y0
        if cx is None: pes = xs[ys > y1 - h * .3]; cx = np.median(xs) * .5 + (pes.min() + pes.max()) / 2 * .5 if not s.voa else np.median(xs)
        else: cx = x0 + (x1 - x0) * cx
        W, H, OX, OY = 220 if s.chefe else 150, 206 if s.chefe else 164, 110 if s.chefe else 75, 170 if s.chefe else 138; ex = 50 if s.nome == 'leviata' else 0; H, OY = H + ex, OY + ex; f = SUB / k; w, hh = W * 2 * E * SUB // 1, H * E * SUB
        cyc = (y0 + y1) / 2; t = math.radians(ang); c, sn = math.cos(t) * f, math.sin(t) * f; W = W * 2; OX = OX * 2
        px, py = (cx, cyc) if (ang or meio) else (cx, y1); m = np.array([[c, -sn, 0], [sn, c, 0]], float); qx = OX * E * SUB; qy = (OY * E * SUB if not (ang or meio) else (OY * E - (h / 2) / k) * SUB)
        if s.voa and p not in ('base', 'joelho'): b, kb = s.im['base']; bb = caixa(b); qy = (OY * E - ((bb[3] - bb[1]) / 2) / kb) * SUB; py = np.median(ys)
        m[:, 2] = (qx - m[0, 0] * px - m[0, 1] * py, qy - m[1, 0] * px - m[1, 1] * py); g = cv2.warpAffine(a, m, (W * E * SUB, H * E * SUB), flags=cv2.INTER_NEAREST, borderValue=(0, 0, 0, 0))
        if deita: yy = np.nonzero(g[..., 3])[0].max(); g = np.roll(g, OY * E * SUB - 1 - yy, 0)
        yy, xx = np.nonzero(g[..., 3]); Y0, Y1, X0, X1 = max(0, yy.min() // SUB - 3), min(H * E, yy.max() // SUB + 4), max(0, xx.min() // SUB - 3), min(W * E, xx.max() // SUB + 4)      # so o pedaco com desenho
        r = np.zeros((H * E, W * E, 4), np.uint8); r[Y0:Y1, X0:X1] = acaba(reduz(g[Y0 * SUB:Y1 * SUB, X0 * SUB:X1 * SUB], X1 - X0, Y1 - Y0, s.pal), linhas=True)
        if resp: yy = np.nonzero(r[..., 3])[0]; l = int(yy.min() + (yy.max() - yy.min()) * .52); r[1:l] = r[0:l - 1].copy()
        if onda:
            for y in range(r.shape[0]): r[y] = np.roll(r[y], int(round(onda(OY * E - y))), 0)
        if dx or dy: r = np.roll(r, (int(dy), int(dx)), (0, 1))
        return r
    def anim(s, n, *q):
        s.an[n] = []
        for f in q:
            i = next((i for i, o in enumerate(s.qs) if np.array_equal(o, f)), None)
            if i is None: i = len(s.qs); s.qs.append(f)
            s.an[n].append(i)
    def grava(s):
        u = np.max([q[..., 3] for q in s.qs], 0); ys, xs = np.nonzero(u); W, H, _ = s.qs[0].shape[1], s.qs[0].shape[0], 0; OX, OY = (220, 220 if s.nome == 'leviata' else 170) if s.chefe else (150, 138)
        x0, x1, y0, y1 = xs.min() // 2 - 1, xs.max() // 2 + 2, ys.min() // 2 - 1, min(H // E, max(ys.max() // 2 + 2, OY + 2)); w, h = int(x1 - x0), int(y1 - y0); assert x0 >= 0 and y0 >= 0, s.nome; n = len(s.qs); cols = min(n, max(1, 4000 // (w * E))); f = np.zeros((math.ceil(n / cols) * h * E, cols * w * E, 4), np.uint8)
        for i, q in enumerate(s.qs): f[i // cols * h * E:(i // cols + 1) * h * E, i % cols * w * E:(i % cols + 1) * w * E] = q[y0 * E:y1 * E, x0 * E:x1 * E]
        boca = {}
        for a, l in s.an.items():
            m = s.qs[l[-1]][..., 3] > 0; xx = np.nonzero(m.any(0))[0].max(); yy = np.nonzero(m[:, xx - 3:xx + 1].any(1))[0]; boca[a] = [int((xx + 1) / E - OX), int(OY - yy.mean() / E)]
        SAI.mkdir(exist_ok=True); Image.fromarray(f).save(SAI / f'{s.nome}.png', optimize=True); (SAI / f'{s.nome}.json').write_text(json.dumps(dict(w=w, h=h, ox=int(OX - x0), oy=int(OY - y0), cols=cols, e=E, anims=s.an, boca=boca))); print(s.nome, w, h, n, [len(p) for p in (s.pal,)], 'falta: ' + ','.join(p for p in falta(s.nome) if p not in s.im and (s.nome, p) not in TROCA), flush=True)
def falta(nome):
    if nome in ALT: return list(POSES[nome])
    _, _, _, j, p, a = FICHAS[nome]; return {'pe': ['anda_a', 'anda_b', 'dor'], 'quad': ['anda_a', 'anda_b'], 'aranha': ['anda_a']}.get(j, []) + (['prepara'] if p else []) + (['ataca'] if a else [])
def monstro(nome):
    b = Boneco(nome); q = b.quadro; j, pre, atq = FICHAS[nome][3:]; base = q(); b.anim('idle', base, base, q(resp=1), q(resp=1)); sw = lambda f: [q(onda=lambda y, i=i: math.sin(i * math.pi / 2 + y * f) * 2.2 * min(1, y / 40)) for i in range(4)]
    if j == 'pe': A, B = q('anda_a'), q('anda_b'); b.anim('walk', A, B, base, B) if b.tem('anda_a') else b.anim('walk', base, B)
    elif j == 'quad': b.anim('walk', q('anda_a'), base, q('anda_b'), base)
    elif nome == 'lustre': b.anim('walk', q(ang=4), q(dy=-1), q(ang=-4), q(dy=-1))
    elif j == 'aranha': b.anim('walk', q('anda_a'), base, q('anda_a', dy=-1), q(dy=-1))
    elif nome == 'esfera': b.anim('walk', *[q(ang=i * 45) for i in range(8)])
    elif nome in ('harpia', 'arara'): b.anim('walk', q('prepara'), base, q(dy=1), base)
    elif nome in ('sucuri', 'serpente'): b.anim('walk', *sw(.09))
    elif b.voa: b.anim('walk', q(ang=5), q(ang=5), q(ang=7, dy=1), q(ang=7, dy=1))
    else: b.anim('walk', base, q(dy=-1))
    P, A = 'prepara' if b.tem('prepara') else 'base', 'ataca' if b.tem('ataca') else 'base'
    b.anim('prepara', q(P, ang=0 if P != 'base' else -6, dy=0) if b.voa or P != 'base' else q(dx=-2, resp=1))
    if nome in ('esfera', 'tatu'): b.anim('ataca', *[q(A, ang=i * 45) for i in range(8)])
    elif A == 'base': b.anim('ataca', q(dx=-2), base) if nome not in ('drone',) else b.anim('ataca', q(ang=24))
    elif 'firing' in atq: b.anim('ataca', q(A), q(P, dx=-2))
    else: b.anim('ataca', q(A))
    D = 'dor' if b.tem('dor') else 'base'; b.anim('dor', q(D) if D == 'dor' else q(ang=-13, deita=not b.voa)); gira = 90 if j == 'pe' or nome in ('feiticeira', 'orbital', 'oraculo', 'jato') else 170 if j else 40
    b.anim('voando', q(D, ang=-gira * .7)); b.anim('caido', q(D, ang=-gira, deita=True)); b.grava()
def chefe(nome):
    b = Boneco(nome); q = b.quadro; s = lambda p: [q(p), q(p, dy=-1)]; base = q(); r = q(resp=1); b.anim('idle', base, base, r, r) if nome != 'overlord' else b.anim('idle', base, q(dy=1))
    d2 = lambda *l: [x for x in l for _ in (0, 1)]; A, B = q('anda_a'), q('anda_b')
    if nome == 'gigas': b.anim('anda', *d2(A, B, base, B)); [b.anim(n, q(n)) for n in ('soco_a', 'soco_b', 'canhao', 'misseis')]
    if nome == 'samurai': b.anim('anda', *d2(A, B)); [b.anim(n, q(n)) for n in ('corte_a', 'corte_b', 'estocada', 'especial_a', 'especial_b')]; b.anim('onda', q('onda'), q('onda'))
    if nome == 'juggernaut': b.anim('anda', base, q(dy=-1)); [b.anim(n, *s(n)) for n in ('metralha', 'canhoes', 'atropela')]
    if nome == 'aracne': b.anim('anda', *d2(A, base, B, base)); b.anim('anda_b', B); b.anim('garra', q(dx=-3), q('garra')); b.anim('laser', *s('laser')); b.anim('broca', q('broca'), q('broca', dx=2)); b.anim('salto', q('salto'))
    if nome == 'overlord': b.anim('anda', q('voa'), q('voa', dy=1)); b.anim('voa', q('voa')); b.anim('raio', *s('raio')); b.anim('laminas', q('orbe'), q('laminas')); [b.anim(n, q(n)) for n in ('mergulho', 'orbe', 'joelho')]
    if nome == 'leviata': b.anim('anda', *d2(A, base, B, base)); b.anim('laser', *s('laser')); b.anim('maos', *s('maos')); [b.anim(n, q(n)) for n in ('espada_a', 'espada_b', 'foice_a', 'foice_b')]; b.anim('pisa', q('anda_a', ang=-17, deita=True)); b.anim('especial', *s('pisa'))
    if nome == 'cranio': b.anim('anda', base, q(dy=1), q(dy=2), q(dy=1)); b.anim('laser', *s('laser')); b.anim('fecha', *s('fecha')); b.anim('morde', q('morde'))
    if nome != 'leviata': b.anim('especial', *s('especial'))
    b.anim('dor', q('dor')); b.grava()
def do_final(nome):
    b = Boneco(nome); q = b.quadro; b.anim('idle', *([q()] if nome[:4] == 'mesa' else [q(), q(dy=1) if nome == 'aurora' else q(resp=1)]))
    if nome == 'aurora': [b.anim(p, q(p)) for p in ('estende', 'abre', 'sobe')]; [b.anim(p, q(p, deita=True), q(p, deita=True, resp=1)) for p in ('caida', 'fraca') if b.tem(p)]
    b.grava()
def um(n): return do_final(n) if n in FINAL else chefe(n) if n in ALT else monstro(n)
if __name__ == '__main__':
    with ProcessPoolExecutor(8) as ex: list(ex.map(um, sys.argv[1:] or [*ALT, *FICHAS]))
