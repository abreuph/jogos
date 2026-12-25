"""Refaz a paleta unica a partir dos herois originais e dos desenhos base dos monstros."""
from padrao import *; from reduzir import recorta
h = [np.array(Image.open(AQUI / f'herois_antes/{n}.png').convert('RGBA')) for n in ('ph', 'cassio', 'breno', 'gabriel')]
b = [recorta(f)[::3, ::3] for f in sorted((AQUI / 'raw/ia').glob('b_*_1.png')) if not any(m in f.stem for m in ('m11', 'm31', 'm44'))]
print(len(b), len(faz_paleta(h + h + b, 88, h)), 'cores')
