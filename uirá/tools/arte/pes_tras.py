"""Curupira da lenda: anda para a frente com os pes virados para tras (calcanhar na frente, dedos atras).
O pe sai do proprio desenho dele (pose clone), e recolocado em cada tornozelo apontando para o lado contrario do rosto."""
from pixel import *
from corrida import sobre
TORNO = (484, 700); SOLA = 53      # tornozelo e altura da sola no desenho de origem
POL = [(460, 691), (510, 691), (578, 725), (578, 764), (450, 756), (452, 716)]
# pose: [(x, y do corte, direcao da canela em graus (90 = para baixo), giro (dedos sobem), escala, tom, chao, frente ou atras do corpo, x do tornozelo novo)]
C, A = True, False      # C = pe no chao; A = no ar
POSES = {
 'guarda': [(491, 700, 90, 0, 1.12, .86, C, 1), (160, 680, 115, 0, 1.25, 1, C, 1)],
 'corte0': [(537, 735, 90, 0, 1.08, .86, C, 1), (203, 716, 105, 0, 1.25, 1, C, 1)],
 'corte1': [(484, 706, 90, 0, 1.08, .86, C, 1), (142, 684, 125, 0, 1.25, 1, C, 1)],
 'corte2': [(452, 603, 172, 48, 1., .66, A, 0), (156, 676, 135, 22, 1.2, 1, A, 1)],
 'clone': [(484, 716, 90, 0, 1.08, .86, C, 1), (266, 703, 98, 0, 1.2, 1, C, 1)],
 'livre': [(456, 736, 90, 0, .95, .86, C, 1), (358, 722, 90, 0, 1.1, 1, C, 1)],
 'investe': [(371, 590, 90, 40, .95, .62, A, 0), (146, 610, 172, 42, 1.2, 1, A, 1)],
 'pula': [(410, 590, 165, 40, .9, .9, A, 1), (226, 636, 160, 36, 1.05, 1, A, 1)],
 'cai': [(172, 556, 135, 28, 1.15, .82, A, 1), (204, 636, 150, 28, 1.2, 1, A, 1)],
 'prepara': [(434, 602, 90, 0, 1.27, .86, C, 0)],
 'n_c_alto': [(474, 705, 90, 0, 1.10, .86, C, 1), (157, 684, 115, 0, 1.25, 1, C, 1)], 'n_c_meio': [(518, 713, 90, 0, 1.08, .86, C, 1), (157, 701, 115, 0, 1.22, 1, C, 1)],
 'n_c_fim': [(486, 680, 90, 0, 1.12, .86, C, 1), (140, 666, 118, 0, 1.25, 1, C, 1)], 'n_bate': [(497, 703, 90, 0, 1.08, .86, C, 1), (180, 700, 110, 0, 1.22, 1, C, 1)],
 'n_fogo0': [(469, 715, 90, 0, 1.05, .86, C, 1)], 'n_assobia': [(480, 705, 90, 0, 1.05, .86, C, 1)],
 'raiz': [(198, 638, 172, 52, 1.2, 1, A, 1)], 'purifica': [(262, 660, 175, 52, 1.2, 1, A, 1)], 'tonto': [(238, 640, 180, 62, 1.2, .9, A, 0)]}
_pe = None
def peca():
    global _pe
    if _pe is None:
        im = recorta(SAI / 'curupira/clone_s2.png'); m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(POL)], 255); im[..., 3] = np.minimum(im[..., 3], m); _pe = im
        im[..., :3] = np.clip(im[..., :3] * 1.14, 0, 255)
    return _pe
def poe(forma, x, y, giro, esc, tom):
    """Pe espelhado com o tornozelo em (x, y), cor pre-multiplicada."""
    q = peca().copy(); q[..., :3] *= q[..., 3:] / 255 * tom; r = np.radians(giro); c, s = cos(r) * esc, sin(r) * esc
    M = np.float32([[-c, -s, 0], [-s, c, 0]]); M[:, 2] = np.float32([x, y]) - M[:, :2] @ np.float32(TORNO); return cv2.warpAffine(q, M, (forma[1], forma[0]), flags=cv2.INTER_LINEAR)
from math import cos, sin
def vira(pose, im):
    if pose not in POSES: return im
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; im = im.copy(); chao = np.nonzero((im[..., 3] > 128).any(1))[0].max() + 1
    chao = {'prepara': 672, 'livre': 788}.get(pose, chao)
    tras, frente = np.zeros_like(im), np.zeros_like(im)
    for x, y, d, giro, e, tom, solo, fr in POSES[pose]:
        if pose[:2] == 'n_': y = chao - SOLA * e + 9      # corta a canela onde o tornozelo novo comeca
        r = np.radians(d); m = ((xx - x) * cos(r) + (yy - y) * sin(r) > 0) & (np.hypot(xx - x, yy - y) < 135)
        if pose == 'investe' and x > 300: m = (xx > 340) & (xx < 393) & (yy > 588) & (yy < 640)
        if pose == 'prepara': m = (xx > 368) & (xx < 530) & (yy < 690) & (yy > np.where(xx < 436, 606 - 20 * np.abs((xx - 372) % 26 / 13 - 1), 602))
        if pose == 'pula' and x > 300: m = (xx > 350) & (xx < 412) & (yy > 578) & (yy < 640) & ((xx - 350) * .5 + yy > 598)
        if pose == 'corte2' and x > 300: m = (xx > 411) & (xx < 452) & (yy > 585) & (yy < 720)
        if pose == 'tonto': m = (xx > 228) & (xx < 262) & (yy > 578) & (yy < 612)
        if pose == 'cai' and x < 190: m &= (xx - yy * .0 < 190) & (yy < 662) & ~((xx > 150) & (yy > 612))
        im[..., 3][m] = 0; p = poe(im.shape, x, chao - SOLA * e if solo else y, giro, e, tom)
        if fr: frente = sobre(frente, p)
        else: tras = sobre(tras, p)
    c = im.copy(); c[..., :3] *= c[..., 3:] / 255; o = sobre(sobre(tras, frente), c); a = np.maximum(o[..., 3:], 1) / 255; o[..., :3] = np.clip(o[..., :3] / a, 0, 255); return maior(o)
def sem_ponta(n, im):
    """Peito do pe antigo que sobrava na frente do tornozelo."""
    if n == 'n_assobia': im[704:, 508:, 3] = 0
    return im
if __name__ == '__main__':
    from monta import PES, SEM, SO_MAIOR
    W = Image.new('RGB', (5 * 480, 3 * 480), (90, 104, 104))
    for i, n in enumerate(POSES):
        im = recorta(SAI / f"curupira/{n}_s{SEM.get(('curupira', n), 1)}.png"); im = maior(im) if ('curupira', n) in SO_MAIOR else im; im = assenta(im, *PES['curupira', n]) if ('curupira', n) in PES else im
        q = Image.fromarray(vira(n, im).astype(np.uint8)).resize((480, 480)); W.paste(q, (i % 5 * 480, i // 5 * 480), q)
    W.save(FONTE / 'previas/pes_tras.png')
