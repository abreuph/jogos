"""Junta os paineis de cidades.py, tira o fundo dos objetos, reduz para o dobro de pontos do jogo (igual aos personagens) e instala.
python cidade_monta.py [--instala]"""
import sys, json, re
import numpy as np, cv2
from pathlib import Path
from PIL import Image
from cidades import ANT, OBJ, JOGO, AQUI, medida, recorte
IA = AQUI / 'raw/ia'; OUT = AQUI.parent / 'cidade/out'; OUT.mkdir(parents=True, exist_ok=True)
SEM = json.loads((AQUI / 'cidade_semente.json').read_text()) if (AQUI / 'cidade_semente.json').exists() else {}      # desenho escolhido quando nao e o primeiro
abre = lambda n: np.array(Image.open(IA / f'{n}_{SEM.get(n, 1)}.png').convert('RGB'))
lab = lambda a: cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); rgb = lambda a: np.clip(cv2.cvtColor(a.astype(np.float32), cv2.COLOR_LAB2RGB) * 255, 0, 255).round().astype(np.uint8)
def tons(a, n, m=None):      # poucas cores e chapadas, como nos personagens
    x = lab(a); p = x[m] if m is not None else x.reshape(-1, 3); r = np.random.default_rng(2); q = p[r.integers(0, len(p), min(len(p), 40000))]; cv2.setRNGSeed(4); _, _, k = cv2.kmeans(q.astype(np.float32), min(n, len(np.unique(q, axis=0))), None, (3, 25, .3), 2, cv2.KMEANS_PP_CENTERS)
    f = x.reshape(-1, 3); i = np.concatenate([((f[j:j + 20000, None] - k[None]) ** 2).sum(-1).argmin(1) for j in range(0, len(f), 20000)]); return rgb(k[i].reshape(x.shape))
def clima(a, ref, forca=.75, claro=1.):      # mesma luz e cor geral do cenario antigo, para o heroi continuar em destaque
    x, y = lab(a), lab(ref); mx, my = x.reshape(-1, 3).mean(0), y.reshape(-1, 3).mean(0); my = my * (claro, 1, 1); s = np.clip(y.reshape(-1, 3).std(0) / (x.reshape(-1, 3).std(0) + 1e-3), .7, 1.05); s = 1 + (s - 1) * forca; return rgb((x - mx) * s + mx + (my - mx) * forca)
def emenda(a, b, n):      # junta dois paineis pelo caminho onde eles mais combinam
    d = cv2.blur(np.abs(lab(a[:, -n:]) - lab(b[:, :n])).sum(-1), (3, 3)) + np.abs(np.linspace(-1, 1, n))[None] ** 4 * 30; c = d.copy()
    for y in range(1, len(c)): p = np.pad(c[y - 1], 1, constant_values=1e9); c[y] += np.min([p[:-2], p[1:-1], p[2:]], 0)
    o = np.zeros((len(a), n), bool); j = int(c[-1].argmin())
    for y in range(len(c) - 1, -1, -1):
        o[y, j:] = True
        if y: lo = max(0, j - 1); j = lo + int(c[y - 1, lo:j + 2].argmin())
    return np.hstack([a[:, :-n], np.where(o[..., None], b[:, :n], a[:, -n:]), b[:, n:]])
def fundo(f):
    r = np.array(Image.open(ANT / f'{f}_fundo.png').convert('RGB')); p = [cv2.resize(abre(f'c_{f}_fundo{i}'), (768, 292), interpolation=cv2.INTER_AREA) for i in range(5)]
    p = [clima(q, r[:, round(i * 294):round(i * 294) + 384], .8) for i, q in enumerate(p)]; o = p[0]
    for q in p[1:]: o = emenda(o, q, 180)
    assert o.shape[1] == r.shape[1] * 2, o.shape; o[:26, -70:] = np.where((lab(o[:26, -70:])[..., :1] > 34), np.median(o[:26, -160:-80], (0, 1)), o[:26, -70:]) if f in ('f1', 'f3') else o[:26, -70:]      # rabisco do gerador no canto do ceu
    baixa = lambda a: cv2.GaussianBlur(lab(a), (0, 0), 38); o = rgb(lab(o) + (baixa(cv2.resize(r, (o.shape[1], 292), interpolation=0)) - baixa(o)) * (.55, .6, .6))      # a luz geral acompanha o cenario antigo: some a diferenca entre os paineis
    if f == 'f3':      # um ceu so do comeco ao fim: onde os dois desenhos tem ceu limpo, vale a cor do antigo
        v, n = lab(cv2.resize(cv2.GaussianBlur(r, (0, 0), 3), (o.shape[1], 292))), lab(o); ceu = np.median(v[:, 1880:2320], 1)[:, None]; m = (np.sqrt(((v - ceu) ** 2).sum(-1)) < 9) & (n[..., 0] < 27) & (n[..., 2] < -12); m[196:] = False; m = cv2.GaussianBlur(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8)[..., None]; n = n * (1 - m) + ceu * m; n[:80, 1850:1905] = ceu[:80]; o = rgb(n)
    Image.fromarray(tons(o, 120)).save(OUT / f'{f}_fundo.png')
def piso(f):
    r = np.array(Image.open(ANT / f'{f}_piso.png').convert('RGB')); a, b = (cv2.resize(abre(f'c_{f}_piso{i}'), (768, 160), interpolation=cv2.INTER_AREA) for i in (0, 1))
    b = np.clip(b + (a.reshape(-1, 3).mean(0) - b.reshape(-1, 3).mean(0)), 0, 255).astype(np.uint8); o = emenda(emenda(a, b, 168), a, 168)      # 2136 = volta inteira (1200) mais uma sobra
    o = o[:, 384:384 + 1200]; v, n = lab(cv2.resize(r, (1200, 160), interpolation=0)), lab(o); suave = lambda x, s: cv2.GaussianBlur(np.pad(x, ((0, 0), (60, 60), (0, 0)), 'wrap'), (0, 0), s)[:, 60:-60]
    q = suave(v, 2.); q[..., 0] += np.clip(n - suave(n, 7), -16, 16)[..., 0] * .8; q[..., 1:] += (n - suave(n, 7))[..., 1:] * .4      # textura nova com a cor e a luz da rua original
    Image.fromarray(tons(rgb(q), 64)).save(OUT / f'{f}_piso.png')
def obj(n):
    im = recorte(n); m, k, W, H = medida(im); a = abre('c_o_' + n)
    if n == 'r_viaduto': b = np.array(Image.open(IA / 'c_o_r_viaduto_4.png').convert('RGB')); y, x = int(a.shape[0] * .57), int(a.shape[1] * .69); a[y:, x:] = b[y:, x:]      # monte de entulho sem rabisco
    mag = bool(OBJ[n].get('verde')); f = a.astype(int); b = np.median(np.concatenate([a[:6].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]), 0)
    d = np.sqrt(((lab(a) - lab(b[None, None].astype(np.uint8))) ** 2 * (.35, 1, 1)).sum(-1)); excesso = np.minimum(f[..., 0], f[..., 2]) - f[..., 1] if mag else f[..., 1] - np.maximum(f[..., 0], f[..., 2]); dentro = d > 34
    lim = max(20, int(excesso[~dentro].mean() * .45)) if (~dentro).any() else 999; dentro &= excesso < lim
    e = np.clip(excesso, 0, None); f = f.copy()      # tira o reflexo da cor do fundo na borda
    perto = cv2.dilate((~dentro).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    if mag: f[..., 0] -= np.where(perto, e, 0); f[..., 2] -= np.where(perto, e, 0)
    else: f[..., 1] -= np.where(perto, e, 0)
    q, l, st, _ = cv2.connectedComponentsWithStats(dentro.astype(np.uint8), connectivity=8); dentro &= st[l, 4] > 60
    ys, xs = np.nonzero(dentro); al = np.array(im)[..., 3] > 0; Y, X = np.nonzero(al); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); w, h = (X.max() + 1 - X.min()) * 2, (Y.max() + 1 - Y.min()) * 2
    c = np.dstack([np.clip(f, 0, 255) * dentro[..., None], dentro * 255]).astype(np.float32)[bx[1]:bx[3], bx[0]:bx[2]]; c = cv2.resize(c, (int(w), int(h)), interpolation=cv2.INTER_AREA); A = c[..., 3]; mk = A > 118; cor = np.clip(c[..., :3] / np.maximum(A[..., None], 1) * 255, 0, 255).astype(np.uint8)
    q = np.dstack([tons(cor, 40, mk), mk * 255]).astype(np.uint8); q[~mk] = 0; r = np.array(im)[al][:, :3]; x = lab(q[..., :3]); L = lab(r[None])[0]; dif = L.mean(0) - x[mk].mean(0); mu = x[mk].mean(0); s = np.clip(L.std(0) / (x[mk].std(0) + 1e-3), .72, 1); x = (x - mu) * s + mu + dif * .9; q[..., :3] = rgb(x); q[~mk] = 0
    if n == 'r_telao':      # sao seis herois
        cor = np.median(q[148:162, 56:138][(q[148:162, 56:138, 0] > 120) & (q[148:162, 56:138, 1] < 90)], 0); y0, x0 = 148 - int(Y.min()) * 2, 164 - int(X.min()) * 2; q[y0 - 1:y0 + 15, x0 - 1:x0 + 11] = np.median(q[y0:y0 + 14, x0 + 14:x0 + 24], (0, 1)); g5 = ['01110', '10000', '10000', '11110', '10001', '10001', '01110']
        for i, l in enumerate(g5):
            for j, c1 in enumerate(l):
                if c1 == '1': q[y0 + i * 2:y0 + i * 2 + 2, x0 + j * 2:x0 + j * 2 + 2] = cor
    t = Image.new('RGBA', (im.width * 2, im.height * 2)); t.paste(Image.fromarray(q), (int(X.min()) * 2, int(Y.min()) * 2)); t.save(OUT / (n + '.png' if n.startswith('carro') else f'o_{n}.png'))
    return (bx[2] - bx[0]) / ((X.max() + 1 - X.min()) * k), (bx[3] - bx[1]) / ((Y.max() + 1 - Y.min()) * k)
def tela(n):
    im = np.array(Image.open(ANT / f'{n}.png').convert('RGBA')); r, vao = im[..., :3], im[..., 3] == 0; a = cv2.resize(abre('c_' + n), (768, 432), interpolation=cv2.INTER_AREA)
    if n == 'f8_ruina':      # o mesmo ataque, so que sem os predios que cairam
        q = np.array(Image.open(ANT / 'f8_ataque.png').convert('RGB')); base = cv2.resize(abre('c_f8_ataque'), (768, 432), interpolation=cv2.INTER_AREA); muda = cv2.dilate((np.abs(q.astype(int) - r).sum(-1) > 24).astype(np.uint8), np.ones((9, 9), np.uint8)); muda = cv2.GaussianBlur(cv2.resize(muda, (768, 432), interpolation=0).astype(np.float32), (0, 0), 3)[..., None]; a = (base * (1 - muda) + a * muda).astype(np.uint8)
    f = a.astype(int); furo = np.zeros(a.shape[:2], bool)
    if vao.any():
        exc = f[..., 1] - np.maximum(f[..., 0], f[..., 2]); perto = cv2.dilate(cv2.resize(vao.astype(np.uint8), (768, 432), interpolation=0), np.ones((25, 25), np.uint8)) > 0; furo = perto & (exc > 60); borda = cv2.dilate(furo.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; f[..., 1] -= np.where(borda, np.clip(exc, 0, None), 0); a = np.clip(f, 0, 255).astype(np.uint8)
        c = a.copy(); c[~furo] = clima(a[~furo][None], r[~vao][None], .6)[0]; a = c
    else: a = clima(a, r, .6)
    o = np.dstack([tons(a, 110, ~furo), np.where(furo, 0, 255)]).astype(np.uint8); Image.fromarray(o if vao.any() else o[..., :3]).save(OUT / f'{n}.png')
def instala():
    import shutil; imgs, tam, objs = [], {}, {}
    for f in sorted(OUT.glob('*.png')):
        shutil.copy(f, JOGO); w, h = Image.open(f).size
        if f.stem.startswith('carro'): continue
        imgs.append(f.stem)
        if f.stem.startswith('o_'): objs[f.stem[2:]] = dict(w=w // 2, h=h // 2, e=2)
        elif f.stem.endswith(('fundo', 'piso')) and f.stem[:2] != 'f7': tam.setdefault(f.stem[:2], [0, 0])[f.stem.endswith('piso')] = w // 2
    p = JOGO / 'fases.js'; b = p.read_text(encoding='utf8'); b = b[:b.index('const IMAGENS_FASES')] + 'const IMAGENS_FASES = ' + json.dumps(imgs) + ';\nconst TAM_FASES = ' + json.dumps(tam) + ';\nconst OBJETOS = ' + json.dumps(objs) + ';\n'; p.write_text(b, encoding='utf8'); print(len(imgs), 'imagens')
def pronto(n): return (IA / f'{n}_{SEM.get(n, 1)}.png').exists()
def faz(t):
    f, n = t; r = f(n); return (n, '%.2f %.2f' % r if max(abs(r[0] - 1), abs(r[1] - 1)) > .12 else 'ok') if r else n
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    F = [f'f{i}' for i in range(1, 7)]; so = [a for a in sys.argv[1:] if a[0] != '-']
    t = [(fundo, f) for f in F if all(pronto(f'c_{f}_fundo{i}') for i in range(5))] + [(piso, f) for f in F if pronto(f'c_{f}_piso0') and pronto(f'c_{f}_piso1')]
    t += [(tela, n) for n in ('f7_fundo', 'f8_ataque', 'f8_destruida', 'f8_noite', 'f8_ruina', 'f8_sala') if pronto('c_' + n)] + [(obj, n) for n in OBJ if pronto('c_o_' + n)]
    with ProcessPoolExecutor(5) as e: print(*e.map(faz, [x for x in t if not so or x[1] in so]))
    if '--instala' in sys.argv: instala()
