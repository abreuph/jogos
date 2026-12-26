"""Desenho oficial do Dino: foto (rosto, cabelo, gorro) + desenho do Breno (traco e proporcao)."""
import sys
from gerar_ia import *
f = Image.open(AQUI / 'raw' / 'foto.png').convert('RGB'); b = Image.open(AQUI.parent / 'breno' / 'raw' / 'ref1.png').convert('RGB')
P = ('Full body video game character sprite of the man of image 1, drawn in exactly the same coarse pixel art style, same body proportions, same pose and same size as the character of image 2: thick black pixel outline, flat shading, big square pixels. '
 'The man of image 1: black knitted beanie pulled over his forehead with a folded brim, and on the brim two angry red eyes and one wide white grin of square teeth embroidered; long dark brown curly hair coming out under the beanie on both sides down to the shoulders; thick dark eyebrows, dark mustache and full dark beard; light tan skin; no glasses. '
 'He wears a plain black short sleeve t-shirt, plain black long pants and black sneakers with white soles. The black clothes are dark charcoal gray with lighter gray folds so the shapes are readable. '
 'Short stocky man, relaxed standing pose, arms down, three-quarter view facing right. Full body from beanie to shoes visible, plain magenta background, no shadow, no text.')
if __name__ == '__main__': print(gera('base', P, [f, b], seeds=[int(s) for s in sys.argv[1].split(',')], tam=(768, 1088)))
