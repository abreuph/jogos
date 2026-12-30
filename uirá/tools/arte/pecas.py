"""Pecas escondidas no desenho da corrida de Uira, pedidas ao motor local: tronco sem bracos nem lanca, e so as pernas de fora."""
from poses import *
COR = Image.open(SAI / 'uira/correb_s1.png'); FIM = ' Everything else stays exactly the same as in image 1: same head, face, long black hair, headband, leather armor, belt, skirt, same position and size, same detailed pixel art style with dark outline. Plain solid magenta background, no text.'
PC = {'uira/tronco': 'Edit image 1: remove the spear completely, remove both arms completely, from the shoulders to the hands. The man has no arms: the leather armor and the shoulder pad are fully visible, with the side of the leather vest and belt where the arm was.' + FIM,
      'uira/semlanca': 'Edit image 1: remove the spear completely. His near hand is a closed empty fist. Show the leather skirt and trousers that were hidden behind the spear.' + FIM}
if __name__ == '__main__':
    for n, p in PC.items():
        for s in (1, 2, 3): gera(n, p, [COR], s, T)
    folha([SAI / 'uira/correb_s1.png'] + [SAI / f'{n}_s{s}.png' for n in PC for s in (1, 2, 3)], FONTE / 'previas/pecas.png', 4, 640)
