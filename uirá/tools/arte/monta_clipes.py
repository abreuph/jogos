"""Folhas dos chefes a partir dos clipes de movimento (clipes.py). python monta_clipes.py <chefe>
Receita: animacao -> (laco, 'clipe:quadros@ticks[,quadros@ticks] ...'). Quadros: 0-6, 3, 6-2 (de tras para frente), 0-16/2 (pulando)."""
import sys, re, json, functools
from pixel import *
import clipes, movimento as mv
L, F = True, False
R = dict(
 curupira=dict(
    parado=(L, 'parado:0-15@4'), corre=(L, 'velha:corre@2.5'), prepara=(F, 'agacha:0@3,3-15/4@4,16@30'), investe=(L, 'velha:investe'), freia=(F, 'dispara:16@6 freia:15-16@4,16@20'),
    corte_prep=(F, 'arma:1-3@3,8-16/2@3,16@30'), corte1=(F, 'desce:2-8/2@2,9-16/3@4,16@20'), corte2=(F, 'sobe:3-6@2,8-16/4@4 volta2:7-13@3,16@20'),
    pula=(F, 'pula:3@2,6-10/2@3,13-16@3,16@30'), cai=(F, 'mergulha:3-9/2@2.5,12@3,16@30'), cai_fim=(F, 'pousa:4-5@3,6@12 levanta:3-4@4,15-16@5,16@20'),
    raiz_prep=(F, 'bate:5-10@3,16@20'), raiz=(L, 'solo:0-15@3'), soca=(F, 'soca:1-6@1.5,9@3,16@20'), clone=(L, 'ri:0-15@3'), ri=(L, 'ri:0-15@3'), assobia_prep=(F, 'leva:1@3,8-16/2@3,16@10'), assobia=(L, 'assobia:0-15@4'),
    fogo0=(F, 'chama:0@4 velha:fogo0'), fogo1=(F, 'lanca:13-16@4'), dor=(F, 'apanha:0-16/2@4,16@30'), cansado=(L, 'tonto:0-15@5'), purifica=(L, 'paz:0-15@7'), livre=(L, 'livre:0-15@7')),
 iara=dict(
    parado=(L, 'parado:0-15@5'), anda=(L, 'parado:0-15@4'), nada=(L, 'nada:0-15@3'), conjura_prep=(F, 'ergue:0@3,2-10/2@3,16@30'), conjura=(F, 'lanca:0@2,8-15@2,16@14 volta:1-2@3,8-16/2@3'), mergulho=(F, 'vira:1-16/2@2.5,16@10'),
    sobe=(F, 'desvira:1-3@2,7-15/2@2.5,16@10'), cauda_prep=(F, 'recua:1-16/2@3,16@30'), cauda=(F, 'velha:cauda'), canta0=(F, 'leva:1-4@3,8-16/2@3,16@20'), canta=(L, 'canta:0-15@5'), dor=(F, 'apanha:0@3,5-15/2@4,16@30'), cansado=(L, 'tonto:0-15@5'),
    ruge=(F, 'abre:1-16/2@2.5,16@30'), purifica=(L, 'purifica:0-15@7'), livre=(L, 'livre:0-15@7')),
 boto=dict(
    parado=(L, 'parado:0-15@5'), anda=(L, 'velha:anda'), estala=(F, 'estala:0@2,2-14/4@4,16@30'), gira=(L, 'giro:0-11@2'), conjura_prep=(F, 'leque:0@3,4-13/3@3,16@30'), conjura=(L, 'velha:conjura'), reverencia=(F, 'velha:reverencia'),
    golpe_prep=(F, 'arma:0-1@4,9-10@4,16@30'), golpe=(F, 'chuta:7-10@1,12-14/2@1.5,16@10 desce:1-4@2,10-16/3@4'), dor=(F, 'apanha:0-3@3,6-7@3,10-14/2@4,16@30'), cansado=(L, 'tonto:0-15@5'), ruge=(L, 'giro:0-11@2'), purifica=(L, 'purifica:0-15@7'), livre=(L, 'livre:0-15@7')),
 botof=dict(
    parado=(L, 'parado:0-15@5'), anda=(L, 'velha:anda'), corre=(L, 'velha:corre'), garra_prep=(F, 'puxa:0@3,2-6@3,8-14/3@4,16@30'), garra1=(F, 'garra:3-5@1.5,8-10@1.5,14@2,16@4 recolhe:2-4@2,8@3,10-16/3@3'), garra2=(F, 'sobe:6-10@1.5,13@2,16@8 volta:1-4@3,8-16/4@4'),
    investe_prep=(F, 'agacha:0@3,4-14/2@3,16@30'), investe=(L, 'velha:investe@3'), salta=(F, 'salta:2-3@2,11-15@2,16@20'), cai=(L, 'arco:13-16@3,15-14@3'), pousa=(F, 'pousa:3@2,5@2,8@8 levanta:3@3,5-15/3@3,16@20'),
    ruge=(L, 'velha:ruge'), dor=(F, 'apanha:0@3,2@3,8-14/2@4,16@30'), cansado=(L, 'tonto:0-15@5'), estala=(L, 'velha:estala')),
 mapinguari=dict(
    parado=(L, 'parado:0-15@5'), anda=(L, 'velha:anda'), corre=(L, 'velha:corre'),
    esmaga_prep=(F, 'ergue:0-6@3,14-16@3,16@40'), esmaga=(F, 'esmaga:3-13/2@1.4,14-16@2,16@26 levanta:1-16/2@4'),
    pisa=(F, 'pousa:8-13@2,14-16@3,16@30'), pula=(F, 'pula:1-3@3,9-15/2@3,16@40'), garra_prep=(F, 'puxa:0-3@4,8-14/2@4,16@40'), garra1=(F, 'garra:2-4/2@1.5,6-8@1.5,16@4 recolhe:2-16/3@3,16@30'), garra2=(F, 'sobe:1-16/3@1.5,16@8 volta:1-4@3,9-15/2@4'),
    agarra_prep=(F, 'puxa:0-3@4,8-14/2@4,16@40'), agarra=(F, 'agarra:1-5/2@2,14-15@2,16@14 solta:1-2@3,9-15/2@4'), aperta=(L, 'aperta1:0-15/2@3'), ruge_prep=(F, 'inspira:0-16/2@3,16@20'), ruge=(L, 'ruge:0-15@3'),
    dor=(F, 'apanha:1-2@3,7-13/2@4,16@40'), cansado=(L, 'tonto:0-15@5'), purifica=(L, 'purifica:0-15@7'), livre=(L, 'livre:0-15@7')),
)
FORA = dict(curupira=dict(esc=.2, fundo='magenta'), mapinguari=dict(esc=.36, vao=14, velk=.36 / .47), iara=dict(esc=.27, chao=False, vao=5), boto=dict(esc=.215, vao=0, fino=8), botof=dict(esc=.29, vao=0, fino=12))

def solta_fundo(rgb, vao=6, fino=0):
    """Fundo claro liso: sai o que encosta na borda e os vaos fechados (entre braco e corpo) da mesma cor."""
    a = rgb.astype(np.float32); H, W = a.shape[:2]; b = np.concatenate([a[:6].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]); cor = np.median(b, 0)
    dif = np.abs(a - cor).max(-1); sat = a.max(-1) - a.min(-1); claro = (dif < 26) & (sat < 22)
    if fino:      # roupa branca sobre fundo quase branco: compara com o fundo naquele ponto, com folga pequena
        yy, xx = np.mgrid[0:H, 0:W] / np.float32(H); g = np.dstack([np.ones_like(yy), xx, yy, xx * yy, xx ** 2, yy ** 2]); bo = np.zeros((H, W), bool); bo[:8] = bo[:, :8] = bo[:, -8:] = bo[-8:] = True
        bo &= dif < 26; fu = g @ np.linalg.lstsq(g[bo], a[bo], rcond=None)[0]; dif = cv2.GaussianBlur(np.abs(a - fu).max(-1), (0, 0), .8); claro = dif < fino
    n, l, st, _ = cv2.connectedComponentsWithStats(claro.astype(np.uint8), connectivity=4); fora = np.zeros((H, W), bool); toca = set(np.unique(np.concatenate([l[0], l[:, 0], l[:, -1], l[-1]]))) - {0}
    for i in range(1, n):
        if i in toca: fora |= l == i
        elif st[i, 4] > 45 and dif[l == i].mean() < 7: fora |= l == i
    if vao:      # chefe sem partes brancas: todo resto claro e sem cor e fundo borrado
        lv = ((a.min(-1) > 150) & (sat < 46)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(lv, connectivity=8)
        for i in range(1, n):
            if st[i, 4] > vao * 6: fora |= cv2.dilate((l == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    m = ~fora; m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    halo = m.astype(bool) & (cv2.dilate(fora.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (a.min(-1) > 150)      # franja clara do contorno
    m[halo] = 0
    for _ in range(3):      # come a franja clara que restou em volta
        b = (m > 0) & (cv2.dilate((m == 0).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (a.min(-1) > 105) & (sat < 60); m[b] = 0
    n, l, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n > 1:
        g = st[1:, 4].max()
        for i in range(1, n):
            if st[i, 4] < g * .30: m[l == i] = 0      # borroes soltos em volta
    return np.dstack([a, m * 255.]).astype(np.float32)

def quadros(txt):
    for p in txt.split():
        c, r = p.split(':')
        if c == 'velha': yield c, r.split('@')[0], float(r.split('@')[1]) if '@' in r else 0; continue
        for q in r.split(','):
            q, t = q.split('@'); f, *s = q.split('/'); s = int(s[0]) if s else 1; x = [int(i) for i in f.split('-')]
            for i in (range(x[0], x[-1] + (1 if x[-1] >= x[0] else -1), s if x[-1] >= x[0] else -s)): yield c, i, float(t)

@functools.lru_cache(None)
def velha(n, k=1):
    d = UIRA / 'arte_fonte/folhas_velhas'; j = json.loads((d / f'{n}.json').read_text('utf8')); im = np.array(Image.open(d / f'{n}.png').convert('RGBA'))
    if k == 1: return j, im
    cw, ch = j['celula']; co = j['colunas']; w, h = int(cw * k + 1), int(ch * k + 1); L = im.shape[0] // ch; o = np.zeros((L * h, co * w, 4), np.uint8)      # chefe que mudou de tamanho
    for y in range(L):
        for x in range(co):
            c = im[y * ch:y * ch + ch, x * cw:x * cw + cw].astype(np.float32); q = realca(reduz(c, (0, 0), k, (w, h), (0, 0))); q[..., 3] = np.where(q[..., 3] > 120, 255, 0); o[y * h:y * h + h, x * w:x * w + w] = q.clip(0, 255)
    j['celula'] = [w, h]; j['pivo'] = [int(v * k) for v in j['pivo']]; return j, o

def farelo(q):
    """Tira pontos soltos que sobram depois de reduzir."""
    k, l, st, _ = cv2.connectedComponentsWithStats((q[..., 3] > 120).astype(np.uint8), connectivity=8); g = st[1:, 4].max() if k > 1 else 0
    for i in range(1, k):
        if st[i, 4] < g * .08: q[l == i] = 0
    return q

def ondula(im, fase):
    """Nado: a onda nasce no quadril e cresce ate a nadadeira; bracos e rosto quase nao mexem."""
    H, W = im.shape[:2]; ys, xs = np.nonzero(im[..., 3] > 128); x0, x1 = xs.min(), xs.max(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); t = np.clip((x1 - xx) / max(x1 - x0, 1), 0, 1)
    dy = (3 + 30 * np.clip((t - .3) / .7, 0, 1) ** 1.5) * np.sin(fase - 4.2 * t); pm = im.copy(); pm[..., :3] *= im[..., 3:] / 255; o = cv2.remap(pm, xx, (yy - dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    al = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / al, 0, 255); return o

def monta(n):
    c = FORA[n]; k = c['esc'] / clipes.GEO[n][0]; tam, piv = clipes.GEO[n][1], clipes.GEO[n][2]; W, H = int(tam[0] * k * 1.5) // 2 * 2, int(tam[1] * k * 1.3) // 2 * 2; pc = (W // 2, int(H * .86)); feitos, chave, anims = [], {}, {}
    for a, (laco, txt) in R[n].items():
        l = []
        for cl, i, t in quadros(txt):
            if cl == 'velha':      # animacao da folha anterior que continua boa
                vj, vi = velha(n, c.get('velk', 1))
                for q, vt in vj['anims'][i]['quadros']:
                    if ('velha', q) not in chave:
                        cw, ch = vj['celula']; im = vi[q // vj['colunas'] * ch:, q % vj['colunas'] * cw:][:ch, :cw]; o = np.zeros((H, W, 4), np.float32); pe = int(np.nonzero((im[..., 3] > 128).sum(1) > 1)[0].max() + 1) if c.get('chao', True) else vj['pivo'][1]
                        dx, dy = pc[0] - vj['pivo'][0], pc[1] - pe; ys, xs = np.nonzero(im[..., 3] > 128); ok = (ys + dy >= 0) & (ys + dy < H) & (xs + dx >= 0) & (xs + dx < W); o[ys[ok] + dy, xs[ok] + dx] = im[ys[ok], xs[ok]]; chave['velha', q] = len(feitos); feitos.append(o)
                    l.append([chave['velha', q], t or vt])
                continue
            if (cl, i) not in chave:
                if cl.startswith('='): im = solta_fundo(clipes.quadro(n, cl[1:]), c.get('vao', 6), c.get('fino', 0))
                elif cl == 'giro':      # pirueta num pe so: a silhueta afina, vira de costas e abre de novo
                    im = solta_fundo(np.array(Image.open(mv.MOV / n / 'arma/16.png').convert('RGB')), c.get('vao', 6), c.get('fino', 0)); s = np.cos(2 * np.pi * i / 12 + .15); s = np.sign(s) * max(abs(s), .3); m_ = im[..., 3] > 128; yb = np.nonzero(m_.any(1))[0].max(); xb = float(np.nonzero(m_[yb - 6:yb + 1].any(0))[0].mean())
                    im[..., :3] *= im[..., 3:] / 255; im = cv2.warpAffine(im, np.float32([[s, 0, xb - s * xb], [0, 1, 0]]), im.shape[1::-1]); im[..., :3] = np.clip(im[..., :3] / (np.maximum(im[..., 3:], 1) / 255), 0, 255) * (1 if s > 0 else .8)
                else: im = solta_fundo(np.array(Image.open(mv.MOV / n / cl / f'{i:02d}.png').convert('RGB')), c.get('vao', 6), c.get('fino', 0))
                if n == 'iara' and cl == 'nada': im = ondula(im, 2 * np.pi * i / 16)
                y = piv[1]
                if c.get('chao', True): y = float(np.nonzero((im[..., 3] > 128).sum(1) > 2)[0].max() + 1)
                chave[cl, i] = len(feitos); feitos.append(realca(reduz(im, (piv[0], y), k, (W, H), pc)))
            l.append([chave[cl, i], t])
        anims[a] = dict(loop=laco, quadros=l)
    m = np.max([q[..., 3] > 120 for q in feitos], 0); ys, xs = np.nonzero(m); x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(H, max(ys.max() + 3, pc[1] + 4))
    feitos = [farelo(q[y0:y1, x0:x1].copy()) for q in feitos]; pal = paleta(feitos, 56); w, h = int(x1 - x0), int(y1 - y0)
    atlas(n, [aplica(q, pal) for q in feitos], anims, [w, h], [int(pc[0] - x0), int(pc[1] - y0)], max(1, min(12, 4000 // w))); print(n, len(feitos), 'quadros', w, h)
if __name__ == '__main__':
    for n in sys.argv[1:]: monta(n)
