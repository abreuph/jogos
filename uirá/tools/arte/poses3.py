"""Terceira rodada: fases do ciclo de corrida e de caminhada, e correcoes."""
import sys
from poses import *
from poses2 import EST, COR, FIM
UP = ' The head, hair, torso, both arms and the spear stay exactly as in image 1, only the legs change. '
Q = dict(
 c2=(COR, 'Redraw the character of image 1 running, passing phase of the run cycle: the supporting leg is directly below his body, knee slightly bent, foot flat on the ground right below the hips; the other leg is folded, with its knee next to the supporting knee and its foot lifted behind at knee height.' + UP),
 c3=(COR, 'Redraw the character of image 1 running, push off phase of the run cycle: one leg is completely straight and stretched diagonally back to the left with the toes pushing the ground, the other knee is raised high in front of him to the right at hip height with the shin hanging down.' + UP),
 c4=(COR, 'Redraw the character of image 1 running, flight phase of the run cycle: both feet are off the ground, wide open stride, front leg reaching forward to the right almost straight, rear leg stretched back to the left with the foot raised.' + UP),
 w1=(REF['uira'], 'Redraw the character of image 1 walking to the right, contact phase: upright, legs open like scissors, front heel touching the ground, rear foot on its toes.' + UP),
 w2=(REF['uira'], 'Redraw the character of image 1 walking to the right, passing phase: upright, one straight supporting leg below the body, the other leg slightly bent passing next to it with the foot just above the ground, feet close together.' + UP),
 esm1b=(EST, 'Redraw the character of image 1 in a new pose: he just slammed the spear down: body bent far forward, deep low lunge, both arms stretched down and forward to the right, the spear points diagonally down to the right with the golden tip hitting the ground on the far right. Only one spear.'),
 curab=(REF['uira'], 'Redraw the character of image 1 in a new pose: standing, head tilted back, drinking from a small glowing green glass flask held by his near hand at his mouth. The other hand holds the spear vertically at his side, golden tip up, plain wooden butt on the ground.'),
 rola1b=(REF['uira'], 'Redraw the character of image 1 in a new pose: he is rolling on the ground in a forward somersault, curled up in a ball, back rounded on top, head tucked down on the right, knees against the chest, boots at the bottom. No spear, no weapon. Small in the image.'))
if __name__ == '__main__':
    s = 1; a = sys.argv[1:]
    if a and a[-1].startswith('-s'): s = int(a.pop()[2:])
    for n, (r, p) in Q.items():
        if not a or n in a: gera('uira/' + n, p + ' ' + FIM, [r], s, T)
