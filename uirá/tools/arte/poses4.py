"""Quarta rodada (revisao das animacoes): edita desenhos ja aprovados para nao mudar o personagem. python poses4.py [nome ...]"""
import sys
from poses import *
IGUAL = ' Everything else stays exactly the same as in image 1: same character, same face, same colors, same size, same position, same pixel art style with dark outline. Side view facing right, plain solid magenta background, no shadow, no text.'
PASSA = 'Redraw image 1 changing only the legs: passing phase of the {}: the supporting leg is straight under the hips with the foot flat on the ground, the other leg is bent beside it with the knee forward and the foot lifted off the ground behind. The feet are close together.'
OUTRA = 'Redraw image 1 changing only the legs: the two legs swap places: the leg that was behind is now stretched to the front with the heel on the ground, and the leg that was in front is now stretched back on its toes.'
P4 = {
 'uira/rola2': ('uira/rola1', 'Remove the spear completely. No spear, no weapon, no stick. The man stays curled up in the same ball.', (1, 2)),
 'uira/desce2': ('uira/desce', 'The man holds one single straight spear with both hands, pointing down. The upper right end of the shaft is plain brown wood without any blade and without any crystal. Only the lower end has the golden tip with green crystal.', (1, 2)),
 'uira/var0c': ('uira/est0b', 'Redraw the man of image 1 winding up a big swing: both arms stretched back to the left, the spear horizontal behind him with the golden tip on the far left pointing left, wide legs, face looking right.', (1, 2)),
 'cacador/dor2': ('cacador/dor', 'Remove the steel blade at the upper left end of the spear: that end is plain brown wood. Only the lower right end has a blade.', (1, 2)),
 'cacador/prepara2': ('cacador/guarda', 'Redraw the hunter of image 1 preparing a thrust: torso twisted and leaning back to the left, both hands holding the spear horizontally at chest height and pulled far back, most of the shaft sticks out behind him to the left, the steel blade is close to his chest pointing right, front knee bent.', (1, 2)),
 'cacador/passa': ('cacador/anda1', PASSA.format('walk'), (1, 2)),
 'cacador/anda3': ('cacador/anda1', OUTRA, (1, 2)),
 'sentinela/passa': ('sentinela/anda1', PASSA.format('heavy walk') + ' Keep exactly the same wooden club.', (1, 2)),
 'sentinela/anda3': ('sentinela/anda1', OUTRA + ' Keep exactly the same wooden club.', (1, 2)),
 'sentinela/varre2': ('sentinela/varre1', 'The other hand, on the left, is an empty closed fist: remove the small piece of wood it holds. The whole club on the right is visible.', (1, 2)),
 'sentinela/prepara2': ('sentinela/varre0', 'Redraw the creature of image 1 raising the wooden club straight up above its head, near arm stretched up, the club vertical over the head pointing up. The stump head keeps looking to the right.', (1, 2, 3)),
 'sentinela/morto2': ('sentinela/morto', 'Remove the standing creature completely. Only the heap of broken logs with moss stays on the ground, wide and low, and the hollow stump head with dark eye holes lies tilted on top of the heap. No arms, no legs, no person.', (1, 2, 3)),
 'flor/morto2': ('flor/parada', 'The plant is dead and withered: the stem is broken and lies flat on the ground to the right, the flower head lies on the ground with the mouth closed, petals brown and wilted, leaves dry and drooping. Everything low near the ground.', (1, 2, 3)),
 'curupira/passa': ('curupira/corre1', PASSA.format('run'), (1, 2)),
 'curupira/corre3': ('curupira/corre1', OUTRA, (1, 2)),
}
if __name__ == '__main__':
    for n, (r, p, ss) in P4.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        for s in ss: gera(n, p + (IGUAL.replace('magenta', 'blue') if n.startswith('flor') else IGUAL), [Image.open(SAI / f'{r}_s1.png')], s, T)
