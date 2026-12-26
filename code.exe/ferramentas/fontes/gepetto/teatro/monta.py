"""Monta o cenario, os objetos e as telas da fase 7 e instala no jogo. python teatro/monta.py [--instala]"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from cidade_monta import *
sys.path.insert(0, str(Path(__file__).resolve().parent)); from objetos import OBJ as TO
S = dict(f9_fundo0=1, f9_fundo1=1, f9_fundo2=1, f9_fundo3=1, f9_fundo4=1, f9_piso=1, f8_teatro=1, f8_gala=1, f8_palco=1); S.update(json.loads((Path(__file__).parent / 'escolha.json').read_text()) if (Path(__file__).parent / 'escolha.json').exists() else {})
ab = lambda n, k='c_': np.array(Image.open(IA / f'{k}{n}_{S.get(n, 1)}.png').convert('RGB'))
def luz(a, L=None, sat=1., cor=(0, 0)):      # L: claridade media, para o heroi continuar em destaque
    x = lab(a); 
    if L: x[..., 0] *= L / x[..., 0].mean()
    x[..., 1:] = x[..., 1:] * sat + np.array(cor); return rgb(x)
def fundo9():
    p = [luz(cv2.resize(ab(f'f9_fundo{i}'), (768, 292), interpolation=cv2.INTER_AREA), L, .92, c) for i, L, c in zip(range(5), (27, 27, 25, 26, 26), ((0, 0), (0, 0), (3, -5), (3, -5), (3, -5)))]; o = p[0]
    for q in p[1:]: o = emenda(o, q, 180)
    assert o.shape[1] == 3120; Image.fromarray(tons(o, 120)).save(OUT / 'f9_fundo.png')
def piso9():
    p = ab('f9_piso'); a = luz(cv2.resize(p[round(len(p) * .175):], (768, 160), interpolation=cv2.INTER_AREA), 27, .9); b = a[:, ::-1]; o = emenda(emenda(a, b, 168), a, 168)[:, 384:384 + 1200]; Image.fromarray(tons(o, 64)).save(OUT / 'f9_piso.png')
def tela8(n):
    a = cv2.resize(ab(n), (768, 432), interpolation=cv2.INTER_AREA)
    if n == 'f8_teatro': x = lab(a); k = np.clip((np.arange(432) - 316) / 10, 0, 1)[:, None]; x[..., 0] *= 1 - .52 * k; x[..., 1] += 7 * k; x[..., 2] -= 12 * k; a = rgb(x)      # praca escura: a luz vem do teatro
    if n == 'f8_gala': x = lab(a); k = np.clip((np.arange(432) - 324) / 8, 0, 1)[:, None]; x[..., 0] = x[..., 0] * (1 - k) + (44 + (x[..., 0] - 50) * .34) * k; x[..., 1] += 6 * k; x[..., 2] += 10 * k; a = rgb(x)      # calcada mais calma, com a luz da manha
    Image.fromarray(tons(a, 110)).save(OUT / f'{n}.png')
def objeto(n):
    a = ab(n, 't_o_')
    if n == 'lustrao': k = tuple(int(v) for v in a[2, 2]); a = np.array(Image.fromarray(a).rotate(-32, 0, fillcolor=k))      # caiu do teto: fica tombado no chao
    f = a.astype(int); b = np.median(np.concatenate([a[:6].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]), 0); d = np.sqrt(((lab(a) - lab(b[None, None].astype(np.uint8))) ** 2 * (.35, 1, 1)).sum(-1)); exc = f[..., 1] - np.maximum(f[..., 0], f[..., 2]); dentro = (d > 34) & (exc < 40)
    perto = cv2.dilate((~dentro).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; f[..., 1] -= np.where(perto, np.clip(exc, 0, None), 0); q, l, st, _ = cv2.connectedComponentsWithStats(dentro.astype(np.uint8), connectivity=8); dentro &= st[l, 4] > 60
    ys, xs = np.nonzero(dentro); h = TO[n][0] * 2; w = round((xs.max() + 1 - xs.min()) * h / (ys.max() + 1 - ys.min())); w += w % 2; c = np.dstack([np.clip(f, 0, 255) * dentro[..., None], dentro * 255]).astype(np.float32)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; c = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)
    A = c[..., 3]; mk = A > 118; cor = np.clip(c[..., :3] / np.maximum(A[..., None], 1) * 255, 0, 255).astype(np.uint8); x = lab(cor); x[..., 0] *= .74; x[..., 1:] = x[..., 1:] * .88 + (3, -5); q = np.dstack([tons(rgb(x), 40, mk), mk * 255]).astype(np.uint8); q[~mk] = 0; Image.fromarray(q).save(OUT / f'o_{n}.png')
def instala9():      # so o que e novo: nao mexe no resto do jogo
    import shutil; p = JOGO / 'fases.js'; b = p.read_text(encoding='utf8'); pega = lambda v: json.loads(re.search(rf'const {v} = (.*?);\n', b).group(1)); im, tam, ob = pega('IMAGENS_FASES'), pega('TAM_FASES'), pega('OBJETOS')
    for n in ['f9_fundo', 'f9_piso', 'f8_teatro', 'f8_gala', 'f8_palco', *['o_' + n for n in TO]]:
        if not (OUT / f'{n}.png').exists(): print('falta', n); continue
        shutil.copy(OUT / f'{n}.png', JOGO); w, h = Image.open(OUT / f'{n}.png').size; im += [n] * (n not in im)
        if n[:2] == 'o_': ob[n[2:]] = dict(w=w // 2, h=h // 2, e=2)
        if n[:2] == 'f9': tam.setdefault('f9', [0, 0])[n.endswith('piso')] = w // 2
    for v, x in (('IMAGENS_FASES', im), ('TAM_FASES', tam), ('OBJETOS', ob)): b = re.sub(rf'const {v} = .*?;\n', lambda m: f'const {v} = {json.dumps(x)};\n', b)
    for n in ('maestro', 'bailarina', 'lustre', 'ruina', 'piranhao', 'raizal', 'cranio', 'aurora'):
        o = AQUI / 'out'; j = o / f'{n}.json'
        if j.exists(): shutil.copy(o / f'{n}.png', JOGO); NOVO[n] = json.loads(j.read_text())
    i = b.index('Object.assign(SPRITES, ') + 23; sp, n = json.JSONDecoder().raw_decode(b[i:]); sp.update(NOVO); b = b[:i] + json.dumps(sp) + b[i + n:]
    p.write_text(b, encoding='utf8'); print(len(im), 'imagens', sorted(NOVO))
NOVO = {}
if __name__ == '__main__':
    if '--so' not in sys.argv:
        for f in (fundo9, piso9): 
            try: f()
            except FileNotFoundError as e: print('falta', e.filename)
        for f, l in ((tela8, ('f8_teatro', 'f8_gala', 'f8_palco')), (objeto, TO)):
            for n in l:
                try: f(n)
                except FileNotFoundError as e: print('falta', e.filename)
    if '--instala' in sys.argv: instala9()
