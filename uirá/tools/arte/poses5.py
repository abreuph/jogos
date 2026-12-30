"""Quinta rodada: nado e conjuracao de Uira (poderes das fases 3 a 5) e retratos da caixa de conversa das fases 2 a 5."""
from poses4 import *
from retratos import FIM
U = {'uira/nado1': ('uira/ar1', 'Redraw the man of image 1 swimming underwater to the right: the whole body horizontal, face looking right, one arm stretched forward to the right, the other hand holds the spear along the body, legs extended back to the left with one knee slightly bent, hair flowing back.'),
     'uira/nado2': ('uira/ar1', 'Redraw the man of image 1 swimming underwater to the right: the whole body horizontal, face looking right, the free arm pulled back beside the hip after the stroke, the other hand holds the spear along the body, legs together stretched back to the left, hair flowing back.'),
     'uira/conjura0': ('uira/guarda', 'Redraw the man of image 1 gathering power: spear held vertical in the back hand with the butt on the ground, the free hand closed near the chest, knees bent, looking right.'),
     'uira/conjura1': ('uira/guarda', 'Redraw the man of image 1 casting: spear held vertical in the back hand with the butt on the ground, the free arm stretched forward to the right with the open palm pointing right, front knee bent, looking right.')}
P = dict(yarai=('yarai/fala', 'the same indigenous woman explorer with short dark hair, calm confident smile'), maira=('maira/fala', 'the same indigenous artisan woman with dark hair tied back and leather apron'), bento=('bento/fala', 'the same middle-aged man with short beard and a big backpack'), raul=('raul/fala', 'the same grey haired tired warrior with improvised armor'),
 mapinguari=('mapinguari/guarda', 'the same colossal dark furred monster, only the head with the single big glowing eye and the shoulders'), boitata=('boitata/cabeca', 'the same serpent head with golden horns and flames'), iara=('iara/flutua', 'the same river spirit woman with long floating dark hair, golden headpiece, glowing eyes; close portrait of face, hair and shoulders covered by a high collar of dark fish scales'), boto=('boto/guarda', 'the same pink river dolphin gentleman with cream hat and cream suit, glowing pink eyes'))
if __name__ == '__main__':
    for n, (r, p) in U.items():
        for s in (1, 2): gera(n, p + IGUAL, [Image.open(SAI / f'{r}_s1.png')], s, T)
    for n, (r, p) in P.items():
        for s in (1, 2): gera(f'retratos/{n}', f'Redraw image 1 as a character portrait, head and shoulders of {p}. The face fills most of the image and is in the center.' + FIM, [Image.open(SAI / f'{r}_s1.png')], s, (768, 768))
    folha([SAI / f'{n}_s{s}.png' for n in U for s in (1, 2)] + [SAI / f'retratos/{n}_s{s}.png' for n in P for s in (1, 2)], FONTE / 'previas/poses5.png', 8, 240)
