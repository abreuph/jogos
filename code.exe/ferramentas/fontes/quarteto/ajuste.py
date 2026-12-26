"""Segunda passada: cabelo e pele mais perto da foto (Carlao e Valcinei)."""
import sys
from gerar_ia import *
b = Image.open(AQUI / 'raw/ia/base_carlao_5.png').convert('RGB')
def foto(q): return Image.open(AQUI / 'raw' / f'foto_{q}.png').convert('RGB')
FIXO = ' Same standing pose, same height, same coarse pixel art style with thick black outline and flat shading, same plain magenta background. Full body visible, no text, no logo.'
CARLAO = 'Edit image 1. Keep the same man, same face, same beard, same round glasses, same headphones, same clothes. Change only his hair: like the man of image 2, short straight black hair with more volume on top, slightly tousled and brushed up at the front, sides short and dark black fading softly, no bald gray area, natural hairline.' + FIXO
VALCINEI = ('Edit image 1: replace the man by the man of image 2, keeping the pose, the size and the drawing style. The man of image 2: short straight messy spiky black hair standing up on top, short dark sides, light tan brown skin, wide friendly face, thick black mustache only, clean shaven chin with no beard, no glasses, wide confident smile. '
 'No headphones. Clothes: a black football jersey with thin white vertical stripes and short sleeves, no logo and no letters, a black and white striped scarf around his neck, a white captain armband on his arm, black long track pants with a white side stripe and white sneakers.') + FIXO
if __name__ == '__main__':
    gera('aj_carlao', CARLAO, [b, foto('carlao')], seeds=range(1, 5)); gera('aj_valcinei', VALCINEI, [b, foto('valcinei')], seeds=range(1, 7))
