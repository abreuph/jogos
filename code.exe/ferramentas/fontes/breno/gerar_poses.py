"""Gera as poses de luta do Breno a partir de raw/ref1.png (precisa do ComfyUI local ligado)."""
import sys
from gerar_ia import *
r = Image.open(AQUI / 'raw' / 'ref1.png').convert('RGB'); q = Image.new('RGB', (1088, 1088), r.getpixel((5, 5))); q.paste(r, (160, 0))
FIM = """ Same man, same face, cream backwards cap with the visor behind his head, thin round blue glasses, jaw beard, teal green t-shirt, navy jeans, white sneakers, same body size and same head size, same coarse pixel art style with thick black pixel outline, flat shading. Three-quarter view facing right. Full body visible, plain magenta background, no shadow, no effects, no text."""
POSES = dict(
 barriga='He is doing a belly bump attack: his body arched with the belly thrust far forward to the right, both arms swung back behind him to the left, chest leaning back, legs apart with both feet and white sneakers on the ground, playful angry face.',
 soco='He is throwing a straight punch to the right: his near arm fully extended horizontally toward the right with a closed fist, other fist guarding his chest, legs apart in a fighting lunge, determined face.',
 guarda='He is in a boxing guard stance facing right: both fists raised in front of his chest, knees slightly bent, feet apart.',
 gancho='He is doing an uppercut: his fist punches upward IN FRONT of his face, on the right side of the image, elbow bent, fist at the height of his cap, body stretched up, legs apart, shouting.',
 comando='He is giving an order: one arm fully extended pointing with the index finger to the right, other hand on his hip, legs apart, confident smile.',
 todos='He is lunging forward to the right, both arms stretched forward to the right with open hands, commanding an attack, shouting, wide legs.',
 ergue='He is standing with legs apart and raising both arms high above his head with open hands, shouting with an open mouth, happy.',
 chama='He is standing and holding a smartphone up near his ear with his near hand, talking, other arm relaxed.',
 joga='He is bending forward and placing something on the ground in front of him on the right with one hand, knees bent.',
 ombrada='He is charging to the right with a shoulder tackle: body leaning far forward, shoulder first, arms tucked, legs running with big stride.',
 pulo='He is jumping in the air: knees bent up, both feet off the ground, arms raised to the sides.',
 chuva='He is in the air jumping, both feet off the ground, knees bent, throwing something downward to the right with both arms stretched down and forward, shouting.',
 pancada='He is falling belly first in the air, body horizontal facing right and down, arms spread forward, both legs complete and straight back to the left with two white sneakers visible, doing a belly flop.',
 dor='He is being hit and hurt: body leaning back to the left, eyes closed in pain, teeth clenched, arms bent in front of his chest, stumbling backwards, both legs complete, both feet with white sneakers on the ground.',
 caido='He is lying flat on his back on the ground, knocked out, body horizontal, head on the left, feet on the right, eyes closed.',
 levanta='He is getting up: kneeling on one knee with one hand on the ground, head down.',
 vitoria='He is celebrating victory: standing, one fist raised high in the air, the other hand on his hip, big happy smile.',
 surfe='He is surfing: balancing with knees bent and feet wide apart, arms stretched out to both sides, happy open mouth smile.')
if __name__ == '__main__':
    s = [int(x) for x in sys.argv[1].split(',')]
    for n in sys.argv[2:] or POSES: gera('p_' + n, 'Redraw the character of image 1 in a new pose. ' + POSES[n] + FIM, [q], seeds=s, tam=(1088, 1088)); print(n, flush=True)
