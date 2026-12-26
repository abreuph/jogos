"""Desenho oficial de Marcelo, Matheus, Carlao e Valcinei: foto (rosto, cabelo, oculos, barba) + desenho do Gustavo (traco, pose e proporcao).
python base.py quem 1,2,3"""
import sys
from gerar_ia import *
QUEM = dict(
 marcelo='short curly black hair with small tight curls on top, broad face, light brown skin, black rectangular glasses with thick black frame, thick dark eyebrows, clean shaven with no beard and no mustache, friendly smile. He is a cook and a programmer: he wears a dark green t-shirt with short sleeves, a long clean white kitchen apron over the shirt tied at the waist, a red kitchen towel over his shoulder, dark blue jeans and black shoes',
 matheus='short wavy black hair combed back to the side, full trimmed black beard and mustache, light skin, glasses with transparent clear thin frame, thick dark eyebrows, charming confident half smile. He is an elegant charming heartbreaker and a programmer: he wears an open dark brown leather jacket with a big collar over a white ribbed t-shirt, one red rose in the chest pocket of the jacket, black slim trousers and polished brown boots',
 carlao='short straight black hair with shaved faded sides, full trimmed black beard and mustache, light brown skin, thin round metal frame glasses, friendly smile. He is a techno and trance DJ and a programmer: he wears a plain dark maroon t-shirt with short sleeves, big black headphones with glowing cyan ear cups resting around his neck, black cargo trousers and cyan neon sneakers with white soles',
 valcinei='short messy spiky black hair with shaved faded sides, a black mustache only, no beard, no glasses, tanned brown skin, wide confident smile. He is the leader of the programmers and a football fan: he wears a black football jersey with thin white vertical stripes and short sleeves, no logo and no letters, a black and white striped knitted scarf around his neck, a white captain armband on his arm, black long track pants with a white side stripe and white sneakers')
def pede(q): return ('Full body video game character sprite of the adult man of image 1, drawn in exactly the same coarse pixel art style, same body proportions, same pose and same size as the character of image 2: thick black pixel outline, flat shading, big square pixels. '
 f'Keep the face of the man of image 1 recognizable: {QUEM[q]}. '
 'Do not copy the hair, the face or the clothes of image 2. Average build, relaxed standing pose, arms down, empty hands, legs slightly apart, three-quarter view facing right. Full body from hair to shoes visible, plain magenta background, no shadow, no text, no logo.')
if __name__ == '__main__':
    f = Image.open(AQUI / 'raw' / f'foto_{sys.argv[1]}.png').convert('RGB'); b = Image.open(AQUI.parent / 'gustavo' / 'raw' / 'ref1.png').convert('RGB')
    print(gera('base_' + sys.argv[1], pede(sys.argv[1]), [f, b], seeds=[int(s) for s in sys.argv[2].split(',')], tam=(768, 1088)))
