"""Clipes de movimento de cada chefe: python clipes.py <chefe> [clipe ...]. Cada clipe vai de uma pose aprovada a outra; o modelo local desenha o meio.
Retomavel: clipe pronto nao e refeito."""
import sys
from pixel import *
from ia import FONTE, SAI
import movimento as mv
ESTILO = ', clean 2D cartoon illustration, sharp lines, side view, static camera, plain light grey background'
QUEM = dict(curupira='2D game character animation, a wild forest boy with spiky orange-red hair, a leaf skirt and bare feet ',
 mapinguari='2D game character animation, a huge hairy moss-covered one-eyed sloth monster with a giant fanged mouth in its belly ', iara='2D game character animation, an elegant teal-skinned mermaid queen with long black hair, golden jewelry and a fish tail ',
 boto='2D game character animation, an elegant pink river dolphin man in a cream suit, white trousers and straw hat ', botof='2D game character animation, a muscular pink river dolphin monster with purple back, claws and torn white shorts ')
# clipe: (pose inicial, pose final, o que acontece[, quadros])
CLIPES = dict(curupira=dict(
    parado=('guarda', 'guarda', 'breathes heavily in a low fighting stance, fingers flexing, his spiky red hair swaying softly'),
    arma=('guarda', 'n_c_alto', 'crouches and raises his clawed arm high behind him, winding up a strike'),
    desce=('n_c_alto', 'n_c_fim', 'slashes down hard with his raised claw, fast strike'),
    cruza=('n_c_meio', 'n_c_fim', 'swings his front claw down across his body in a fast slash'),
    volta=('n_c_fim', 'guarda', 'recovers from a strike, returning to a fighting stance'),
    sobe=('n_c_fim', 'n_fogo1', 'swings his front claw upward in a fierce backhand slash'),
    volta2=('n_fogo1', 'guarda', 'lowers his extended arm, returning to a fighting stance'),
    agacha=('guarda', 'prepara', 'crouches down low like a predator about to pounce'),
    dispara=('prepara', 'investe', 'leaps forward from a low crouch into a flying dash'),
    freia=('investe', 'guarda', 'lands from a dash and skids to a stop, returning to a fighting stance'),
    pula=('prepara', 'pula', 'jumps up from a low crouch, raising both arms'),
    mergulha=('pula', 'cai', 'dives down in the air, body turning head first'),
    pousa=('cai', 'n_pousa', 'lands hard on the ground on all fours'),
    levanta=('n_pousa', 'guarda', 'rises from all fours to a fighting stance'),
    bate=('guarda', 'n_bate', 'raises both fists high above his head'),
    soca=('n_bate', 'raiz', 'slams both hands down on the ground, kneeling and roaring'),
    solo=('raiz', 'raiz', 'kneels with his hands on the ground, shaking and roaring, spiky red hair swaying'),
    chama=('guarda', 'n_fogo0', 'raises one hand and a ball of fire ignites in his palm'),
    lanca=('n_fogo0', 'n_fogo1', 'throws the ball of fire forward with his whole body'),
    leva=('guarda', 'n_assobia', 'stands up and brings his fingers to his mouth to whistle'),
    assobia=('n_assobia', 'n_assobia', 'whistles with fingers in his mouth, chest moving, spiky red hair swaying'),
    ri=('clone', 'clone', 'laughs wildly with arms open, shoulders shaking, spiky red hair swaying'),
    apanha=('n_golpeado', 'tonto', 'is hit, staggers and falls to his knees'),
    tonto=('tonto', 'tonto', 'kneels exhausted on his hands, panting, spiky red hair swaying'),
    calma=('tonto', 'purifica', 'lifts his chest, kneeling, closing his eyes in peace'),
    paz=('purifica', 'purifica', 'kneels peacefully with eyes closed, breathing slowly, spiky red hair swaying softly'),
    livre=('livre', 'livre', 'stands calmly with a hand on his chest, breathing slowly, spiky red hair swaying softly')),
 mapinguari=dict(
    parado=('guarda', 'guarda', 'breathes heavily, shoulders rising, belly mouth opening and closing, arms swaying'),
    anda=('guarda', 'guarda', 'walks heavily in place, big slow steps, feet stomping the ground one after the other, arms swinging', 25),
    corre=('guarda', 'guarda', 'runs fast in place on a treadmill, legs alternating in big strides, arms swinging, body leaning forward', 25),
    ergue=('guarda', 'n_esmaga1', 'raises both fists above his head, winding up a smash'),
    esmaga=('n_esmaga1', 'n_cai', 'smashes both fists down on the ground with all his weight'),
    levanta=('n_cai', 'guarda', 'rises from the ground to a standing position'),
    puxa=('guarda', 'garra0', 'pulls his arm back, winding up a claw strike'),
    garra=('garra0', 'garra1', 'slashes forward with his long claws, arm fully extended'),
    recolhe=('garra1', 'n_garraf', 'the claw strike follows through downwards'),
    sobe=('n_garraf', 'garra2', 'slashes upward with his claws'),
    volta=('garra2', 'guarda', 'lowers his arm, returning to standing position'),
    agarra=('garra0', 'agarra0', 'lunges to grab something in front of him with an open hand'),
    aperta=('agarra0', 'agarra1', 'pulls his arm to his chest squeezing something'),
    aperta1=('agarra1', 'agarra1', 'squeezes his arms against his chest, shaking'),
    solta=('agarra0', 'guarda', 'lowers his extended arm, returning to standing position'),
    inspira=('guarda', 'ruge', 'inhales and opens his arms and belly mouth'),
    ruge=('ruge', 'ruge', 'roars violently, belly mouth wide open and shaking, arms open'),
    pisa=('guarda', 'guarda', 'lifts one leg very high and stomps the ground hard'),
    pula=('guarda', 'n_pula', 'crouches and jumps with arms raised'),
    pousa=('n_pula', 'n_cai', 'lands heavily, slamming his hands on the ground'),
    apanha=('guarda', 'tonto', 'is hit, staggers and falls to his knees and hands'),
    tonto=('tonto', 'tonto', 'kneels exhausted on his hands, panting heavily'),
    purifica=('purifica', 'purifica', 'kneels peacefully, breathing slowly'),
    livre=('livre', 'livre', 'stands calmly, breathing slowly, looking kind')),
 iara=dict(
    parado=('flutua', 'flutua', 'floats in water, tail waving gently, long hair flowing, breathing'),
    nada=('mergulho', 'mergulho', 'swims fast horizontally, tail undulating up and down in strong strokes, hair flowing back'),
    ergue=('flutua', 'conjura0', 'raises both arms above her head, gathering magic'),
    lanca=('conjura0', 'conjura1', 'throws her arm forward casting a wave of magic'),
    volta=('conjura1', 'flutua', 'lowers her arm, returning to a floating pose'),
    vira=('flutua', 'mergulho', 'leans forward and dives, body turning horizontal'),
    desvira=('mergulho', 'flutua', 'rises from swimming to an upright floating pose'),
    recua=('flutua', 'n_cauda0', 'leans back and coils her tail behind her, winding up a strike'),
    cauda=('n_cauda0', 'n_cauda0', 'spins her body and whips her big fish tail up and forward in a powerful strike'),
    leva=('flutua', 'n_canta0', 'closes her eyes and brings her hands to her chest'),
    abre=('n_canta0', 'canta', 'opens her arms wide and starts to sing'),
    canta=('canta', 'canta', 'sings with arms wide open, swaying, hair flowing around her, tail waving'),
    apanha=('dor', 'n_tonto', 'is hit, then lowers her head, dizzy'),
    tonto=('n_tonto', 'n_tonto', 'hangs her head exhausted, breathing heavily, hair falling'),
    purifica=('purifica', 'purifica', 'hands on her chest, eyes closed, breathing in peace, tail waving gently'),
    livre=('livre', 'livre', 'smiles calmly, floating, tail waving gently, hair flowing')),
 boto=dict(
    parado=('guarda', 'guarda', 'stands elegantly adjusting his tie, breathing, coat tails moving'),
    anda=('guarda', 'guarda', 'walks elegantly in place, legs alternating, coat tails swinging', 25),
    estala=('guarda', 'n_estala', 'raises one hand and snaps his fingers'),
    volta=('n_estala', 'guarda', 'lowers his hand and adjusts his tie'),
    arma=('n_golpe2', 'n_golpe0', 'swings his leg back and opens his arms, winding up a dancing kick'),
    chuta=('n_golpe0', 'golpe', 'kicks high forward, one leg fully extended in the air'),
    desce=('golpe', 'guarda', 'lowers his leg from a high kick and stands elegantly'),
    gira=('n_giro', 'n_giro', 'spins around 360 degrees in a fast pirouette, turning his back and then front again, coat flying'),
    entra=('guarda', 'n_giro', 'starts to spin, one leg up, holding his hat'),
    leque=('guarda', 'n_conjura0', 'draws a fan of playing cards from his coat'),
    carta=('n_conjura0', 'n_conjura0', 'throws a playing card forward with a fast flick of the wrist, arm extended'),
    apanha=('n_dor', 'n_tonto', 'is hit, falls back and drops to one knee'),
    tonto=('n_tonto', 'n_tonto', 'kneels on one knee exhausted, panting'),
    purifica=('purifica', 'purifica', 'kneels peacefully with eyes closed, breathing slowly'),
    livre=('livre', 'livre', 'stands calmly, hand on chest, breathing slowly')),
 botof=dict(
    parado=('guarda', 'guarda', 'breathes heavily hunched forward, arms swaying, claws flexing, water dripping'),
    anda=('guarda', 'guarda', 'walks heavily in place, big steps, legs alternating, arms swinging', 25),
    corre=('n_corre3', 'n_corre3', 'runs fast in place on a treadmill, legs alternating in big strides, arms pumping', 25),
    puxa=('guarda', 'n_garra0', 'pulls his arm far back, winding up a claw strike'),
    garra=('n_garra0', 'n_garra1', 'slashes forward with his claws, arm fully extended'),
    recolhe=('n_garra1', 'n_garraf', 'the claw strike follows through downwards'),
    sobe=('n_garraf', 'n_garra2', 'slashes upward with his claws'),
    volta=('n_garra2', 'guarda', 'lowers his arm, returning to a hunched stance'),
    agacha=('guarda', 'n_agacha', 'crouches down low, hands on the ground, ready to pounce'),
    salta=('n_agacha', 'n_salta', 'jumps up high from a crouch, arms raised'),
    arco=('n_salta', 'n_arco', 'falls down in the air, legs tucked'),
    pousa=('n_arco', 'n_cai', 'lands heavily on the ground with hands and feet'),
    levanta=('n_cai', 'guarda', 'rises to a hunched stance'),
    ruge=('guarda', 'guarda', 'lifts his head and roars with his long jaws wide open, arms spread'),
    apanha=('n_dor', 'n_tonto', 'is hit, staggers and falls to one knee'),
    tonto=('n_tonto', 'n_tonto', 'kneels exhausted, panting heavily')))
GEO = dict(curupira=(.45, (512, 384), (232, 366)), mapinguari=(.44, (512, 384), (250, 374)), iara=(.44, (432, 384), (222, 366)), boto=(.44, (448, 384), (210, 372)), botof=(.45, (448, 384), (205, 374)))
FUNDOS = dict(boto='verde', botof='verde')
SEMS = {('mapinguari', 'n_cai'): 2, ('mapinguari', 'n_pula'): 2, ('boto', 'n_conjura0'): 6, ('botof', 'n_garra0'): 2, ('botof', 'n_agacha'): 2, ('botof', 'n_salta'): 2, ('botof', 'n_cai'): 2}
TAM = {('boto', 'golpe'): 1.26, ('iara', 'mergulho'): 1.12}      # poses que vieram menores que as outras      # escala do original, tamanho do quadro, onde fica o pe
REF = dict(curupira='n_c_arma', mapinguari='guarda', iara='flutua', boto='guarda', botof='guarda')      # pose que manda na cor do corpo
_b = {}

def tom(im, ref):
    """Iguala a cor da pose a da referencia (media e contraste em Lab), sem tocar no contorno preto."""
    def lab(x): return cv2.cvtColor((np.clip(x[..., :3], 0, 255) / 255).astype(np.float32), cv2.COLOR_RGB2LAB)
    def pele(x, l): m = (x[..., 3] > 200) & (l[..., 0] > 22); return m & ~((l[..., 1] > 34) & (l[..., 2] > 22))      # cabelo de fogo fica fora da conta
    a, b = lab(im), lab(ref); ma, mb = pele(im, a), pele(ref, b); o = a.copy(); usa = np.clip((a[..., 0] - 10) / 15, 0, 1) * (1 - np.clip((a[..., 1] - 30) / 10, 0, 1))
    for c in range(3):
        g = np.clip(b[..., c][mb].std() / max(a[..., c][ma].std(), 1e-3), .8, 1.25); o[..., c] += ((a[..., c] - a[..., c][ma].mean()) * g + b[..., c][mb].mean() - a[..., c]) * usa
    r = im.copy(); r[..., :3] = np.clip(cv2.cvtColor(o, cv2.COLOR_LAB2RGB), 0, 1) * 255; return r

def pose(n, p):
    """Pose aprovada, recortada, com os pes no lugar e a cor do chefe. Devolve (RGBA, pivo)."""
    if (n, p) in _b: return _b[n, p]
    if n == 'curupira':
        from monta import SEM, PES, SO_MAIOR; import pes_tras
        im = recorta(SAI / f"curupira/{p}_s{SEM.get((n, p), 1)}.png"); im = maior(im) if (n, p) in SO_MAIOR else im
        im = assenta(im, *PES[n, p]) if (n, p) in PES else im; im = pes_tras.vira(p, pes_tras.sem_ponta(p, im))
    else:
        import bichos
        im = bichos.sombra_fora(recorta(SAI / f"{n}/{p}_s{SEMS.get((n, p), 1)}.png", FUNDOS.get(n, 'magenta')))
        if (n, p) in bichos.APAGA: mk = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(mk, [np.int32(np.array(bichos.APAGA[n, p]) * 1.6)], 1); im[..., 3][mk > 0] = 0
        if n == 'iara': im = maior(im)
        if (n, p) in TAM: k = TAM[n, p]; im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); im = np.clip(im, 0, 255); im[..., :3] = np.clip(im[..., :3] / (np.maximum(im[..., 3:], 1) / 255), 0, 255)
        if n in ('mapinguari', 'boto', 'botof') and p in ('guarda', 'garra0', 'garra1', 'garra2', 'agarra0', 'ruge', 'n_garraf', 'n_esmaga1', 'n_garra0', 'n_garra1', 'n_garra2', 'n_conjura0', 'n_estala', 'livre'): im = bichos.pes(im)
    if n in REF and n != 'boto' and p not in (REF[n], 'livre'): im = tom(im, pose(n, REF[n])[0])
    _b[n, p] = (im, centro_corpo(im)); return _b[n, p]

def quadro(n, p): return mv.quadro(*pose(n, p), *GEO[n])

def travado(n, a, b, alto=40, lim=.42):
    """Se as duas poses pisam nos mesmos lugares, devolve a linha do tornozelo: dali para baixo o desenho aprovado fica, e o pe nao vira nem desliza."""
    y = GEO[n][2][1] - alto; f = [np.abs(q[y:].astype(int) - mv.FUNDO[0]).max(-1) > 14 for q in (a, b)]
    return y if (f[0] & f[1]).sum() / max((f[0] | f[1]).sum(), 1) > lim else 9999

def faz(n, quais=None, seed=3):
    for c, (a, b, t, *q) in CLIPES[n].items():
        if quais and c not in quais: continue
        k = q[0] if q else 17; A, Z = quadro(n, a), quadro(n, b); y = travado(n, A, Z) if n != 'iara' and not c in ('anda', 'corre', 'pisa', 'pula', 'gira') else 9999; print(c, 'pernas presas', y < 9999, flush=True)
        if a == b and y < 9999: y -= 36
        mv.gera(f'{n}/{c}', [(A, 0), (Z, k - 1)], k, QUEM[n] + t + ESTILO, tam=GEO[n][1], seed=seed, ref=quadro(n, REF.get(n, a)), refaz=bool(quais), prende=y)

def folha(n, saida, quais=None, t=150):
    """Uma linha por clipe, para revisar tudo de uma vez."""
    cs = [c for c in CLIPES[n] if (not quais or c in quais) and (mv.MOV / n / c / 'receita.json').exists()]; k = 17; W, H = GEO[n][1]; h = t * H // W
    o = Image.new('RGB', (k * t, len(cs) * h), (60, 60, 60)); d = ImageDraw.Draw(o)
    for j, c in enumerate(cs):
        for i, f in enumerate(sorted((mv.MOV / n / c).glob('*.png'))[:k]): o.paste(Image.open(f).convert('RGB').resize((t, h)), (i * t, j * h))
        d.text((3, j * h + 2), c, fill=(200, 0, 0))
    o.save(saida)
from PIL import ImageDraw
if __name__ == '__main__':
    if sys.argv[1] == 'folha': folha(sys.argv[2], sys.argv[3], sys.argv[4:])
    else: faz(sys.argv[1], sys.argv[2:])
