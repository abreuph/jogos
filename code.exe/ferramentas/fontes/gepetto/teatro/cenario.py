"""Cenario da fase 7 a partir da foto do teatro que o PH mandou. python teatro/cenario.py [nome ...] [-s1-2]"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from cidades import *
F = Image.open(AQUI / 'teatro/teatro.webp').convert('RGB').crop((0, 4, 1950, 507)); G = 'violet purple light and thorny roots everywhere, dark dramatic, abandoned and corrupted'
SP = 'Seen straight from the side, wide panorama that continues to the left and to the right. No people, no robots, no text, no letters, no frame.'
def corta(x0, y0, x1, y1, w=1536, h=576): return F.crop((x0, y0, x1, y1)).resize((w, h), 0)
def praca():      # a foto inteira com a praca embaixo
    c = F.crop((330, 0, 1650, 503)); q = Image.new('RGB', (1320, 742), (46, 34, 58)); q.paste(c, (0, 40)); q.paste(F.crop((330, 0, 1650, 40)), (0, 0)); return q.resize((1536, 864), 1)
def inteiro():      # guia do teatro restaurado: a parte cortada recebe a parede rosa de volta
    q = praca(); p = q.crop((70, 292, 262, 640)); 
    for i in range(6): q.paste(p if i % 2 else p.transpose(0), (262 + i * 170, 292))
    return q
S = dict(
 f9_fundo0=((1536, 576), lambda: [corta(0, 318, 488, 501)], 'the square in front of the pink Amazonas opera house theatre of Manaus: big trees on the left, iron fence with stone pillars, then the pink wall of the theatre with white columns and arched windows, cracked, dark thorny roots climbing on the wall, violet and red night sky of an eclipse with clouds. ' + SP),
 f9_fundo1=((1536, 576), lambda: [corta(372, 300, 910, 501)], 'the pink wall of the theatre with arched windows on the left, and then the building is cut open: broken red brick edge and the dark inside with wooden stairs, broken wooden floors, hanging vines and torn red curtains. ' + SP),
 f9_fundo2=((1536, 576), lambda: [corta(745, 262, 1205, 434)], 'inside the great hall of the old opera house theatre: four rows of golden balconies with red velvet curtains and golden columns, dark, cracked, thick roots hanging from the ceiling, soft violet light. No chandelier. ' + SP),
 f9_fundo3=((1536, 576), lambda: [corta(735, 240, 1215, 420)], 'inside the great hall of the old opera house theatre: golden balconies with red velvet, golden columns, painted ceiling, one big crystal chandelier in the center, thick roots hanging, soft violet light. ' + SP),
 f9_fundo4=((1536, 576), lambda: [corta(735, 240, 1215, 420)], 'the big stage of the same opera house, seen from the front: huge red velvet curtains, torn and open on both sides, golden carved proscenium arch, and behind it the deep dark empty stage with violet mist, stage spot lights, thick thorny roots with violet crystals growing at the sides. No chandelier. ' + SP),
 f9_piso=((1536, 320), lambda: [Image.open(ANT / 'f1_piso.png').convert('RGB').crop((0, 0, 384, 80)).resize((1536, 320), 0)], None),
 f8_teatro=((1536, 864), lambda: [praca()], 'the pink Amazonas opera house theatre of Manaus cut open in the middle, showing its golden balconies and the chandelier, the yellow and green tiled dome wrapped by giant roots, a black sun eclipse with red light in the cloudy violet sky. The bottom part is an empty wide paved square made of black and white wave mosaic stones, dark. No people, no robots, no text, no letters.'),
 f8_gala=((1536, 864), lambda: [inteiro()], 'the outside of the Amazonas opera house theatre of Manaus, completely restored and beautiful: the whole long pink facade is closed, one continuous solid wall with white columns, a central white entrance portico with a balcony and stairs, tall arched windows full of warm golden light, no interior visible, no cut, no balconies of the inside, the shining dome with green, yellow and blue tiles, no roots, no cracks, no hole, green trees, warm golden sunrise sky with soft pink clouds, no eclipse. The bottom part is an empty wide paved square made of clean black and white wave mosaic stones in the morning light. No people, no text, no letters.'),
 f8_palco=((1536, 864), lambda: [corta(745, 240, 1205, 499, 1536, 864)], 'the stage of the restored Amazonas opera house theatre on a gala night, seen from the front: shining golden carved proscenium arch, huge clean red velvet curtains open on both sides, painted backdrop of the Amazon river meeting of waters at sunset, warm golden spot lights, golden balconies on both sides. The bottom quarter is the flat empty shiny wooden stage floor. Everything new and clean, no roots, no cracks. No people, no text, no letters.'))
PISO = 'the floor of the hall of an old opera house: at the top a low golden carved wooden baseboard, then dark polished brown wooden parquet boards seen in perspective, with a wide worn dark red carpet strip along the middle, some cracks, dust, small debris, thin roots and faint violet light. Medium dark, low contrast. It continues to the left and to the right'
if __name__ == '__main__':
    a = sys.argv[1:]; s = [1, 2]
    if a and a[-1].startswith('-s'): x, y = a.pop()[2:].split('-'); s = list(range(int(x), int(y) + 1))
    for n in a or S:
        tam, r, d = S[n]; muda = n in ('f8_gala', 'f8_palco', 'f9_fundo4')      # estes mudam a foto; os outros so redesenham
        p = f'Repaint image 1 as {EST}. It is the floor of a side view fighting game, seen from the side and slightly from above: {PISO}. No people, no objects standing, no text.' if n == 'f9_piso' else (f'Using image 1 as reference of the building, colors and art style, draw it as {EST}: {d}' if muda else f'Repaint image 1 as {EST}. Keep the same composition, buildings, colors and light, but much more detailed. It is {d}')
        gera('c_' + n, p, r(), seeds=s, tam=tam); print(n, flush=True)
