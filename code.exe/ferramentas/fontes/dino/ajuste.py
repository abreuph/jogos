"""Segunda passada do desenho oficial: rosto do gorro maior, cabelo ate o ombro, corpo mais reto."""
import sys
from gerar_ia import *
b = Image.open(AQUI / 'raw/ia/base_4.png').convert('RGB'); f = Image.open(AQUI / 'raw/foto.png').convert('RGB')
P = ('Edit image 1. Keep the same man, same face, same pose, same size, same coarse pixel art style, same magenta background. Change only this: '
 'the embroidered face on the front of the black beanie is much BIGGER, covering the whole height of the folded brim, two big angry red eyes and a very wide white toothy grin, like the beanie of image 2; '
 'his dark brown curly hair is longer and fuller, big round curls falling from under the beanie on both sides of the face down to his shoulders, like in image 2; '
 'his belly is flatter, slim straight black t-shirt with a flat stomach. Full body visible, no text.')
print(gera('ref', P, [b, f], seeds=[1, 2, 3, 4], tam=(768, 1088)))
l = [Image.open(f'raw/ia/ref_{s}.png').convert('RGB').resize((460, 652)) for s in (1, 2, 3, 4)]
m = Image.new('RGB', (1840, 652)); [m.paste(i, (k * 460, 0)) for k, i in enumerate(l)]; m.save(sys.argv[1])
