"""Corrida e caminhada desenhadas pose a pose: o manequim da a pose exata de cada fase e o FLUX.2 klein veste com Uira.
python ciclos.py corre|anda [fase ...] [-sN]    python ciclos.py guias"""
import sys
from math import cos, sin, pi
from poses import *
from manequim import desenha
COR = Image.open(SAI / 'uira/correb_s1.png')
FASES = ('contact', 'down', 'passing', 'push off')
# pe perto em cada oitavo do ciclo: x, y, angulo. O pe longe esta meio ciclo adiante.
PE = dict(corre=[(25, 1, 14), (13, 0, 0), (-5, 0, 0), (-27, 5, -38), (-39, 25, -85), (-20, 33, -70), (12, 26, -20), (28, 12, 14)],
          anda=[(20, 1, 16), (10, 0, 0), (-2, 0, 0), (-13, 0, 0), (-23, 4, -34), (-15, 11, -45), (3, 9, -12), (18, 5, 14)])
QY = dict(corre=(44, 40.5, 45, 49), anda=(47.5, 46, 49, 49.5)); TR = dict(corre=(17, 20, 17, 14), anda=(4, 6, 4, 3))
def fase(nome, i):
    p = PE[nome]; s = cos(2 * pi * (i + .3) / 8); a = 1. if nome == 'corre' else .62; t = TR[nome][i % 4]; q = (0, QY[nome][i % 4]); ox = 30 * sin(t * pi / 180); oy = q[1] + 28
    mp = (ox - 6 - 15 * a * s, oy - 24 - 3 * s); ml = (ox + 5 + 19 * a * s, oy - (17 if nome == 'corre' else 25) + 9 * a * s)
    inc = -.16 - .05 * s; return dict(quadril=q, tronco=t, cabeca=t * .3, pe_p=p[i], pe_l=p[(i + 4) % 8], mao_p=mp, mao_l=ml, lanca=(mp[0] - 44, mp[1] - 44 * inc, mp[0] + 46, mp[1] + 46 * inc))
def guia(nome, i): return desenha(fase(nome, i), 832, 6.0, 742, 400)
PEDE = ('Redraw the character of image 1 in exactly the body pose of the mannequin in image 2. He is %s to the right, side view. Copy from image 2 the exact position of both legs, both feet, both arms, the lean of the torso and the angle of the spear. '
        'The orange limbs of the mannequin are his near arm and near leg, the blue limbs are his far arm and far leg, partly hidden behind the body. The near hand holds the spear low beside the hip, tip forward to the right; the far hand is an empty fist. Long black hair flows behind him. ')
def pede(nome, i, s=1): return gera(f'uira/{nome}_f{i}', PEDE % ('sprinting' if nome == 'corre' else 'walking calmly') + QUEM['uira'][1], [COR, guia(nome, i)], s, T)
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('-s')]; ss = [int(x[2:]) for x in sys.argv if x.startswith('-s')] or [1]
    if a[0] == 'guias':
        W = Image.new('RGB', (8 * 300, 600))
        for j, n in enumerate(PE):
            for i in range(8): W.paste(guia(n, i).resize((300, 300)), (i * 300, j * 300))
        W.save(FONTE / 'previas/guias.png')
    else:
        for s in ss:
            for i in [int(x) for x in a[1:]] or range(8): pede(a[0], i, s)
        folha([SAI / f'uira/{a[0]}_f{i}_s{s}.png' for s in ss for i in range(8) if (SAI / f'uira/{a[0]}_f{i}_s{s}.png').exists()], FONTE / f'previas/{a[0]}.png', 4, 480)
