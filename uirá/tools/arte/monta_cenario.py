"""Prepara objetos e fundos e "assa" o terreno do mapa em pedacos. python monta_cenario.py objetos|fundos|mapa|ui"""
import sys
from pixel import *
AMB = UIRA / 'assets/environments'; UI = UIRA / 'assets/ui'; B = 32; R = np.random.default_rng(5)
ALT = dict(arvore=430, arvore2=390, coreto=280, predio=440, onibus=165, cerca=74, poste=200, placa=104, santuario=205, bau=54, bau2=66, alavanca=66, espinhos=50, raizes=300, samambaia=62, pedras=66, portal=180, estatua=132, lanca_raiz=96)
# fases 2 a 5: altura final de cada objeto, e as cores que mudam de uma regiao para outra
ALTR = dict(ducke=dict(arvore=500, arvore2=400, tronco=112, torre=430, toca=190, samambaia=66, pedras=78, ossos=58, rachada=0, muralha=0),
 distrito=dict(tanque=330, chamine=520, caldeira=200, maquina=150, tubos=210, sucata=74, barris=62, poste=205, rachada=0, muralha=0, raizes=300, movel=-190, bico=26, prensa=-190, espinhos=60, braseiro=98),
 porto=dict(armazem=300, guindaste=430, barco=170, barco2=100, estacas=92, conteiner=172, caixas=92, poste=205, rachada=0, muralha=0, raizes=300, boia=-190, espinhos=58),
 ponta=dict(hotel=470, hotel2=430, balaustrada=66, palmeira=330, quiosque=180, destrocos=66, estatua=140, poste=205, rachada=0, muralha=0, raizes=300, espelho=150, oculta=-190, espinhos=52))
COR = dict(mindu=dict(musgo=(44, 72, 34), raiz=((40, 34, 24), (36, 58, 32)), cipo=((66, 92, 46), (50, 72, 38), (84, 78, 48)), folha=((64, 128, 58), (36, 84, 42)), cog=((70, 205, 130), (26, 92, 70), (190, 255, 205)), ar=(12, 26, 24), previa=(96, 128, 112)),
 ducke=dict(musgo=(48, 82, 30), raiz=((46, 36, 22), (40, 66, 28)), cipo=((62, 88, 40), (46, 66, 32), (88, 74, 44)), folha=((78, 138, 52), (42, 88, 36)), cog=((240, 150, 60), (120, 60, 30), (255, 226, 160)), ar=(12, 26, 20), previa=(96, 134, 104)),
 distrito=dict(musgo=(86, 50, 26), raiz=((44, 40, 38), (70, 44, 26)), cipo=((92, 88, 84), (52, 50, 50), (112, 78, 50)), folha=((70, 110, 48), (40, 70, 34)), cog=((255, 140, 50), (120, 50, 22), (255, 232, 160)), ar=(34, 22, 18), previa=(150, 112, 88)),
 porto=dict(musgo=(28, 78, 70), raiz=((34, 40, 38), (28, 66, 56)), cipo=((104, 92, 66), (76, 66, 48), (122, 108, 78)), folha=((58, 132, 104), (32, 84, 74)), cog=((90, 225, 235), (24, 92, 110), (215, 255, 255)), ar=(10, 28, 34), previa=(86, 122, 132)),
 ponta=dict(musgo=(94, 82, 78), raiz=((56, 48, 48), (74, 66, 76)), cipo=((104, 92, 84), (76, 66, 66), (128, 112, 98)), folha=((116, 124, 82), (76, 82, 62)), cog=((226, 150, 255), (104, 60, 130), (255, 228, 255)), ar=(30, 24, 40), previa=(140, 126, 156)))
def arq(d, n, reg): return SAI / (f'{d}/{n}_s1.png' if reg == 'mindu' else f'{d}/{n}_{reg}_s1.png')
def objetos_de(reg):
    from bichos import sombra_fora
    for n, h in ALTR[reg].items():
        cru = Image.open(arq('obj', n, reg)).convert('RGB'); im = recorta(arq('obj', n, reg)); im[:9, :, 3] = im[-9:, :, 3] = 0; im[:, :9, 3] = im[:, -9:, 3] = 0
        if n in ('oculta', 'rachada', 'muralha', 'espelho'):      # luz lilas dentro da peca nao e fundo: so apaga o que encosta na beira da imagem
            q, l, _, _ = cv2.connectedComponentsWithStats((im[..., 3] < 128).astype(np.uint8), connectivity=4); d = l != l[2, 2]; 
            if n == 'oculta': ys, xs = np.nonzero(d); d[ys.min():ys.max() + 1, xs.min():xs.max() + 1] = True
            im[..., 3] = np.where(d, 255, 0); im[..., :3] = np.where((d & (cv2.erode(d.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0))[..., None], np.array(cru, np.float32), im[..., :3])
        im = enxuga(sombra_fora(im))
        if n not in ('movel', 'boia', 'oculta', 'bico', 'espelho', 'muralha', 'rachada'): im[..., :3] = 255 * (im[..., :3] / 255) ** (.72 if h > 150 else .8)
        if h == 0:      # parede quebravel: um trecho central na proporcao do vao
            H, W = im.shape[:2]; k = min(H, int(W * 1.62)); im = im[(H - k) // 2:(H - k) // 2 + k]; im = menor(im, w=96)
        elif h < 0:
            im = menor(im, w=-h)
            if n != 'prensa': de = (im[..., 3] > 128).mean(1); im = im[int(np.argmax(de > .8)):]      # o topo e onde se pisa
        else: im = menor(im, h)
        salva(enxuga(im), AMB / f'{n}_{reg}.png')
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
def ler(n, reg='mindu'): return np.array(Image.open(arq('fundo', n, reg)).convert('RGB')).astype(np.float32)
def tapa(m, n=500):
    """Fecha furinhos do recorte que pareciam pontos brancos no meio da mata."""
    k, l, st, _ = cv2.connectedComponentsWithStats((m[..., 3] < 128).astype(np.uint8), connectivity=4); f = np.isin(l, [i for i in range(1, k) if st[i, 4] < n]).astype(np.uint8)
    c = cv2.inpaint(m[..., :3].clip(0, 255).astype(np.uint8), cv2.dilate(f, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA); m[..., :3] = np.where(f[..., None] > 0, c, m[..., :3]); m[..., 3][f > 0] = 255; return m
def fundos(reg='mindu'):
    z = '' if reg == 'mindu' else '_' + reg; Image.fromarray(laco(ler('longe', reg), 420).clip(0, 255).astype(np.uint8)).save(AMB / f'fundo_longe{z}.png')
    m = recorta(arq('fundo', 'meio', reg))
    if z:      # o motor escureceu o magenta: apaga pela matiz medida nele mesmo, nao pelo brilho
        cru = ler('meio', reg); s = np.maximum(cru.sum(-1, keepdims=True), 1); c = cru / s; r, g, b = c[..., 0], c[..., 1], c[..., 2]; mg = (np.minimum(r, b) - g > .06) & (r > .36); ref = np.median(c[mg], 0); perto = (np.abs(c - ref).sum(-1) < (.13 if reg != 'ponta' else .10)) & (s[..., 0] > 90); perto = cv2.morphologyEx(perto.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m[..., 3][cv2.dilate(perto, np.ones((3, 3), np.uint8)) > 0] = 0; k = (m[..., 0] > m[..., 1] * 1.35) & (m[..., 2] > m[..., 1] * 1.1) & (reg != 'ponta'); m[..., 0] = np.where(k, m[..., 1] * 1.1, m[..., 0]); m[..., 2] = np.where(k, np.minimum(m[..., 2], m[..., 1] * 1.15), m[..., 2])
    m = laco(m); m[..., :3] = m[..., :3] * .62 + np.float32(COR[reg]['ar']) * .38; m[..., 3] = np.where(m[..., 3] > 110, 255, 0); m = tapa(m); Image.fromarray(m.astype(np.uint8)).save(AMB / f'fundo_meio{z}.png')
    a = ler('arena', reg); H, W = a.shape[:2]; x = np.arange(W); al = np.clip(np.minimum(x, W - 1 - x) / 190, 0, 1)[None] * np.clip(np.arange(H) / 130, 0, 1)[:, None]; Image.fromarray(np.dstack([a * .85, al * 255]).astype(np.uint8)).save(AMB / f'fundo_arena{z}.png')
    if z: return
    def ruido(w, h, e): n = R.random((h // e + 2, w // e)).astype(np.float32); n = np.concatenate([n, n[:, :2]], 1); return cv2.resize(n, ((w // e + 2) * e, (h // e + 2) * e), interpolation=cv2.INTER_CUBIC)[:h, e // 2:w + e // 2]
    W, H = 1280, 320; n = sum(ruido(W, H, e) * v for e, v in ((160, .5), (80, .3), (40, .2))); al = np.clip((n - .42) * 2.2, 0, 1) * np.sin(np.linspace(0, np.pi, H))[:, None]; al = np.round(al * 10) / 10
    Image.fromarray(np.dstack([np.full((H, W, 3), 225, np.uint8), (al * 150).astype(np.uint8)])).save(AMB / 'nevoa.png')
def ruido2(h, w, e, a):
    n = R.random((h // e + 3, w // e + 3)).astype(np.float32); return (cv2.resize(n, ((w // e + 3) * e, (h // e + 3) * e), interpolation=cv2.INTER_CUBIC)[:h, :w] - .5) * 2 * a
def esteios(tras, S, m, tabua, COR_):
    """Prende cada tabua solta: esteios ate o chao quando ele esta perto; senao, cipos ate o teto, outra tabua ou a copa."""
    A = np.random.default_rng(23); h, w = S.shape; H, W = tras.shape[:2]; viga = tabua[6:20, 60:400].transpose(1, 0, 2)
    def ponto(x, y, c):
        if 0 <= x < W and 0 <= y < H: tras[y, x, :3] = c; tras[y, x, 3] = 255
    for x, y, n in m['plataformas']:
        if S[y, x - 1] and S[y, x + n]: continue                  # ponte: apoiada nas duas pontas
        luz = .62 if y > m['caverna_y'] else .8
        for lado, cx in ((1, x * B + 17), (-1, (x + n) * B - 17)):
            col = cx // B; chao = next(k for k in range(y + 1, h) if S[k, col]); topo = next((k for k in range(y - 1, -1, -1) if S[k, col]), -1); outra = max([q[1] for q in m['plataformas'] if q[1] < y and q[0] <= col < q[0] + q[2]] + [-1])
            if chao - y <= 4:
                g = 11; Y0, Y1 = y * B + 12, chao * B + 8; X = cx - g // 2
                for yy in range(Y0, Y1):
                    f = viga[(yy + col * 37) % len(viga), :g, :3] * luz * 1.25; f[0] = f[-1] = (10, 10, 9); f[1] *= 1.25; f[-2] *= .6
                    for i in range(g): ponto(X + i, yy, f[i])
                for k in range(26):                               # mao-francesa entre o esteio e a tabua
                    for i in range(7): ponto(cx + lado * (k + 3), Y0 + 32 - k + i, (10, 10, 9) if i in (0, 6) else np.float32([74, 60, 44]) * luz * (1.15 if i < 3 else .85))
                for k in range(6): ponto(cx - 6 + k * 2, Y0 + 40, (52, 92, 44)); ponto(cx - 6 + k * 2, Y0 + 41, (30, 56, 30))
            else:
                y0 = max(topo + 1, outra, 0) * B; y1 = y * B + 6; f = A.random() * 6
                for yy in range(y0, y1):
                    X = int(round(cx + np.sin(yy * .021 + f) * 3 * min(1, (y1 - yy) / 40, (yy - y0) / 40 + .2))); t = (yy // 4 + (yy % 4 > 1)) % 3
                    for i in range(6): ponto(X - 3 + i, yy, (9, 14, 10) if i in (0, 5) else np.float32(COR_['cipo'][(t + i) % 3]) * luz)
                    if yy % 27 == 5 and A.random() < (.75 if m['nome'] in ('Parque do Mindu', 'Reserva Adolpho Ducke') else .2):           # folhinhas
                        s = 1 if A.random() < .5 else -1
                        for i in range(8):
                            for j in range(-2, 3):
                                if abs(j) <= 2 - abs(i - 3.5) / 2: ponto(X + s * (3 + i), yy + j + i // 2, np.float32(COR_['folha'][0 if j < 1 else 1]) * luz)
                for k in range(8):                                # no em volta da tabua
                    for i in range(-5, 6): ponto(cx + i, y1 - 8 + k, (10, 14, 10) if k in (0, 7) or abs(i) == 5 else np.float32([92, 84, 50]) * luz * (1.1 if k % 3 else .7))
def mapa(nome='mindu'):
    COR_ = COR[nome]; global R; R = np.random.default_rng(5)
    m = json.loads((UIRA / f'resources/mapas/{nome}.json').read_text('utf8')); w, h = m['largura'], m['altura']; S = np.ones((h, w), bool)
    for k, v in (('ar', False), ('solido', True)):
        for x, y, a, b in m[k]: S[y:y + b, x:x + a] = v
    H, W = h * B, w * B; yy, xx = np.mgrid[0:H, 0:W].astype(np.int32); nx, ny = ruido2(H, W, 14, 4), ruido2(H, W, 14, 4)
    bate = lambda S: S[np.clip((yy + ny).astype(int) // B, 0, h - 1), np.clip((xx + nx).astype(int) // B, 0, w - 1)]
    t = np.array(Image.open(arq('tile', 'terra', nome)).convert('RGB').crop((0, 0, 768, 768) if nome != 'ponta' else (14, 14, 754, 754)).resize((448, 448), Image.BOX)).astype(np.float32); t = np.concatenate([t, t[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0); T = np.tile(t, (H // t.shape[0] + 1, W // t.shape[1] + 1, 1))[:H, :W]
    rmus = ruido2(H, W, 9, 3)
    def terra(M):
        d = cv2.distanceTransform(M.astype(np.uint8), cv2.DIST_L2, 5); lum = .10 + .95 * np.exp(-d / 34); lum = np.round(lum * 14) / 14; F = T * lum[..., None] + np.float32([5, 10, 10]) * (1 - np.clip(lum, 0, 1))[..., None]
        borda = (d < 3); F[borda] = F[borda] * .22; mus = (d >= 3) & (d < 7 + rmus); F[mus] = F[mus] * .65 + np.float32(COR_['musgo']) * .5
        return np.dstack([F, M * 255.]).astype(np.float32)
    M = bate(S); frente = terra(M)
    # faixa do piso: lajes e capim da arte gerada, alinhadas com o topo do bloco
    c = recorta(arq('tile', 'chao', nome)); dens = (c[..., 3] > 128).mean(1); topo = int(np.argmax(dens > .93)); e = .40; c = menor(c, w=int(c.shape[1] * e)); topo = round(topo * e); c = laco(c, 90); L = 46; cima = min(topo, 26); faixa = c[topo - cima:topo + L].copy(); faixa[-14:, :, 3] *= np.linspace(1, 0, 14)[:, None]; faixa = realca(faixa); fw = faixa.shape[1]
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
                    px, py, n = x * B + R.integers(0, B), (y + 1) * B - 5, R.integers(8, 54); f = R.random() * 6; cor = np.float32(COR_['raiz'][0 if R.random() < .6 else 1])
                    for k in range(n):
                        X = int(px + np.sin(k * .14 + f) * 3 * k / n); g = 3 if k < n * .4 else 2
                        if 0 <= X < W - 3 and py + k < H: frente[py + k, X:X + g, :3] = cor * (1.25 if g == 2 else 1); frente[py + k, X:X + g, 3] = 255; frente[py + k, X, :3] *= .5
    p = recorta(arq('tile', 'ponte', nome)); p = enxuga(p); p = menor(p, w=470); de = (p[..., 3] > 128).mean(1); y0 = int(np.argmax(de > .8)); p = realca(p[max(0, y0 - 3):y0 + 31])
    for x in range(p.shape[1]):      # a madeira vergava nas pontas: sobe cada coluna ate a linha onde se pisa
        k = int(np.argmax(p[:, x, 3] > 120)) if (p[:, x, 3] > 120).any() else 3
        if k > 3: p[:, x] = np.concatenate([p[k - 3:, x], np.zeros((k - 3, 4), p.dtype)])
    for x, y, n in m['plataformas']:
        n *= B; q = np.concatenate([p[:, :n // 2], p[:, p.shape[1] - (n - n // 2):]], 1); r = frente[y * B - 3:y * B - 3 + len(q), x * B:x * B + n]; a = q[..., 3:] > 120; r[:] = np.where(a, np.dstack([q[..., :3] * (.75 if y > m['caverna_y'] + 1 else 1), np.full(q.shape[:2], 255.)]), r)
    for lx, ly in m.get('luzes', []):
        for k in range(5):
            X, g = int(lx * B + (k - 2) * 9 + R.integers(-3, 4)), int(R.integers(5, 14)); Y = int(ly * B) + 1; cw = int(R.integers(3, 6))
            if ly % 1: continue
            frente[Y - g:Y, X:X + 2] = (112, 132, 112, 255); la = cw + 1; al_ = la - 1      # cogumelo: haste e chapeu redondo
            for j in range(al_):
                l_ = int(round(la * np.sqrt(1 - ((al_ - 1 - j) / al_) ** 2))); frente[Y - g - al_ + j, X + 1 - l_:X + 1 + l_] = (*COR_['cog'][0], 255) if j < al_ - 1 else (*COR_['cog'][1], 255)
            frente[Y - g - al_ + 1, X - 1:X + 1] = (*COR_['cog'][2], 255)
    # fundo da caverna
    g = laco(ler('caverna', nome), 260); G = np.tile(g, (H // g.shape[0] + 2, W // g.shape[1] + 1, 1))[g.shape[0] - (26 * B) % g.shape[0]:][:H, :W]; da = cv2.distanceTransform((~M).astype(np.uint8), cv2.DIST_L2, 5); G = G * (.42 + .38 * np.clip(da / 70, 0, 1))[..., None]
    al = np.clip((yy - 26.1 * B) / (1.6 * B), 0, 1) * 255
    for x, y, a, b in m.get('salas', []): al[y * B - 8:(y + b) * B + 8, x * B:(x + a) * B] = 255; al[(y + b) * B:28 * B, x * B:(x + a) * B] = 255 if y + b == 26 else al[(y + b) * B:28 * B, x * B:(x + a) * B]      # parede do fundo de galpao, tunel e hotel
    tras = np.dstack([G, al]); vaz = cv2.erode(M.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; esteios(tras, S, m, p, COR_); tras[vaz] = 0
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
        if o['t'] not in ('ilusao', 'falso'): continue
        x, y, a, b = o['x'], o['y'], o['w'], o['h']; S2 = S.copy(); S2[y - b:y, x:x + a] = True; il = terra(bate(S2)); Y0, Y1, X0, X1 = (y - b - 1) * B, y * B, x * B - 16, (x + a) * B + 16
        q = il[Y0:Y1, X0:X1].copy(); cap = frente[Y1 - cima:Y1, X0:X1]; k = cap[..., 3:] > 110; q[-cima:] = np.where(k, cap, q[-cima:]); Image.fromarray(q.clip(0, 255).astype(np.uint8)).save(AMB / ('ilusao.png' if nome == 'mindu' else f'ilusao_{nome}_{x}.png'))
    v = Image.fromarray(tras.clip(0, 255).astype(np.uint8)); v.alpha_composite(Image.fromarray(frente.clip(0, 255).astype(np.uint8))); b = Image.new('RGBA', v.size, (*COR_['previa'], 255)); b.alpha_composite(v); b.convert('RGB').resize((W // 4, H // 4), 3).save(FONTE / f'mapa_{nome}.png'); print(len(idx), 'pedacos')
def ui():
    def c(f, cx, n, t=128): Image.open(REFS / f'{f}.webp').convert('RGB').crop(cx).resize((t, t), 3).save(UI / f'{n}.png')
    c(1, (650, 206, 800, 356), 'retrato_uira'); c(12, (88, 128, 198, 238), 'poder_passo'); c(9, (45, 688, 172, 815), 'elmo')
    for n, cx in (('curupira_s2', (190, 205, 670, 685)), ('araci_s1', (60, 40, 740, 720))):      # rosto no centro do quadro (retratos.py)
        Image.open(SAI / f'retratos/{n}.png').convert('RGB').crop(cx).resize((128, 128), 3).save(UI / f"retrato_{n.split('_')[0]}.png")
    for i, n in enumerate(('furia', 'chama', 'aguas', 'reflexo')): c(12, (304 + 216 * i, 128, 414 + 216 * i, 238), 'poder_' + n)
    for i, n in enumerate(('ombreiras', 'bracadeiras', 'mascara', 'luvas')): c(9, (207 + 162 * i - (i > 1) * 0, 688, 334 + 162 * i, 815), n)
    for n, s in dict(yarai=1, maira=1, bento=2, raul=1, mapinguari=2, boitata=1, iara=1, boto=1).items(): Image.open(SAI / f'retratos/{n}_s{s}.png').convert('RGB').crop((40, 30, 728, 718) if n != 'boitata' else (30, 30, 738, 738)).resize((128, 128), 3).save(UI / f'retrato_{n}.png')
    l = recorta(SAI / 'uira/est1b_s1.png'); xs = np.nonzero((l[..., 3] > 128).any(0))[0]; X = xs.max(); ys = np.nonzero(l[:, X - 60:X, 3].max(1) > 128)[0]; Y = int(ys.mean()); l = np.pad(l, ((200, 200), (0, 200), (0, 0)))[Y + 200 - 110:Y + 200 + 110, X - 200:X + 20]; f = Image.new('RGBA', (220, 220), (18, 27, 34, 255)); f.alpha_composite(Image.fromarray(l.clip(0, 255).astype(np.uint8))); f.convert('RGB').rotate(38, 3, fillcolor=(18, 27, 34)).resize((128, 128), 3).save(UI / 'lanca.png')
    q = np.asarray(Image.open(REFS / '8.webp').convert('RGB').crop((905, 235, 1075, 405)).resize((128, 128), 3)); f = cv2.medianBlur(q, 31); k = (np.abs(q.astype(int) - f).max(-1, keepdims=True) < 26) & (q.max(-1, keepdims=True) < 90)      # tira a grade da folha, mantem o brilho
    Image.fromarray(np.where(k, f, q).astype(np.uint8)).save(UI / 'retrato_taina.png')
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
    if sys.argv[1] == 'regiao':
        for r in sys.argv[2:]: objetos_de(r); fundos(r); mapa(r)
    elif sys.argv[1] == 'mapa': mapa(*sys.argv[2:])
    else:
        for a in sys.argv[1:]: globals()[a]()
