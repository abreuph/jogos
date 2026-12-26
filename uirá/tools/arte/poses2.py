"""Segunda rodada: golpes a partir da estocada e da corrida originais da folha."""
import sys
from poses import *
EST = crop(1, (432, 932, 652, 1108), k=.92); COR = crop(1, (240, 935, 428, 1108), k=.86)
FIM = QUEM['uira'][1]
Q = dict(
 est1b=(EST, 'Redraw the character of image 1 in exactly the same pose: deep forward lunge with the spear perfectly horizontal pointing right, near arm fully extended. Remove all the green light effects around the spear.'),
 est0b=(EST, 'Redraw the character of image 1 in a new pose: he pulls the spear far back to prepare the thrust, weight on the back leg, back knee bent, both elbows bent behind his body, both fists beside his hip on the left, the spear is perfectly horizontal at waist height and most of the shaft sticks out behind him to the left, only the tip is in front of his belly pointing right.'),
 var0b=(EST, 'Redraw the character of image 1 in a new pose: he winds up a big swing, his back twisted to the viewer, both arms stretched to the LEFT behind him, the spear is horizontal behind him and the golden spear tip is on the far LEFT side of the image pointing left, his face still looks right.'),
 var1b=(EST, 'Redraw the character of image 1 in a new pose: end of a wide low horizontal slash, both hands on the shaft, both arms fully extended to the right at waist height, the spear is horizontal and slightly pointing down to the right, body bent forward and twisted, long hair swinging, wide legs.'),
 correb=(COR, 'Redraw the character of image 1 in exactly the same running pose, spear held low beside his hip in the near hand with the tip forward to the right. Only one spear.'),
 passob=(COR, 'Redraw the character of image 1 in a new pose: dashing like a ghost, body almost horizontal leaning extremely forward to the right, both legs stretched far behind him to the left, spear horizontal along his body with the tip forward, hair flying back.'),
 descb=(EST, 'Redraw the character of image 1 in a new pose: plunging attack in the air, both knees bent up, both hands in front of his chest holding the spear completely VERTICAL, the golden tip points straight DOWN below his feet, the shaft end points up above his head, long hair flying upwards.'))
if __name__ == '__main__':
    s = 1; a = sys.argv[1:]
    if a and a[-1].startswith('-s'): s = int(a.pop()[2:])
    for n, (r, p) in Q.items():
        if not a or n in a: gera('uira/' + n, p + ' ' + FIM, [r], s, T)
