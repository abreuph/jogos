"""Salas dos quatro na introducao: cozinha, canto do codigo e salao da festa, com o escritorio do jogo de referencia. python intro_salas.py [nome ...] [-sN-M]"""
import sys
from cidades import *
EST2 = EST + ', side view, straight on, the wooden floor is a flat empty strip along the bottom quarter of the image, nothing standing on the floor in the middle, cozy warm light, night'
S = dict(
 f8_cozinha='a very wide office kitchen seen from far away, wide shot, same red brick wall, same wooden floor. All the furniture is SMALL compared with the image, everything sits low: the kitchen counter runs along the wall and is only one ninth of the image height, a small four burner stove of the same low height is built in the middle of the counter with a small slim extractor hood over it, the fridge is only one quarter of the image height, small sink, small hanging pans, small shelves with tiny jars, a small wooden crate of purple yams on the counter, small windows with a dark blue night sky, small lamps, and a lot of empty brick wall above the furniture',
 f8_codigo='a programmer corner in the same building as image 1, same red brick wall, same wooden floor: one huge wall monitor in the center with a completely black empty screen, server racks with small lights on the right, cables, sticky notes, coffee mugs on a shelf, a small lamp, plant',
 f8_festa='the lounge of the same building as image 1 being decorated for a party, same red brick wall, same wooden floor: colorful string lights and paper bunting hanging from the ceiling, a disco ball, balloons, a long table by the wall with cups and drinks, stacked cardboard boxes with cables, a ladder leaning on the wall, purple and cyan light, a window with a dark blue night sky')
if __name__ == '__main__':
    a = sys.argv[1:]; s = [1, 2, 3]
    if a and a[-1].startswith('-s'): x, y = a.pop()[2:].split('-'); s = list(range(int(x), int(y) + 1))
    ref = Image.open(JOGO / 'f8_sala.png').convert('RGBA'); r = Image.new('RGB', ref.size, (14, 18, 52)); r.paste(ref, (0, 0), ref); r = r.resize((1536, 864), 0)
    for n in a or S: gera('i_' + n, f'Using image 1 only as reference of art style, scale, wall, floor and light, draw a new room as {EST2}. The room is {S[n]}. No people, no robots, no text, no letters, no frame.', [r], seeds=s, tam=(1536, 864)); print(n, flush=True)
