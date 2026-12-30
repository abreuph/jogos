"""Monta as folhas de animacao. python monta.py [personagem ...]
Cada quadro: (pose, duracao em 1/60 s, deformacoes). A deformacao da antecipacao, peso e acomodacao entre as poses-chave."""
import sys
from math import sin, cos, pi
from pixel import *
import boneco, pernas, pes_tras, rolamento
def Q(p, d, **k): return (p, d, k)
def respira(p, n=8, d=7, a=9, **k): return [Q(p, d, resp=a * (.5 - .5 * cos(2 * pi * i / n)), **k) for i in range(n)]
L = True; F = False
P = dict(
 uira=dict(esc=.19, cel=(290, 210), piv=(135, 188), fundo='magenta', ajuste={'var0b': 1.2, 'rola0': 1., 'morto': 1.}, anims=dict(
  parado=(L, respira('guarda')), cansado=(L, respira('guarda', 8, 5, 17, shear=26, sy=.96)),
  corre=(L, [('#c%d' % i, 2.3, {}) for i in range(12)]), anda=(L, [('#w%d' % i, 2.35, {}) for i in range(12)]),
  beira=(L, respira('calmo', 8, 7, 9)),      # em ponta de laje ou tabua: pes juntos, para nao pisar no vazio
  arranca=(F, [Q('guarda', 2, shear=22, sy=.97), Q('corre', 3, shear=16)]), freia=(F, [Q('w1', 4, shear=-26, sy=.97), Q('w1', 4, shear=-12), Q('guarda', 4, sy=.97)]),
  vira=(F, [Q('car0', 3, shear=-18, sy=.97), Q('car0', 3, shear=16)]), pousa=(F, [Q('aterra', 3, sy=.97), Q('car0', 3, sy=.97), Q('guarda', 4, sy=.97)]),
  leve1=(F, [Q('car0', 3, shear=-10), Q('est0b', 3, shear=-22, sx=.97), Q('est1b', 2, shear=22, sx=1.06), Q('est1b', 5, shear=8), Q('est1b', 4), Q('est0b', 4), Q('guarda', 9)]),
  leve2=(F, [Q('car0', 2, shear=-20), Q('var0b', 5), Q('est0b', 1, shear=20), Q('var1b', 2, shear=26, sx=1.04), Q('var1b', 6, shear=8), Q('var1', 6), Q('guarda', 9)]),
  leve3=(F, [Q('esm0', 5, sy=.96), Q('esm0', 6, shear=-26, sy=1.03), Q('esm1b', 2, sy=1.05, shear=16), Q('esm1b', 7, sy=.97), Q('esm1b', 8), Q('guarda', 12)]),
  pesado=(F, [Q('car0', 8, sy=.95, shear=-26), Q('est0b', 6, shear=-30, sx=.96), Q('est1b', 3, shear=34, sx=1.09), Q('est1b', 7, shear=14, sx=1.03), Q('est1b', 9), Q('est0b', 5), Q('guarda', 9)]),
  contra=(F, [Q('apara', 4), Q('est1b', 3, shear=34, sx=1.08), Q('est1b', 8, shear=12), Q('est0b', 5), Q('guarda', 8)]),
  carrega=(L, [Q('car0', 4, sy=.96, shear=-14), Q('car0', 4, sy=.945, shear=-18), Q('car0', 4, sy=.955, shear=-12)]),
  ar=(F, [Q('var0b', 5), Q('ar1', 3, shear=22, sx=1.05), Q('ar1', 6, shear=8), Q('ar1', 9)]),
  desce=(L, [Q('desce2', 6, rot=-30, sobe=70), Q('desce2', 3, rot=-37, sobe=78), Q('desce2', 3, rot=-37, sy=1.03, sobe=78)]),
  sobe=(L, [Q('sobe', 5), Q('sobe', 5, resp=8)]), apice=(F, [Q('sobe', 3, rot=8, sy=.97), Q('cai', 4, rot=-6, sy=.95, sobe=16), Q('cai', 8, sy=.98)]), cai=(L, [Q('cai', 5), Q('cai', 5, sy=1.03)]),
  aterra=(F, [Q('aterra', 4, sy=.9, sx=1.05), Q('aterra', 8)]),
  esquiva=(F, [Q('rola0', 4), *[('#r%d' % i, 3, {}) for i in range(6)], Q('aterra', 6)]),
  esquiva_ar=(L, [Q('passob', 4, shear=10), Q('passob', 4, shear=16, sx=1.04)]), recuo=(F, [Q('car0', 3, shear=-14, sy=.95), Q('dor', 4, shear=-14, sobe=22), Q('cai', 5, shear=-24, sobe=30), Q('cai', 4, shear=-12, sobe=8), Q('aterra', 5, sy=.98), Q('car0', 6)]),
  passo=(L, [Q('passob', 3, shear=16, sx=1.08), Q('passob', 3, shear=24, sx=1.12)]),
  defende=(L, respira('defende', 6, 7, 5, sy=.985)), apara=(F, [Q('apara', 3, shear=22, sx=1.04), Q('apara', 5, shear=8), Q('apara', 14)]),
  dor=(F, [Q('dor', 4, shear=-26), Q('dor', 14)]), cura=(F, [Q('calmo2', 8), *respira('cura', 6, 7, 6), Q('guarda', 10)]),
  ajoelha=(L, respira('ajoelha', 8, 6, 10)), descansa=(L, respira('descansa', 10, 8, 7)), absorve=(L, respira('absorve', 8, 6, 12)),
  nado=(L, [Q('nado1', 8, sobe=20), Q('nado1', 6, sobe=26, rot=-3), Q('nado2', 8, sobe=20, rot=3), Q('nado2', 6, sobe=14)]), conjura=(F, [Q('conjura0', 5), Q('conjura0', 5, shear=-18), Q('conjura1', 3, shear=22, sx=1.03), Q('conjura1', 14, shear=5), Q('guarda', 8)]),
  morre=(F, [Q('dor', 8, shear=-20), Q('ajoelha', 12, sy=1.03), Q('ajoelha', 22), Q('ajoelha', 8, sy=.93), Q('morto', 30)]))),
 rastejante=dict(esc=.118, cel=(130, 100), piv=(65, 88), alt=430., anims=dict(parado=(L, respira('anda1', 8, 6, 16)), anda=(L, [Q(('anda1', 'anda1', 'anda2', 'anda2')[i // 2], 4, shear=34 * sin(2 * pi * i / 8), sy=1 + .06 * cos(4 * pi * i / 8), pernas=1 - .22 * abs(sin(2 * pi * i / 8))) for i in range(8)]),
  ataca_prep=(F, [Q('prepara', 8, sy=.93, shear=-20), Q('prepara', 10, sy=.86, shear=-44), Q('prepara', 30, sy=.82, shear=-52)]), ataca=(F, [Q('ataca', 5, shear=30, sx=1.07), Q('ataca', 30)]), dor=(F, [Q('dor', 5, shear=-40), Q('dor', 14)]), morre=(F, [Q('dor', 6, shear=-30), Q('morto', 6, sy=.85), Q('morto', 40, sy=.62)]))),
 cacador=dict(esc=.165, cel=(280, 180), piv=(125, 164), alt=640., anims=dict(parado=(L, respira('guarda', 8, 7, 12)), anda=(L, [('#p%d' % i, 5, {}) for i in range(8)]), ataca_prep=(F, [Q('anda1', 8, shear=-30, rot=-9, sobe=26), Q('anda1', 40, shear=-60, rot=-17, sobe=46)]), ataca=(F, [Q('ataca', 3, shear=34, sx=1.07), Q('ataca', 6, shear=12), Q('ataca', 20)]),
  dor=(F, [Q('dor2', 5, shear=-30), Q('dor2', 14)]), tonto=(L, respira('tonto', 8, 7, 18)), morre=(F, [Q('dor2', 8, shear=-30), Q('tonto', 12), Q('tonto', 6, shear=60, sy=.85), Q('morto', 40)]))),
 vespa=dict(esc=.105, cel=(120, 110), piv=(60, 76), alt=600., anims=dict(parado=(L, [Q('voa1', 2), Q('prepara', 2), Q('voa2', 2, resp=10)]), anda=(L, [Q('voa1', 2), Q('prepara', 2), Q('voa2', 2, resp=10)]), ataca_prep=(L, [Q('prepara', 2, rot=-22), Q('voa1', 2, rot=-24)]), ataca=(L, [Q('ataca', 2, rot=-34, sx=1.05), Q('ataca', 2, rot=-31)]), dor=(F, [Q('dor', 5, rot=-18), Q('dor', 14)]), morre=(F, [Q('dor', 6, rot=-40), Q('morto', 40)]))),
 flor=dict(esc=.185, cel=(260, 170), piv=(100, 156), alt=640., fundo='azul', anims=dict(parado=(L, [Q('parada', 7, shear=26 * sin(2 * pi * i / 10), resp=8 - 8 * cos(2 * pi * i / 10)) for i in range(10)]), ataca_prep=(F, [Q('parada', 6, shear=-60), Q('parada', 8, shear=-130, sy=.96), Q('parada', 40, shear=-160, sy=.93)]), ataca=(F, [Q('parada', 2, shear=170, sy=.9), Q('parada', 7, shear=400, sy=.72, sx=1.04), Q('parada', 10, shear=300, sy=.8), Q('parada', 10, shear=140, sy=.92), Q('parada', 10)]),
  dor=(F, [Q('parada', 5, shear=-120), Q('parada', 14, shear=-40)]), morre=(F, [Q('parada', 6, shear=-120), Q('parada', 8, shear=160, sy=.85), Q('parada', 6, shear=400, sy=.6), Q('morto3', 6, sy=1.12), Q('morto3', 40)]))),
 sentinela=dict(esc=.25, cel=(400, 300), piv=(180, 274), alt=720., anims=dict(parado=(L, respira('guarda', 10, 8, 12)), anda=(L, [('#p%d' % i, 6, {}) for i in range(8)]), ataca_prep=(F, [Q('prepara2', 12, sy=.97), Q('prepara2', 14, sy=1.02, shear=-30, rot=-4, sobe=14), Q('prepara2', 50, sy=1.05, shear=-60, rot=-8, sobe=24)]), ataca=(F, [Q('ataca', 3, sy=1.05), Q('ataca', 8, sy=.95), Q('ataca', 40)]),
  varre_prep=(F, [Q('varre0', 12), Q('varre0', 40, shear=-34)]), varre=(F, [Q('varre2', 4, shear=36, sx=1.05), Q('varre2', 40, shear=8)]), dor=(F, [Q('guarda', 6, shear=-20), Q('guarda', 12)]), tonto=(L, respira('tonto', 10, 8, 16)), morre=(F, [Q('tonto', 16), Q('tonto', 8, sy=.86, shear=40), Q('morto2', 6, sy=1.18, sx=.92), Q('morto2', 50)]))),
 curupira=dict(esc=.2, cel=(320, 240), piv=(155, 218), alt=560., ajuste={'n_pousa': .84}, anims=dict(parado=(L, respira('guarda', 8, 5, 13)), corre=(L, [('#p%d' % i, 2.9, {}) for i in range(10)]),
  prepara=(F, [Q('n_c_arma', 4, shear=-30), Q('prepara', 5, shear=-8)] + [Q('prepara', 4, shear=-26 - 6 * (i % 2), sy=.97 - .02 * (i % 2)) for i in range(8)]), investe=(L, [Q('investe', 3, sx=1.05), Q('investe', 3, sx=1.08)]),
  freia=(F, [Q('n_c_arma', 5, shear=-95, sx=1.04), Q('n_c_arma', 5, shear=-60), Q('n_c_volta', 6, shear=-20), Q('guarda', 30)]), cai_fim=(F, [Q('n_pousa', 4, sy=.88, sx=1.05), Q('n_pousa', 7), Q('prepara', 6), Q('n_c_volta', 30)]),
  corte_prep=(F, [Q('n_c_arma', 5, shear=-24), Q('n_c_alto', 5, shear=-20), Q('n_c_alto', 40, shear=-52, sy=.98)]), corte1=(F, [Q('n_c_meio', 2, shear=36, sx=1.05), Q('corte1', 3, shear=36, sx=1.05), Q('n_c_fim', 6, shear=24), Q('n_c_fim', 40, shear=6)]),
  corte2=(F, [Q('n_c_fim', 2), Q('corte1', 2, shear=20), Q('n_fogo1', 3, shear=40, sx=1.05), Q('n_fogo1', 7, shear=24, sx=1.03), Q('n_fogo1', 40)]),
  pula=(F, [Q('n_impulso', 4, sy=1.05), Q('pula', 7, sy=1.05), Q('pula', 40)]), cai=(L, [Q('cai', 4), Q('cai', 4, sy=1.04)]), raiz_prep=(F, [Q('n_c_arma', 4), Q('n_bate', 6), Q('n_bate', 40, shear=-26, sy=1.02)]),
  raiz=(L, [Q('raiz', 4), Q('raiz', 4, resp=14), Q('raiz', 4, resp=6)]), clone=(L, respira('clone', 6, 4, 14)), ri=(L, respira('clone', 6, 4, 18)), assobia=(L, respira('n_assobia', 6, 4, 14)), fogo0=(L, respira('n_fogo0', 6, 4, 12)), fogo1=(F, [Q('n_fogo1', 3, shear=40, sx=1.05), Q('n_fogo1', 30, shear=8)]),
  dor=(F, [Q('n_golpeado', 4, shear=-90), Q('n_golpeado', 7, shear=-40), Q('tonto', 40)]), cansado=(L, respira('tonto', 8, 5, 24)), purifica=(L, respira('purifica', 10, 9, 8)), livre=(L, respira('livre', 10, 9, 8)))),
 caititu=dict(esc=.105, cel=(120, 90), piv=(60, 80), alt=600., anims=dict(corre=(L, [Q('corre1', 3, rot=5), Q('corre1', 3, rot=-3, sobe=22), Q('corre2', 3, rot=-6, sobe=40), Q('corre2', 3, rot=3, sobe=12)]))),
 araci=dict(esc=.145, cel=(130, 140), piv=(65, 130), alt=700., anims=dict(parado=(L, respira('parada', 10, 9, 10)), fala=(L, respira('fala', 8, 7, 14)))),
 taina=dict(esc=.085, cel=(100, 90), piv=(50, 45), alt=700., fundo='preto', anims=dict(voa=(L, [Q('voa1', 4), Q('voa1', 3, sy=.93), Q('voa2', 4), Q('voa2', 3, sy=1.05)]))))
TROCA = {('uira', 'calmo2'): 'guarda'}
SO_MAIOR = {('curupira', 'cai'), ('uira', 'esm1b'), ('vespa', 'dor'), ('vespa', 'prepara')}
SEM = {('curupira', 'clone'): 2, ('curupira', 'n_impulso'): 2, ('curupira', 'n_pousa'): 2, ('curupira', 'n_fogo0'): 2, ('curupira', 'n_fogo1'): 2, ('curupira', 'n_golpeado'): 2, ('sentinela', 'varre2'): 2, ('sentinela', 'prepara2'): 3, ('sentinela', 'morto2'): 3, ('uira', 'nado1'): 2, ('uira', 'nado2'): 2, ('uira', 'conjura0'): 2, ('uira', 'conjura1'): 2}       # semente escolhida por pose, quando nao for a 1
MARGEM = 170      # a deformacao empurra pontas de arma para fora do desenho: sem margem elas saem cortadas
SOLTO = 24        # ilhas menores que isto (px finais) sao sobra de recorte
def limpa(q):
    n, l, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 120).astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] < SOLTO: q[..., 3][l == i] = 0
    return q
# pe que o desenho deixou mais alto que o outro: (x0, x1, vao em px do original). Sem isto o personagem parece flutuar.
PES = {('uira', 'guarda'): (433, 529, 24), ('uira', 'car0'): (423, 528, 33), ('uira', 'est0b'): (384, 484, 9), ('uira', 'est1b'): (335, 441, 10), ('uira', 'var1b'): (340, 443, 14), ('uira', 'var1'): (436, 541, 27),
 ('uira', 'esm0'): (471, 579, 27), ('uira', 'esm1b'): (338, 444, 10), ('uira', 'apara'): (413, 524, 49), ('uira', 'defende'): (431, 529, 39), ('uira', 'dor'): (431, 530, 24), ('uira', 'cura'): (400, 509, 30, 230, 10), ('uira', 'corre'): (430, 544, 8),
 ('uira', 'w1'): (424, 531, 9), ('uira', 'aterra'): (334, 477, 18), ('curupira', 'clone'): (445, 568, 18), ('curupira', 'corte0'): (505, 625, 43), ('curupira', 'corte1'): (437, 555, 63), ('curupira', 'guarda'): (441, 581, 52),
 ('curupira', 'livre'): (407, 523, 48, 230, 8), ('curupira', 'prepara'): (76, 219, -70), ('cacador', 'anda1'): (411, 544, 14), ('cacador', 'ataca'): (425, 550, 28), ('cacador', 'dor2'): (426, 539, 33), ('cacador', 'guarda'): (383, 506, 29),
 ('sentinela', 'ataca'): (319, 480, 58), ('sentinela', 'guarda'): (443, 598, 28), ('sentinela', 'prepara2'): (456, 609, 28), ('sentinela', 'varre0'): (456, 614, 26), ('sentinela', 'varre2'): (372, 522, 37),
 ('rastejante', 'ataca'): (287, 432, 57), ('rastejante', 'anda1'): (119, 303, 42), ('rastejante', 'anda2'): (128, 304, 43), ('rastejante', 'prepara'): (153, 311, 36)}
APARA = {('uira', 'calmo'): ((132, 592), (-.76, .65)), ('uira', 'desce2'): ((735, 128), (.76, -.65)), ('cacador', 'dor2'): ((128, 192), (-.72, -.69))}     # o cabo veio com cara de segunda lamina
def apara(im, p, d):
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; im = im.copy(); im[..., 3][((xx - p[0]) * d[0] + (yy - p[1]) * d[1] > 0) & (np.hypot(xx - p[0], yy - p[1]) < 260)] = 0; return im
def monta(n):
    c = P[n]; esc, cel, pcel, fu = c['esc'], c['cel'], c['piv'], c.get('fundo', 'magenta'); base = {}
    if n == 'uira':
        for t, a in (('#c', 'corre'), ('#w', 'anda')):
            qs, pv = boneco.ciclo(a)
            for i, q in enumerate(qs): base[t + str(i)] = (q, pv)
        qs, pv = rolamento.quadros()
        for i, q in enumerate(qs): base['#r%d' % i] = (q, pv)
    if n in pernas.RIG:
        qs, pv = pernas.ciclo(n)
        for i, q in enumerate(qs): base['#p%d' % i] = (q, pv)
    feitos, chave, anims = [], {}, {}
    for a, (loop, qs) in c['anims'].items():
        l = []
        for pose, d, k in qs:
            r = TROCA.get((n, pose), pose); id_ = (r, tuple(sorted((x, round(y, 3)) for x, y in k.items())))
            if id_ not in chave:
                if r not in base:
                    im = recorta(SAI / f'{n}/{r}_s{SEM.get((n, r), 1)}.png', fu); im = apara(im, *APARA[n, r]) if (n, r) in APARA else im; im = maior(im) if (n, r) in SO_MAIOR else im; im = assenta(im, *PES[n, r]) if (n, r) in PES else im; im = pes_tras.sem_ponta(r, im); im = pes_tras.vira(r, im) if n == 'curupira' else im; base[r] = (im, centro_corpo(im) if fu != 'preto' else (416., 416.))
                    if n == 'vespa' and r != 'morto': base[r] = (im, (base[r][1][0], 560.))
                    im, (px, py) = base[r]; base[r] = (np.pad(im, ((MARGEM, MARGEM), (MARGEM, MARGEM), (0, 0))), (px + MARGEM, py + MARGEM))
                im, pv = base[r]; e = esc * c.get('ajuste', {}).get(r, rolamento.ESCALA if r.startswith('#r') else 1)
                if k: im = deforma(im, pv, **({'alt': c.get('alt', 450.)} | k))
                chave[id_] = len(feitos); q = reduz(im, pv, e, cel, pcel); feitos.append(realca(q if fu == 'preto' else limpa(q)))
            l.append([chave[id_], d])
        anims[a] = dict(loop=loop, quadros=l)
    pal = paleta(feitos); atlas(n, [aplica(q, pal, fu != 'preto') for q in feitos], anims, list(cel), list(pcel))
    # previa animada para revisao da Fairy
    d = FONTE / 'previas'; d.mkdir(exist_ok=True); fr = []
    for a in anims.values():
        for i, t in a['quadros'] * (2 if a['loop'] else 1):
            q = Image.fromarray(aplica(feitos[i], pal, True)); b = Image.new('RGB', cel, (58, 72, 70)); b.paste(q, (0, 0), q); fr.append((b.resize((cel[0] * 2, cel[1] * 2), 0), max(20, int(t * 1000 / 60))))
    fr[0][0].save(d / f'{n}.gif', save_all=True, append_images=[f for f, _ in fr[1:]], duration=[t for _, t in fr], loop=0)
if __name__ == '__main__':
    from multiprocessing import Pool
    ns = sys.argv[1:] or list(P); ns.sort(key=lambda n: n != 'uira')
    with Pool(min(6, len(ns))) as p: p.map(monta, ns, 1)
