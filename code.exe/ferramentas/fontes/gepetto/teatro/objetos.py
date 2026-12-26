"""Objetos que ficam atras da luta na fase 7. python teatro/objetos.py [nome ...] [-s1-2]"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from gerar import *
A = Path(__file__).resolve().parent
# nome: (altura em pontos do jogo, o que e)
OBJ = dict(poltronas=(36, 'a row of four old theater seats side by side, dark red velvet with golden carved wood frames, a little torn and dusty'),
 estatua=(88, 'a white marble statue of a muse holding a lyre on a stone pedestal, fully dressed in a long robe, cracked, with dark thorny roots around the pedestal'),
 raizes=(112, 'a big cluster of thick dark thorny twisted roots growing up from the floor, with glowing violet crystals between them'),
 piano=(50, 'an old broken black grand piano with the lid open, some keys missing, one leg broken, thin violet light inside'),
 lustrao=(48, 'a wide golden theater chandelier with many curved arms and glass lamps, fallen and resting tilted on the floor, some arms bent, long strings of crystal beads, a broken chain on top'),
 pilar=(118, 'a tall round golden and cream theater column with carved capital, cracked, a torn dark red curtain tied on it'),
 castical=(58, 'a tall standing golden floor candelabra with five candles with violet flames'),
 partituras=(40, 'three wooden music stands with sheets of paper and a cello leaning on a small chair, dusty'))
if __name__ == '__main__':
    a = sys.argv[1:]; s = [1, 2]
    if a and a[-1].startswith('-s'): x, y = a.pop()[2:].split('-'); s = list(range(int(x), int(y) + 1))
    for n in a or OBJ:
        gera('t_o_' + n, f'A video game background object sprite: {OBJ[n][1]}. Draw it in exactly the same art style as image 1: clean retro pixel art, big square pixels, thin black pixel outline, simple flat colors with only two or three tones per color, few small details. Only this object, no people. Side view, straight on. The whole object completely visible with margin on all sides, plain solid green background, no floor, no shadow, no text.', [estilo('gigas')], seeds=s, tam=(T, T)); print(n, flush=True)
