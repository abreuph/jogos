"""Textura de terreno das fases 2, 3 e 5: a folha do autor virava paisagem, entao a referencia aqui e a propria textura da fase 1."""
from cenario_f25 import *
T = Image.open(SAI / 'tile/terra_s1.png').convert('RGB')
for r, p in dict(ducke='dark brown compact earth full of grey rounded boulders with a little moss and thick brown roots').items():
    gera(f'tile/terra_{r}', f'Same flat texture style as image 1, but showing {p}. Flat game texture filling the entire image, uniform distribution, dark, low contrast, seen straight from the front. Not a landscape, no trees, no light, no text.', [T], 1, (768, 768))
for r, p in dict(distrito='an old wall of dark grey brown bricks and concrete blocks, a few thin rusty horizontal pipes and riveted iron plates, stains of soot', ponta='packed greyish brown dark sand with a few broken cream stone blocks, small shells and pebbles, muted colors').items():
    gera(f'tile/terra_{r}', f'Pixel art game texture tile, 32-bit era, crisp square pixels, black outlines: {p}. Flat texture filling the entire image, uniform distribution, dark, low contrast, seen straight from the front. Not a landscape, no plants, no light source, no text.', [], 1, (768, 768), refaz=True)
