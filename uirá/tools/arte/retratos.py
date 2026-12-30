"""Retratos da caixa de conversa: todos com o rosto no centro, do topo do cabelo aos ombros, e fundo liso (sem a grade da folha)."""
from ia import *
def c(f, cx): return Image.open(REFS / f'{f}.webp').convert('RGB').crop(cx).resize((768, 768), 1)
FIM = ' Same face, same colors, same detailed pixel art style with dark outline, not blurry. Plain solid very dark blue-grey background, no grid lines, no frame, no text.'
R = dict(curupira=(c(5, (88, 200, 192, 304)), 'Redraw image 1 as a character portrait, head and shoulders of the same creature: long flaming red and orange fire hair, pointed ears, glowing green eyes, brown skin, leaves on the shoulders, angry look. The face is in the center of the image, the whole fire hair is visible with a small space above it.' + FIM),
         araci=(c(8, (314, 256, 424, 366)), 'Redraw image 1 exactly the same: portrait of the same elderly woman with long grey hair in braids and dark shawl, face in the center. Remove the grid lines of the background.' + FIM),
         taina=(c(8, (905, 235, 1075, 405)), 'Redraw image 1 exactly the same: the same luminous green and golden spirit hummingbird, whole bird in the center. Remove the grid lines of the background.' + FIM))
if __name__ == '__main__':
    for n, (im, p) in R.items():
        for s in ((1, 2, 3) if n == 'curupira' else (1, 2)): gera(f'retratos/{n}', p, [im], s, (768, 768))
    folha([SAI / f'retratos/{n}_s{s}.png' for n in R for s in (1, 2, 3) if (SAI / f'retratos/{n}_s{s}.png').exists()], FONTE / 'previas/retratos.png', 4, 400)
