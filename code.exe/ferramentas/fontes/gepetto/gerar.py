"""Gepetto: redesenha os monstros e chefoes com o traco dos herois, no gerador local (nada sai do computador).
python gerar.py base [n|chefe ...]    desenho base, copiando o estilo do Cassio e do Breno
python gerar.py pose [n[:pose] ...]   poses de luta a partir do desenho base"""
import sys, zlib
from gerar_ia import *
from lista import M, QUEM, POSES
import numpy as np, cv2
S = Image.open(AQUI.parent / 'referencias/50_monstros.png').convert('RGB'); B = Image.open(AQUI.parent / 'chefoes/raw/chefoes.webp').convert('RGB'); T = 704
CX = dict(gigas=(20, 225, 312, 628), aracne=(272, 250, 592, 620), overlord=(468, 95, 896, 585), juggernaut=(760, 205, 1120, 618), samurai=(985, 215, 1318, 628), leviata=None, cranio=None)
VERDES = {15, 18, 22, 32, 34, 36, 40, 41, 44, 53, 'juggernaut', 'leviata'}                       # quem tem verde usa fundo magenta
fundo = lambda n: ('magenta', (255, 0, 255)) if n in VERDES else ('green', (0, 190, 40))
def ref(n):
    f6 = AQUI / f'fase6/{n if n in CX else M[n][0]}.png'
    if f6.exists(): c = Image.open(f6).convert('RGB'); q = Image.new('RGB', (max(c.size),) * 2, (62, 82, 98)); q.paste(c, ((q.width - c.width) // 2, (q.height - c.height) // 2)); return q.resize((T, T), 3)
    if n in CX: c = B.crop(CX[n])
    else:
        r, k = (n - 1) // 10, (n - 1) % 10; x = 42 + k * 126.3; y = (56, 196, 336, 476, 616)[r]; c = S.crop((int(x), y, int(x + 126), y + 112)); a = np.array(c); a[:20, :24] = (52, 74, 92); c = Image.fromarray(a)      # sem o numero
        c = c.crop((3, 0, 123, 112))
    q = Image.new('RGB', (max(c.size),) * 2, (62, 82, 98)); q.paste(c, ((q.width - c.width) // 2, (q.height - c.height) // 2)); return q.resize((T, T), 3)
def estilo(n):
    im = Image.open(AQUI / 'raw/estilo.png').convert('RGB'); a = np.array(im); a[(a == (0, 190, 40)).all(-1)] = fundo(n)[1]; return Image.fromarray(a).resize((T, T), 0)
def desc(n):
    if n in CX: return QUEM[n]
    return M[n][1]
def base(n, seeds):
    nome = n if n in CX else M[n][0]
    gera('b_' + nome, f"Redraw the character of image 1 as a new video game sprite: {desc(n)}. Keep its design, its original colors, armor and weapons. Draw it in exactly the same art style as the two men of image 2: clean retro pixel art, big square pixels, thin black pixel outline, simple flat colors with only two or three tones per color, soft clean shapes, few small details. Only this one character, no men. Three-quarter side view, body and head facing the RIGHT side of the image, ready to fight. Full body completely visible with margin on all sides, plain solid {fundo(n)[0]} background, no floor, no shadow, no text.", [ref(n), estilo(n)], seeds=seeds, tam=(T, T)); print(nome, flush=True)
if __name__ == '__main__':
    q = [int(a) if a.isdigit() else a for a in sys.argv[3:]] or [*CX, *M]
    if sys.argv[1] == 'base': [base(n, [int(s) for s in sys.argv[2].split(',')]) for n in q]
ANDA = dict(pe=dict(anda_a='walking to the right with a long stride: one leg far forward touching the ground with the heel, the other leg stretched far back, same weapons in the same hands', anda_b='walking to the right, passing step: standing on one straight leg, the other knee bent and lifted beside it with the foot off the ground, feet close together'),
 quad=dict(anda_a='running to the right: front legs stretched forward, back legs stretched backward', anda_b='running to the right: all four legs gathered together under the body'),
 aranha=dict(anda_a='walking to the right: the front legs lifted and stretched forward, the other legs pushing back'))
DOR = 'being hit and hurt, keeping exactly the same head and the same helmet: body leaning back to the left, head thrown back, knees bent, off balance'
def poses(n):
    if n in CX: return POSES[n]
    _, _, _, jeito, prep, atq = M[n]; d = dict(ANDA.get(jeito, {}))
    if prep: d['prepara'] = prep
    if atq: d['ataca'] = atq
    if jeito == 'pe': d['dor'] = DOR
    return d
from ajustes import SEED
FIXO = dict(maestro='He floats, no legs. ', lustre='It is a chandelier object with eight thin golden metal spider legs that end in sharp steel claws, never feet, never a person, never an animal, and all the glass lamps with violet flames are always there on the arms. ', piranhao='It is a fish floating in the air, no legs. ', raizal='It is a four legged beast. ', cranio='It is ONLY a giant skull head with cables below, no body. ', bailarina='Her two forearms are always big steel scissors, no hands. ', wisp='It is a floating flame ghost, no legs, no body, only head, two floating hands and tail. ', fera='It is a four legged beast. ', serpente='It is a snake with no arms and no legs. ', glitch='It floats, no legs. ', golem='Never human, always bricks and lava. ', fantasma='It floats, no legs, the face is always hidden in the dark hood. ', leviata='Always the same: six legged dark steel spider mech below, green energy torso with FOUR arms above, golden horns, green sword in one hand and golden scythe in another hand, green crystal wings. ', overlord='Exactly the same robot: white armor with golden edges, white horned helmet with a smooth glowing violet face, never hair, never a human face, white cloth with golden edges, four pairs of violet and pink crystal wings. ', mercenario='He never wears a helmet: always short red hair and a bare face. ', boxeador='He never wears a helmet: always black hair and beard. ', comandante='He always wears the same black officer cap. ', dancarina='She never wears a helmet: always short black hair. ', guerreiro='He always wears the same big green and red feather headdress. ', asura='Always four arms and two horns, no helmet. ',aracne='It is a SPIDER machine, not a person: horizontal round body low to the ground, always EIGHT spider legs on the ground, no human legs, no human torso. ',
 juggernaut='It has NO legs and NO feet: its armored torso is always mounted on the same two big black tank treads on the ground. ', blindado='He ALWAYS holds the same tall light blue riot shield with the yellow and black stripe in front of him. ',
 guardiao='One arm always holds the same big solid cyan energy shield in front of him on the right side, whole and in one piece, the other hand holds the spiked mace. ', patas='It is a turret on four metal spider legs, not a person. ', cargueiro='It is a box on four short yellow legs, not a person. ', caranguejo='It is a crab machine with four legs, not a person. ', viuva='It is a spider machine with eight legs, not a person. No glow or halo, only crisp pixels. ', tarantula='It is a spider with eight legs, not a person. ',
 onca='It is a four legged animal. ', jacare='It is a four legged reptile. ', tamandua='It is a four legged animal with a very long snout and a bushy tail. ', tatu='It is a four legged animal. ', gigas='The head is always the same metal helmet with the red visor, never a human face. ')
def pose(n, seeds, so=None, extra=''):
    nome = n if n in CX else M[n][0]; r = Image.open(AQUI / f'raw/ia/b_{nome}_{SEED.get((nome, 'base'), 1)}.png').convert('RGB'); W, H, k = (1024, 768, .78) if n in CX else (864, 672, .8)
    a = np.array(r); fu = np.median(a[:8].reshape(-1, 3), 0)
    ch = (np.abs(a.astype(int) - fu).sum(-1) > 90).astype(np.uint8); nc, lb, st, _ = cv2.connectedComponentsWithStats(ch, connectivity=8)      # limpa sobras soltas do canto do numero
    for i in range(1, nc):
        if st[i, 0] + st[i, 2] < a.shape[1] * .3 and st[i, 1] + st[i, 3] < a.shape[0] * .3 and st[i, 4] < 6000: v = cv2.dilate((lb == i).astype(np.uint8), np.ones((9, 9))) > 0; a[v] = fu
    r = Image.fromarray(a); q = Image.new('RGB', (W, H), tuple(int(v) for v in np.median(a[:8].reshape(-1, 3), 0))); s = int(H * k) if n not in CX else int(H * .84); q.paste(r.resize((s, s), 1), ((W - s) // 2, H - s - 12))
    for p, d in poses(n).items():
        if so and p not in so: continue
        gera(f'p_{nome}_{p}', f"The same character of image 1, exactly the same design, same colors, same size, same weapons, now in a new pose: {d}. {FIXO.get(nome, '')}It is {desc(n).split(', drawn small')[0].replace('open jaw with violet energy inside', 'closed jaw' if p == 'fecha' else 'open jaw with violet energy inside')}. The character faces the RIGHT side of the image. Same clean retro pixel art style, big square pixels, thin black pixel outline, simple flat colors with two or three tones. Full body completely visible, plain solid {fundo(n)[0]} background, no floor, no shadow, no text, only one character.", [q], seeds=seeds, tam=(W, H)); print(nome, p, flush=True)
if __name__ == '__main__' and sys.argv[1] == 'pose':
    for a in sys.argv[3:] or [str(x) for x in (*CX, *M)]:
        n, so = (a.split(':') + [''])[:2]; pose(int(n) if n.isdigit() else n, [int(s) for s in sys.argv[2].split(',')], so.split(',') if so else None)
