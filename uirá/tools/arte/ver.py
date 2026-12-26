import sys
from ia import *
n, z = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1
im = Image.open(UIRA / f'assets/spritesheets/{n}.png'); b = Image.new('RGB', im.size, (70, 86, 84)); b.paste(im, (0, 0), im); b.resize((im.width * z, im.height * z), 0).save(UIRA / f'arte_fonte/previas/v_{n}.png')
