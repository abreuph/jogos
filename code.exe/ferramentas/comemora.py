"""Desenha as comemoracoes de depois do chefe: uma folha festa_<heroi>.png para cada um e assets/festa.js.
Usa o mesmo corpo articulado que ja anima cada heroi (recortado do proprio desenho): so as poses sao novas.
Uso: python comemora.py [pasta pixel_chars] [heroi ...]      (um processo por heroi, em paralelo)"""
import importlib, json, math, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
AQ = Path(__file__).resolve().parent; A = AQ.parent / 'assets'; PC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Repositorio Clone/pixel_chars'
S = lambda k, n=8, f=0: math.sin((k / n + f) * 2 * math.pi); C = lambda k, n=8, f=0: math.cos((k / n + f) * 2 * math.pi)
HER = ('ph', 'gabriel', 'cassio', 'breno', 'dino', 'gustavo')

def pecas(fim):
    """o corpo do PH e o do Gabriel, sem gravar nada em assets"""
    sys.path.insert(0, str(AQ)); f = (AQ / 'gerar_personagens.py').read_text(encoding='utf8'); g = {'__file__': str(AQ / 'gerar_personagens.py'), '__name__': 'pecas'}; exec(compile(f[:f.index("guarda = dict(")], 'corpo', 'exec'), g)
    if fim: exec(compile(f[f.index("gbase = Image.open"):f.index("_t = ganims(True)")], 'gabriel', 'exec'), g)
    return g

def faz_ph():
    """gol: desliza de joelhos, vibra com os punhos e sai pulando com o soco no ar"""
    g = pecas(False); ph = g['ph']
    desliza = [ph(hip=(-1, -12 + k * .5), sho=(-9, -26 + k * .5), hf=(-25, -38 - k * 2), hb=(10, -44 - k * 2), ff=(-15, -1), fb=(-12, 0), af=1.3, ab=1.3, cot=1, cotb=1, head=(-1, 0), olha=8) for k in (0, 1)]
    vibra = []
    for k in range(6): u = (0, .5, 1, 1, .6, .2)[k]; vibra.append(ph(hip=(0, -12 - u), sho=(1 - 4 * u, -27 - 2 * u), hf=(9 - 26 * u, -27 - 17 * u), hb=(14 + 1 * u, -31 - 20 * u), ff=(-14, -1), fb=(-11, 0), af=1.3, ab=1.3, olha=10 * u, cot=1, cotb=1))
    sobe = [ph(hip=(-1, -14), sho=(2, -29), hf=(9, -20), hb=(12, -24), ff=(8, 0), fb=(-10, 0), ab=.6)]
    # um pulo inteiro: abaixa, estica, sobe, topo, cai, amortece
    P = [(0, -17, 3, -32, (-9, -26), (12, -30), 0), (1, -21, 2, -37, (-6, -34), (12, -38), 0), (1, -28, 1, -44, (3, -58), (9, -36), -5), (0, -34, -1, -50, (4, -68), (8, -42), -11), (0, -35, -2, -51, (3, -70), (8, -44), -12), (0, -31, -1, -47, (4, -64), (9, -42), -8), (0, -24, 1, -40, (8, -52), (11, -36), -2), (0, -18, 2, -33, (6, -36), (12, -31), 0)]
    loop = [ph(hip=(a, b), sho=(c, d), hf=hb if hf[1] > -45 else (-11, hb[1] + 4), hb=(hf[0] + 9, hf[1]), ff=(6, z), fb=(-6, z - (4 if z < -4 else 0)), af=.3 if z < -4 else 0, ab=.7 if z < -4 else 0) for a, b, c, d, hf, hb, z in P]
    return dict(desliza=desliza, vibra=vibra, sobe=sobe, loop=loop), 114, 92, 55, 85, True

def faz_gabriel():
    """QA: joga o capacete, pega, veste e aprova com o joinha"""
    g = pecas(True); gab, W, H, OX, OY, epx, GSK = (g[n] for n in ('gab', 'W', 'H', 'OX', 'OY', 'epx', 'GSK'))
    G = lambda **k: gab(**{'ff': (-7, 0), 'fb': (7, 0), 'cap': None, **k})
    def dedo(x, y): return lambda cv: cv.limb((x + 1, y - 2), (x + 1, y - 6), 1.5, 1.3, GSK)
    an = dict(joga=[G(hip=(0, -19), sho=(1, -35), hf=(13, -22), hb=(12, -28), cap='mao'), G(hip=(0, -21), sho=(0, -37), hf=(15, -33), hb=(11, -30), cap='mao'), G(hip=(0, -23), sho=(-1, -39), hf=(10, -56), hb=(10, -30), cot=1)],
        espera=[G(hip=(0, -21), sho=(-1, -37), hf=(17, -40 - k * 2), hb=(21, -45 - k * 2), head=(-1, 0)) for k in (0, 1)],
        pega=[G(hip=(0, -22), sho=(0, -38), hf=(4, -57), hb=(10, -34), cot=1, cap='mao'), G(hip=(0, -18), sho=(1, -34), hf=(10, -42), hb=(12, -32), cap='mao')],
        veste=[G(hip=(0, -21), sho=(0, -37), hf=(9, -48), hb=(12, -46), cap='cabeca', head=(0, -4)), G(hip=(0, -19), sho=(0, -35), hf=(10, -40), hb=(12, -41), cap='cabeca')])
    # carimba com o pe e fica no joinha, balancando a cabeca e o corpo
    an['pisao'] = [G(hip=(-1, -23), sho=(-3, -39), hf=(-9, -26), hb=(9, -30), ff=(9, -13), fb=(-4, 0), cap='cabeca'), G(hip=(1, -19), sho=(3, -34), hf=(-8, -22), hb=(11, -24), ff=(10, 0), fb=(-6, 0), cap='cabeca')]
    loop = []
    for k in range(8):
        y = round(1.6 * abs(S(k, 8)) * 2) / 2; hx, hy = 17 + round(C(k)), -40 - round(3 * S(k)); loop.append(G(hip=(0, -21 + y), sho=(round(S(k)), -37 + y), hf=(hx, hy), hb=(5, -24 + y), ff=(-7, 0), fb=(8, -2 if k in (1, 2, 3) else 0), cap='cabeca', head=(round(S(k)), 1 if k % 4 in (1, 2) else 0), extra=dedo(hx, hy)))
    an['loop'] = loop; cv = g['Cv']
    def solto(a): c = cv(W, H, OX, OY); g['capacete'](c, (0, -12), a, 7.2); return c.img()
    an['capacete'] = [solto(k * math.pi / 4) for k in range(8)]; k, e = 1.1, 2; w2, h2, ox, oy = math.ceil(W * k) + 1, math.ceil(H * k) + 1, math.ceil(OX * k), math.ceil(OY * k)
    X, Y = [np.floor((((np.arange(t * e) + .5) / e - q) / k + q0) * 4).astype(int) for t, q, q0 in ((w2, ox, OX), (h2, oy, OY))]
    def estica(im): a = np.array(im); a[a[..., 3] == 0] = 0; a = epx(epx(a)); r = a[np.clip(Y, 0, H * 4 - 1)][:, np.clip(X, 0, W * 4 - 1)].copy(); r[(Y < 0) | (Y >= H * 4)] = 0; r[:, (X < 0) | (X >= W * 4)] = 0; return Image.fromarray(r)
    return {n: [estica(i) for i in l] for n, l in an.items()}, w2, h2, ox, oy, True

def faz_cassio():
    """gira o Mac na ponta do dedo, joga para o alto, da uma volta e pega de novo"""
    sys.path.insert(0, str(PC / 'adidas_macbook')); M = importlib.import_module('animar_cassio'); cas = M.cas
    def roda(a):
        def f(cv, m):
            w = 17 * math.cos(a); y = m[1] - 9
            if abs(w) < 4: cv.limb((m[0], y - 5), (m[0], y + 5), 1.1, 1.1, M.MAC)
            else: s = 1 if w > 0 else -1; M.macf(cv, (m[0] - w / 2, y), 0 if s > 0 else math.pi, abs(w), 12)
        return f
    loop = [cas(hip=(.8 * S(k), -24.6 + abs(S(k))), sho=(-1 + 1.4 * S(k), -40.4 + abs(S(k))), hf=(-7, -26), hb=(15, -54 + abs(S(k))), ff=(-6, 0), fb=(7, -2.4 if k in (1, 2, 3) else 0), cot=1, cotb=1, head=(.6 * S(k), .4 * abs(S(k))), macb=roda(k * math.pi / 4)) for k in range(8)]
    joga = [cas(hip=(0, -21), sho=(1, -36), hf=(12, -34), hb=(9, -28), ff=(-7, 0), fb=(8, 0), mac=roda(.4)), cas(hip=(0, -26), sho=(-1, -42), hf=(-8, -32), hb=(13, -59), ff=(-5, 0), fb=(6, 0), cot=1)]
    gira = [cas(hip=(0, -25), sho=(0, -41), hf=(-13, -44), hb=(14, -45), ff=(-4, 0), fb=(4, -3), cot=-1, cotb=1), cas(hip=(0, -25), sho=(0, -41), hf=(5, -30), hb=(7, -32), ff=(-2, 0), fb=(3, -4))]
    pega = [cas(hip=(0, -22), sho=(0, -37), hf=(-9, -36), hb=(15, -51), ff=(-8, 0), fb=(8, 0), macb=roda(0))]
    def solto(a): cv = M.Tela(); M.macf(cv, (-8.5 * math.cos(a), -14 - 8.5 * math.sin(a)), a, 17, 12); return cv.img()
    return dict(loop=loop, joga=joga, gira=gira, pega=pega, mac=[solto(k * math.pi / 4) for k in range(8)]), M.W, M.H, M.OX, M.OY, False

def faz_breno():
    """os agentes jogam ele para o alto; no chao, danca com os bracos para cima"""
    sys.path.insert(0, str(PC / 'breno')); M = importlib.import_module('animar_breno'); b = M.bre
    ar = [M.A.rot(b(bf=(-60 + 30 * S(k, 4), 20), bb=(105 - 25 * S(k, 4), 20), ff=(-4 + 5 * S(k, 4), -1 - 2 * abs(S(k, 4))), fb=(5 - 5 * S(k, 4), -2 * abs(C(k, 4))), af=RAD(10), ab=RAD(-10)), 84 + 6 * C(k, 4), 0) for k in range(4)]
    loop = [b(y=1.6 * abs(S(k)), inc=6 * S(k), bf=(-152 - 14 * S(k), -16), bb=(142 - 14 * S(k), 16), ff=(-3.6, -3 * max(0, S(k))), fb=(4.4, -3 * max(0, -S(k))), cab=.6 * abs(S(k))) for k in range(8)]
    return {n: [M.verde(i) for i in l] for n, l in dict(ar=ar, loop=loop).items()}, M.W, M.H, M.OX, M.OY, False

def faz_dino():
    """dancinha de internet: passo para o lado, braco de onda, e no fim a selfie"""
    sys.path.insert(0, str(PC / 'dino')); M = importlib.import_module('animar_dino'); d = M.din
    loop = [d(y=1.8 * abs(S(k)), inc=7 * S(k), bf=(18 + 48 * C(k), 58 + 10 * C(k)), bb=(92 - 46 * C(k), 58 - 24 * C(k)), ff=(-3.6 - 1.6 * S(k), -4 * max(0, S(k))), fb=(4.6 - 1.6 * S(k), -4 * max(0, -S(k))), af=RAD(16 * max(0, S(k))), ab=RAD(16 * max(0, -S(k))), cab=.7 * abs(S(k))) for k in range(8)]
    giro = [d(y=1, bf=(80, 20), bb=(-70, 10), ff=(-1.6, 0), fb=(3, -4)), d(y=0, bf=(30, 90), bb=(20, 90), ff=(-1.2, 0), fb=(2, -5))]
    return dict(loop=loop, gira=giro), M.W, M.H, M.OX, M.OY, False
def faz_gustavo():
    """vibra no podio: pula com os dois bracos para o alto, como quem acabou de ganhar a prova"""
    sys.path.insert(0, str(PC / 'gustavo')); M = importlib.import_module('animar_gustavo'); d = M.gus; loop = []
    for k in range(8):
        u = (0, .3, 1, 1, .8, .3, 0, 0)[k]; b = (2.4, .4, -4, -6, -4, 0, 2.2, 2.8)[k]; pe = min(0, b) * 1.1      # abaixa, estica, sobe e amortece
        loop.append(d(y=b, bf=(-150 - 18 * u, -14), bb=(150 + 16 * u, 12), ff=(-3.4 - u, pe), fb=(4.2 + u * 1.4, pe - 2.4 * u), af=RAD(14 * u), ab=RAD(-10 * u), cab=-.4 * u))
    return dict(loop=loop), M.W, M.H, M.OX, M.OY, False
RAD = math.radians

def folha(n):
    sys.path.insert(0, str(AQ / 'fontes' / 'gepetto')); from padrao import acaba
    an, w, h, ox, oy, bloco = globals()['faz_' + n](); q = [i for l in an.values() for i in l]; cols = 8; E = 2; im = Image.new('RGBA', (cols * w * E, -(-len(q) // cols) * h * E)); idx = {}; k = 0
    for a, l in an.items():
        idx[a] = list(range(k, k + len(l)))
        for f in l: im.paste(Image.fromarray(acaba(np.pad(np.array(f), ((3, 3), (3, 3), (0, 0))), bloco=bloco, chapa=True)[3:-3, 3:-3]), (k % cols * w * E, k // cols * h * E)); k += 1
    im.save(A / f'festa_{n}.png', optimize=True); print('META' + json.dumps({f'festa_{n}': dict(w=w, h=h, ox=ox, oy=oy, e=E, cols=cols, anims=idx)}))
if __name__ == '__main__':
    if '--um' in sys.argv: folha(sys.argv[-1]); sys.exit()
    quer = sys.argv[2:] or HER; js = A / 'festa.js'; meta = json.loads(re.search(r'\{.*\}', js.read_text(encoding='utf8'), re.S)[0]) if js.exists() else {}
    ps = {n: subprocess.Popen([sys.executable, __file__, str(PC), '--um', n], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) for n in quer}
    for n, p in ps.items():
        o, e = p.communicate(); m = re.search(r'^META(.*)$', o, re.M)
        if m: meta |= json.loads(m[1]); print(n, 'ok')
        else: print(n, 'ERRO', e[-1500:])
    js.write_text('// gerado por ferramentas/comemora.py\nObject.assign(SPRITES, ' + json.dumps(meta) + ');\n', encoding='utf8')
