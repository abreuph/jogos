"""Poses do PH de frente para o farmar aura, feitas do desenho original (linha 0 da folha dele).  python aura_ph.py 1,2 [pose ...]"""
import sys
from gerar_ia import *
import numpy as np
JG = Path.home() / 'GamePH/DevGamer/PersonagensPH/PH/personagem_iso8_all.png'; T = 1088; K = 15
c = Image.open(JG).convert('RGBA').crop((6 * 64, 0, 7 * 64, 64)); c = c.crop(c.getbbox()); c = c.resize((c.width * K, c.height * K), 0); REF = Image.new('RGB', (T, T), (0, 190, 40)); REF.paste(c, ((T - c.width) // 2, T - 60 - c.height), c)
EU = 'the same man of image 1, exactly the same face, same short dark brown curly hair, black glasses, short beard, red and black horizontally striped football shirt with a small white badge, tattooed forearms, dark grey shorts, dark clogs, same body proportions with big head, same size'
FIM = 'Seen exactly from the FRONT, looking at the viewer, symmetrical front view. Same coarse pixel art style with big square pixels, dark outline and flat colors. Full body completely visible from hair to shoes, plain solid green background, no floor, no shadow, no text, no effects, only one man with exactly two arms and two hands.'
MAO = 'Both elbows stay tucked close against his waist, forearms point forward to the viewer, open hands with the palms facing up in front of his body, close together'
P = dict(
 alto=f'{MAO}: his hand on the LEFT side of the image is raised high at chest height, his hand on the RIGHT side of the image is low at belly height, like weighing two things on a scale. Hips pushed slightly to one side, knees slightly bent, calm confident face.',
 meio=f'{MAO}, both hands at the same height in front of his stomach. Knees slightly bent, calm confident face.',
 carga='He gathers his power: knees bent in a strong wide stance, both fists clenched tight beside his waist, elbows bent back, shoulders raised, chest tense, angry face with teeth clenched.',
 solta='He releases his power: standing strong with legs apart, chest pushed out, both arms down and slightly open away from the body with tense open hands and spread fingers, head up, shouting with an open mouth.')
# quadros do movimento: partem todos do mesmo desenho (meio), so os bracos e os joelhos mudam
IGUAL = 'Exactly the same man and the same drawing as image 1: same face, same head, same shirt, same shorts, same size, same place, same front view. Only his arms and knees change.'
M = dict(
 m0='His fist on the LEFT side of the image is at the middle of his chest, at the height of the armpits, just below the white badge height, elbow touching his ribs. His fist on the RIGHT side of the image is low, in front of his belt buckle, elbow bent and touching his ribs. His legs stay straight and still.',
 q0='His fist on the LEFT side of the image is raised up right in front of his own chest, just under his chin, with the forearm vertical and pressed against his chest, elbow touching his ribs. His fist on the RIGHT side of the image is low in front of his belt, elbow touching his ribs. Arms do not go outside the body outline.',
 q1='His fist on the LEFT side of the image is in front of the white badge height, at the middle of his chest, elbow touching his ribs. His fist on the RIGHT side of the image is a little lower, in front of his belly, elbow touching his ribs.',
 q2='Both fists are at the same height in front of his stomach, elbows touching his ribs, and his knees are clearly bent, his body lower, legs slightly apart.')
if __name__ == '__main__' and sys.argv[2:3] == ['quadros']:
    r = Image.open(SAI / 'b_aura_meio_3.png').convert('RGB')
    for n in sys.argv[3:] or M: gera('b_aura_' + n, f'{IGUAL} {M[n]} Exactly two arms and two hands. Same coarse pixel art style, plain solid green background, no shadow, no text.', [r], seeds=[int(x) for x in sys.argv[1].split(',')], tam=(T, T)); print(n, flush=True)
elif __name__ == '__main__':
    s = [int(x) for x in sys.argv[1].split(',')]
    for n in sys.argv[2:] or P: gera('b_aura_' + n, f'Redraw {EU}, in a new pose. {P[n]} {FIM}', [REF], seeds=s, tam=(T, T)); print(n, flush=True)
