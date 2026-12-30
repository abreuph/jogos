"""Poses do meio dos golpes do Curupira. A referencia ja vai com os pes virados para tras (pes_tras.py), para o desenho novo nascer assim.
python poses_curupira.py [filtro ...] [-sN]"""
import sys
from ia import *
from pixel import *
import pes_tras
from monta import PES, SEM, SO_MAIOR
D = 'Exactly the same wild jungle creature: flaming red and orange hair of fire, glowing green eyes, brown skin, clothes of green leaves, clawed hands, two arms and two legs. Both bare feet are turned backwards: the heel at the front and the toes pointing to the left, exactly like in image 1. Head facing right. Same colors, same detailed pixel art style with dark outline, same body size. Side view facing right, full body completely visible with wide margin. Plain solid magenta background, no floor, no shadow, no text.'
P = dict(
 c_arma=('guarda', 'starting a claw attack: weight on the back leg, near arm bent and pulled back at shoulder height with the claws open, other arm forward'),
 c_meio=('corte0', 'middle of a claw slash: the raised arm is swinging down, now stretched forward and up to the right at head height with open claws, body leaning forward'),
 c_fim=('corte1', 'end of a claw slash: the arm crossed low in front of the knees with the claws near the ground, back bent forward, shoulders twisted, other arm back'),
 c_volta=('guarda', 'about to slash upward: body coiled low, one arm pulled down and back beside the hip with open claws, looking up to the right'),
 c_alto=('corte1', 'end of an upward slash: standing on the ground stretched tall, one arm raised high above the head on the right with open claws, chest open'),
 freia=('guarda', 'braking after a very fast dash: both legs stretched forward skidding, body leaning far back to the left, one hand touching the ground behind, hair flowing forward'),
 impulso=('guarda', 'taking off for a jump: legs stretched pushing the ground, body stretched up, both arms swinging upward'),
 pousa=('prepara', 'landing hard from a jump: deep wide crouch, both hands with claws hitting the ground in front, head low looking to the right'),
 fogo0=('clone', 'one arm raised above the head, open palm up holding a small ball of fire, other arm open'),
 fogo1=('corte1', 'throwing: one arm stretched forward and up to the right with the open hand, body leaning forward, other arm back'),
 assobia=('clone', 'whistling very loud with two fingers in the mouth, chest full of air, other arm open behind'),
 bate=('clone', 'both arms raised above the head with closed fists, body arched back, one knee bending, about to hit the ground'),
 golpeado=('guarda', 'being hit, body thrown backwards to the left, both feet on the ground, arms loose, mouth open in pain'))
def base(n):
    im = recorta(SAI / f"curupira/{n}_s{SEM.get(('curupira', n), 1)}.png"); im = maior(im) if ('curupira', n) in SO_MAIOR else im; im = assenta(im, *PES['curupira', n]) if ('curupira', n) in PES else im
    q = pes_tras.vira(n, im).clip(0, 255); a = q[..., 3:] / 255; return Image.fromarray((q[..., :3] * a + np.array([255, 0, 255]) * (1 - a)).astype(np.uint8))
if __name__ == '__main__':
    a = sys.argv[1:]; s = 1
    if a and a[-1].startswith('-s'): s = int(a.pop()[2:])
    for p, (b, t) in P.items():
        if a and p not in a: continue
        r = base(b); gera(f'curupira/n_{p}', f'Redraw the character of image 1 in a new pose: {t}. {D}', [r], s, r.size)
