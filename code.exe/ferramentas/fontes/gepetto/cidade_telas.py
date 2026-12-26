"""As telas da historia (intro e final) no mesmo desenho das cidades novas. python cidade_telas.py [nome ...] [-sN]"""
from cidades import *
T = dict(f7_fundo='sunrise over the wide Negro river seen from a wooden pier, huge sun with light rays, on the left the city of Manaus with the opera house green dome, on the right the cable stayed bridge, a river boat',
 f8_noite='the pink Amazonas opera house theatre of Manaus with its green and yellow tiled dome at the center of a square at night, tall buildings on both sides, trees, street lamps, stars and crescent moon, peaceful',
 f8_ataque='the pink Amazonas opera house theatre of Manaus with its green and yellow tiled dome under attack, dark red sky, smoke columns, fire, tall dark buildings on both sides, rubble in front',
 f8_ruina='the pink Amazonas opera house theatre of Manaus with its green and yellow tiled dome after an attack, dark red sky, smoke columns, fire, no tall buildings, rubble in front',
 f8_sala='the inside of a cozy programmer office at night: brick wall, whiteboard with text "SPRINT 42", server rack, dark green poster with text "HELLO WORLD", plant, wooden floor; the big window is a plain solid green area',
 f8_destruida='the inside of a destroyed programmer office: brick wall with a huge broken hole, fallen server rack, small fires, bricks on the floor, dark green poster with text "HELLO WORLD"; the hole is a plain solid green area')
a = sys.argv[1:]; s = int(a.pop()[2:]) if a and a[-1].startswith('-s') else 1
for n in a or T:
    im = Image.open(ANT / f'{n}.png').convert('RGBA'); r = Image.new('RGB', im.size, (0, 255, 0)); r.paste(im, (0, 0), im); r = r.resize((1536, 864), 0)
    gera('c_' + n, f'Repaint image 1 as {EST}. Keep exactly the same composition: everything stays in the same place with the same size, same silhouette and same colors, but much more detailed and beautiful. It is {T[n]}. No people, no robots.', [r], seeds=[s], tam=(1536, 864)); print(n, flush=True)
