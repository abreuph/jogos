"""Segunda passada do desenho oficial: roupa justa de triatlo, legging colada e cachos mais cheios."""
import sys
from gerar_ia import *
b = Image.open(AQUI / 'raw/ia/base_6.png').convert('RGB'); f = Image.open(AQUI / 'raw/foto.png').convert('RGB')
P = ('Edit image 1. Keep the same man, same face, same head size, same standing pose, same height, same coarse pixel art style with thick black outline, same magenta background. Change only this: '
 'his clothes are now a real triathlon race outfit, skin tight: a sleeveless electric blue race top with neon yellow trim around the arm holes and one neon yellow side panel, black zipper on the front, bare athletic arms and shoulders; '
 'skin tight black compression leggings that follow the shape of slim muscular runner legs, narrow at the knees and ankles, with one neon yellow stripe along the outside, no pockets, no belt; low neon yellow running shoes with thick white soles; black sport watch. '
 'His curly black hair is fuller, big loose round curls on top falling a little over the forehead like in image 2, short on the sides, no hair behind the neck. Thin black necklace with one small black feather pendant. Full body visible, no text, no logo.')
if __name__ == '__main__': gera('ref', P, [b, f], seeds=[1, 2, 3, 4, 5, 6], tam=(768, 1088))
