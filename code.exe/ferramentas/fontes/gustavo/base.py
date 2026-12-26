"""Desenho oficial do Gustavo: foto (rosto, cabelo, cordao) + desenho do Dino (traco, pose e proporcao)."""
import sys
from gerar_ia import *
f = Image.open(AQUI / 'raw' / 'foto.png').convert('RGB'); b = Image.open(AQUI.parent / 'dino' / 'raw' / 'ref1.png').convert('RGB')
P = ('Full body video game character sprite of the young man of image 1, drawn in exactly the same coarse pixel art style, same body proportions, same pose and same size as the character of image 2: thick black pixel outline, flat shading, big square pixels. '
 'The young adult man of image 1: short voluminous messy curly black hair, big round curls on top and shorter on the sides, no hat; thick dark eyebrows, brown eyes, clean shaven face with no beard and no mustache, light skin, slight confident smile; a thin black bead necklace with one small black feather pendant. '
 'He is a triathlon athlete: he wears a tight short sleeve triathlon race suit top, electric blue with a neon yellow stripe on the side and a black front zipper, tight long black running leggings down to the ankles with a neon yellow stripe on the side, neon yellow running shoes with white soles, and a black sport watch on the wrist. '
 'Slim athletic runner body, flat stomach, strong legs, relaxed standing pose, arms down, three-quarter view facing right. Full body from hair to shoes visible, plain magenta background, no shadow, no text, no logo.')
if __name__ == '__main__': print(gera('base', P, [f, b], seeds=[int(s) for s in sys.argv[1].split(',')], tam=(768, 1088)))
