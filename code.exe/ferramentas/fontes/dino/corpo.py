"""Terceira passada: tira a barriga herdada da referencia do Breno; cabeca, roupa e pose ficam."""
import sys
from gerar_ia import *
b = Image.open(AQUI / 'raw/ia/ref_2.png').convert('RGB')
P = ('Edit image 1: make this man thin and athletic. His torso is narrow and straight, no belly at all: the front of the black t-shirt falls in a straight vertical line from the chest to the belt, the waist is narrower than the shoulders. '
 'Keep exactly the same head, beanie with red eyes and white teeth, long curly hair, beard, face, arms, black pants, black sneakers with white soles, same height, same pose, same coarse pixel art style and same magenta background.')
gera('corpo', P, [b], seeds=[1, 2, 3], tam=(768, 1088))
l = [Image.open(f'raw/ia/corpo_{s}.png').convert('RGB').resize((460, 652)) for s in (1, 2, 3)]
m = Image.new('RGB', (1380, 652)); [m.paste(i, (k * 460, 0)) for k, i in enumerate(l)]; m.save(sys.argv[1])
