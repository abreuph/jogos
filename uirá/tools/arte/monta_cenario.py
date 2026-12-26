"""Prepara objetos e fundos e "assa" o terreno do mapa em pedacos. python monta_cenario.py objetos|fundos|mapa|ui"""
import sys
from pixel import *
AMB = UIRA / 'assets/environments'; UI = UIRA / 'assets/ui'; B = 32; R = np.random.default_rng(5)
ALT = dict(arvore=430, arvore2=390, coreto=280, predio=440, onibus=165, cerca=74, poste=200, placa=104, santuario=205, bau=54, bau2=66, alavanca=66, espinhos=50, raizes=300, samambaia=62, pedras=66, portal=180, estatua=132, lanca_raiz=96)
def enxuga(im):
    ys, xs = np.nonzero(im[..., 3] > 100); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def menor(im, h=None, w=None):
    e = h / im.shape[0] if h else w / im.shape[1]; H, W = round(im.shape[0] * e), round(im.shape[1] * e); p = im.astype(np.float32).copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, (W, H), interpolation=cv2.INTER_AREA); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, .02), 0, 255); return p
def salva(im, p, n=40):
    im = realca(im); Image.fromarray(aplica(im, paleta([im], n))).save(p)
def objetos():
    for n, h in ALT.items():
        im = recorta(SAI / f'obj/{n}_s1.png')
        if n == 'coreto':      # fundo veio roxo escuro: recorta pela cor do canto
            f = im[6:30, 6:30, :3].reshape(-1, 3).mean(0); o = im[..., :3]; m = np.minimum(o[..., 0], o[..., 2]) - o[..., 1] > .45 * (min(f[0], f[2]) - f[1])
            im[..., 3] = np.where(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0, 0, im[..., 3])
        if n == 'poste': o = im[..., :3]; im[..., 3][cv2.dilate((np.minimum(o[..., 0], o[..., 2]) > o[..., 1] * 1.12 + 6).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
        if n in ('arvore', 'arvore2', 'coreto', 'predio'): im[..., :3] = 255 * (im[..., :3] / 255) ** .68      # clareia para ler contra a mata
        if n == 'espinhos':      # perigo precisa saltar aos olhos no escuro: raiz mais clara e pontas em brasa
            im[..., :3] = 255 * (im[..., :3] / 255) ** .55; ys = np.nonzero(im[..., 3] > 100)[0]; topo = ys.min(); k = np.zeros(im.shape[:2], np.float32); alto = np.argmax(im[..., 3] > 100, 0)
            for x in np.nonzero((im[..., 3] > 100).any(0))[0]: k[alto[x]:alto[x] + 70, x] = np.linspace(1, 0, 70)[:len(k) - alto[x]]
            k = (cv2.GaussianBlur(k, (0, 0), 5) * .8)[..., None]; im[..., :3] = im[..., :3] * (1 - k) + np.float32([255, 74, 40]) * k * (.45 + im[..., :3].mean(-1, keepdims=True) / 200).clip(0, 1)
        if n == 'raizes': im = im[:, int(im.shape[1] * .36):]
        salva(menor(enxuga(im), h), AMB / f'{n}.png')
def laco(im, b=220):
    """Emenda as pontas para repetir sem costura."""
    im = im.astype(np.float32); W = im.shape[1]; k = np.linspace(0, 1, b)[None, :, None]; pm = im.copy()
    if im.shape[2] == 4: pm[..., :3] *= pm[..., 3:] / 255
    o = pm[:, :W - b].copy(); o[:, :b] = pm[:, :b] * k + pm[:, W - b:] * (1 - k)
    if im.shape[2] == 4: o[..., :3] = np.clip(o[..., :3] / np.maximum(o[..., 3:] / 255, .02), 0, 255)
    return o
def ler(n): return np.array(Image.open(SAI / f'fundo/{n}_s1.png').convert('RGB')).astype(np.float32)
def tapa(m, n=500):
    """Fecha furinhos do recorte que pareciam pontos brancos no meio da mata."""
    k, l, st, _ = cv2.connectedComponentsWithStats((m[..., 3] < 128).astype(np.uint8), connectivity=4); f = np.isin(l, [i for i in range(1, k) if st[i, 4] < n]).astype(np.uint8)
    c = cv2.inpaint(m[..., :3].clip(0, 255).astype(np.uint8), cv2.dilate(f, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA); m[..., :3] = np.where(f[..., None] > 0, c, m[..., :3]); m[..., 3][f > 0] = 255; return m
def fundos():
    Image.fromarray(laco(ler('longe'), 420).clip(0, 255).astype(np.uint8)).save(AMB / 'fundo_longe.png')
    m = laco(recorta(SAI / 'fundo/meio_s1.png')); m[..., :3] = m[..., :3] * .62 + np.float32([12, 26, 24]) * .38; m[..., 3] = np.where(m[..., 3] > 110, 255, 0); m = tapa(m); Image.fromarray(m.astype(np.uint8)).save(AMB / 'fundo_meio.png')
    a = ler('arena'); H, W = a.shape[:2]; x = np.arange(W); al = np.clip(np.minimum(x, W - 1 - x) / 190, 0, 1)[None] * np.clip(np.arange(H) / 130, 0, 1)[:, None]; Image.fromarray(np.dstack([a * .85, al * 255]).astype(np.uint8)).save(AMB / 'fundo_arena.png')
    def ruido(w, h, e): n = R.random((h // e + 2, w // e)).astype(np.float32); n = np.concatenate([n, n[:, :2]], 1); return cv2.resize(n, ((w // e + 2) * e, (h // e + 2) * e), interpolation=cv2.INTER_CUBIC)[:h, e // 2:w + e // 2]
    W, H = 1280, 320; n = sum(ruido(W, H, e) * v for e, v in ((160, .5), (80, .3), (40, .2))); al = np.clip((n - .42) * 2.2, 0, 1) * np.sin(np.linspace(0, np.pi, H))[:, None]; al = np.round(al * 10) / 10
    Image.fromarray(np.dstack([np.full((H, W, 3), 225, np.uint8), (al * 150).astype(np.uint8)])).save(AMB / 'nevoa.png')
def ruido2(h, w, e, a):
    n = R.random((h // e + 3, w // e + 3)).astype(np.float32); return (cv2.resize(n, ((w // e + 3) * e, (h // e + 3) * e), interpolation=cv2.INTER_CUBIC)[:h, :w] - .5) * 2 * a
def mapa(nome='mindu'):
    m = json.loads((UIRA / f'resources/mapas/{nome}.json').read_text('utf8')); w, h = m['largura'], m['altura']; S = np.ones((h, w), bool)
    for k, v in (('ar', False), ('solido', True)):
        for x, y, a, b in m[k]: S[y:y + b, x:x + a] = v
    H, W = h * B, w * B; yy, xx = np.mgrid[0:H, 0:W].astype(np.int32); nx, ny = ruido2(H, W, 14, 4), ruido2(H, W, 14, 4)
    bate = lambda S: S[np.clip((yy + ny).astype(int) // B, 0, h - 1), np.clip((xx + nx).astype(int) // B, 0, w - 1)]
    t = np.array(Image.open(SAI / 'tile/terra_s1.png').convert('RGB').resize((448, 448), Image.BOX)).astype(np.float32); t = np.concatenate([t, t[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0); T = np.tile(t, (H // t.shape[0] + 1, W // t.shape[1] + 1, 1))[:H, :W]
    rmus = ruido2(H, W, 9, 3)
    def terra(M):
        d = cv2.distanceTransform(M.astype(np.uint8), cv2.DIST_L2, 5); lum = .10 + .95 * np.exp(-d / 34); lum = np.round(lum * 14) / 14; F = T * lum[..., None] + np.float32([5, 10, 10]) * (1 - np.clip(lum, 0, 1))[..., None]
        borda = (d < 3); F[borda] = F[borda] * .22; mus = (d >= 3) & (d < 7 + rmus); F[mus] = F[mus] * .65 + np.float32([44, 72, 34]) * .5
        return np.dstack([F, M * 255.]).astype(np.float32)
    M = bate(S); frente = terra(M)
    # faixa do piso: lajes e capim da arte gerada, alinhadas com o topo do bloco
    c = recorta(SAI / 'tile/chao_s1.png'); dens = (c[..., 3] > 128).mean(1); topo = int(np.argmax(dens > .93)); e = .40; c = menor(c, w=int(c.shape[1] * e)); topo = round(topo * e); c = laco(c, 90); L = 46; cima = min(topo, 26); faixa = c[topo - cima:topo + L].copy(); faixa[-14:, :, 3] *= np.linspace(1, 0, 14)[:, None]; faixa = realca(faixa); fw = faixa.shape[1]
    for y in range(1, h):
        for x in range(w):
            if S[y, x] and not S[y - 1, x]:
                Y, X = y * B - cima, x * B; o = [(X + i) % fw for i in range(B)]; q = faixa[:, o].copy(); esc = y > m['caverna_y'] + 1
                if esc: q[..., :3] *= np.float32([.62, .70, .74])
                if S[y - 1, max(0, x - 1)]: q[:cima, :3, 3] = 0
                y0 = max(0, -Y); q = q[y0:]; Y = max(Y, 0); r = frente[Y:Y + len(q), X:X + B]; a = q[:len(r), :, 3:] / 255; r[..., :3] = r[..., :3] * (1 - a) * (r[..., 3:] > 0) + q[:len(r), :, :3] * np.where(r[..., 3:] > 0, a, 1); r[..., 3] = np.maximum(r[..., 3], np.where(q[:len(r), :, 3] > 110, 255, 0))
    # raizes penduradas nos tetos
    for y in range(h - 1):
        for x in range(w):
            if S[y, x] and not S[y + 1, x] and y > 2:
                for _ in range(R.integers(0, 4)):
                    px, py, n = x * B + R.integers(0, B), (y + 1) * B - 5, R.integers(8, 54); f = R.random() * 6; cor = np.float32([40, 34, 24]) if R.random() < .6 else np.float32([36, 58, 32])
                    for k in range(n):
                        X = int(px + np.sin(k * .14 + f) * 3 * k / n); g = 3 if k < n * .4 else 2
                        if 0 <= X < W - 3 and py + k < H: frente[py + k, X:X + g, :3] = cor * (1.25 if g == 2 else 1); frente[py + k, X:X + g, 3] = 255; frente[py + k, X, :3] *= .5
    p = recorta(SAI / 'tile/ponte_s1.png'); p = enxuga(p); p = menor(p, w=470); de = (p[..., 3] > 128).mean(1); y0 = int(np.argmax(de > .8)); p = realca(p[max(0, y0 - 3):y0 + 31])
    for x, y, n in m['plataformas']:
        n *= B; q = np.concatenate([p[:, :n // 2], p[:, p.shape[1] - (n - n // 2):]], 1); r = frente[y * B - 3:y * B - 3 + len(q), x * B:x * B + n]; a = q[..., 3:] > 120; r[:] = np.where(a, np.dstack([q[..., :3] * (.75 if y > m['caverna_y'] + 1 else 1), np.full(q.shape[:2], 255.)]), r)
    for lx, ly in m.get('luzes', []):
        for k in range(5):
            X, g = int(lx * B + (k - 2) * 9 + R.integers(-3, 4)), int(R.integers(5, 14)); Y = int(ly * B) + 1; cw = int(R.integers(3, 6))
            if ly % 1: continue
            frente[Y - g:Y, X:X + 2] = (112, 132, 112, 255); la = cw + 1; al_ = la - 1      # cogumelo: haste e chapeu redondo
            for j in range(al_):
                l_ = int(round(la * np.sqrt(1 - ((al_ - 1 - j) / al_) ** 2))); frente[Y - g - al_ + j, X + 1 - l_:X + 1 + l_] = (70, 205, 130, 255) if j < al_ - 1 else (26, 92, 70, 255)
            frente[Y - g - al_ + 1, X - 1:X + 1] = (190, 255, 205, 255)
    # fundo da caverna
    g = laco(ler('caverna'), 260); G = np.tile(g, (H // g.shape[0] + 2, W // g.shape[1] + 1, 1))[g.shape[0] - (26 * B) % g.shape[0]:][:H, :W]; da = cv2.distanceTransform((~M).astype(np.uint8), cv2.DIST_L2, 5); G = G * (.42 + .38 * np.clip(da / 70, 0, 1))[..., None]
    al = np.clip((yy - 26.1 * B) / (1.6 * B), 0, 1) * 255; tras = np.dstack([G, al]); vaz = cv2.erode(M.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; tras[vaz] = 0
    for v in AMB.glob(f'{nome}_[ft]*_*.png*'): v.unlink()
    idx = []; C = 512
    for tipo, img in (('tras', tras), ('frente', frente)):
        for y in range(0, H, C):
            for x in range(0, W, C):
                q = img[y:y + C, x:x + C].clip(0, 255).astype(np.uint8)
                if q[..., 3].max() == 0: continue
                f = f'{nome}_{tipo}_{x // C}_{y // C}.png'; Image.fromarray(q).save(AMB / f); idx.append([f, x, y, tipo])
    (AMB / f'{nome}_pedacos.json').write_text(json.dumps(dict(pedacos=idx)), 'utf8')
    # parede secreta: o mesmo terreno assado com a passagem fechada, para emendar sem costura com a coluna de cima
    for o in m['objetos']:
        if o['t'] != 'ilusao': continue
        x, y, a, b = o['x'], o['y'], o['w'], o['h']; S2 = S.copy(); S2[y - b:y, x:x + a] = True; il = terra(bate(S2)); Y0, Y1, X0, X1 = (y - b - 1) * B, y * B, x * B - 16, (x + a) * B + 16
        q = il[Y0:Y1, X0:X1].copy(); cap = frente[Y1 - cima:Y1, X0:X1]; k = cap[..., 3:] > 110; q[-cima:] = np.where(k, cap, q[-cima:]); Image.fromarray(q.clip(0, 255).astype(np.uint8)).save(AMB / 'ilusao.png')
    v = Image.fromarray(tras.clip(0, 255).astype(np.uint8)); v.alpha_composite(Image.fromarray(frente.clip(0, 255).astype(np.uint8))); b = Image.new('RGBA', v.size, (96, 128, 112, 255)); b.alpha_composite(v); b.convert('RGB').resize((W // 4, H // 4), 3).save(FONTE / f'mapa_{nome}.png'); print(len(idx), 'pedacos')
def ui():
    def c(f, cx, n, t=128): Image.open(REFS / f'{f}.webp').convert('RGB').crop(cx).resize((t, t), 3).save(UI / f'{n}.png')
    c(1, (650, 206, 800, 356), 'retrato_uira'); c(8, (318, 262, 420, 364), 'retrato_araci'); c(8, (905, 235, 1075, 405), 'retrato_taina'); c(5, (112, 212, 180, 280), 'retrato_curupira'); c(12, (88, 128, 198, 238), 'poder_passo'); c(9, (45, 688, 172, 815), 'elmo')
    im = recorta(SAI / 'uira/cura_s1.png'); a = np.zeros((64, 64, 4), np.uint8)      # frasco desenhado: vidro com essencia verde
    for y in range(64):
        for x in range(64):
            r = np.hypot(x - 32, y - 40); g = 28 <= x < 36 and 10 <= y < 26
            if r < 19 or (27 <= x < 37 and 10 <= y < 26): a[y, x] = (14, 26, 22, 255)
            if r < 16: a[y, x] = (52, 205, 120, 255) if y > 36 else (150, 215, 195, 255)
            if 29 <= x < 35 and 14 <= y < 27: a[y, x] = (150, 215, 195, 255)
            if 27 <= x < 37 and 7 <= y < 14: a[y, x] = (120, 80, 44, 255)
            if np.hypot(x - 26, y - 35) < 3.5: a[y, x] = (235, 255, 240, 255)
    Image.fromarray(a).save(UI / 'frasco.png'); Image.open(UI / 'retrato_uira.png').resize((256, 256), 0).save(UI / 'icone.png')
    for f in (SAI / 'cena').glob('*_s1.png'): Image.open(f).save(UI / f'cena_{f.stem[:-3]}.png')
if __name__ == '__main__':
    for a in sys.argv[1:]: globals()[a]()
