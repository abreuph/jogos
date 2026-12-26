"""Cozinha da introducao na escala do Marcelo: encolhe a sala desenhada, completa a parede em volta e redesenha tudo no mesmo tamanho. python intro_cozinha_escala.py"""
from cidade_monta import IA
from cidades import *
import numpy as np, cv2, sys
K, CHAO = .64, 344      # a pia fica na cintura dele; onde o armario encosta no chao, em 432 linhas
def base(n, livre, fim):      # livre: colunas so de parede a esquerda e a direita; fim: linha do chao do armario
    a = cv2.resize(np.array(Image.open(IA / f'i_f8_cozinha_{n}.png').convert('RGB')), (768, 432), interpolation=cv2.INTER_AREA)
    e, d = a[:, :livre[0]], a[:, livre[1]:]; cola = lambda t, w: np.concatenate([t if i % 2 else t[:, ::-1] for i in range(w // t.shape[1] + 2)], 1)
    a = np.concatenate([cola(e, 300)[:, -300:], a, cola(d, 300)[:, :300]], 1); teto = a[44:80]; a = np.concatenate([teto if i % 2 else teto[::-1] for i in range(8)] + [a[44:]], 0); fim += 8 * 36 - 44
    a = np.concatenate([a, a[-60:][::-1]], 0); a = cv2.resize(a, None, fx=K, fy=K, interpolation=cv2.INTER_AREA); x = (a.shape[1] - 768) // 2; y = round(fim * K) - CHAO; a = a[y:y + 432, x:x + 768]; assert a.shape == (432, 768, 3), a.shape
    return Image.fromarray(a).resize((1536, 864), 0)
if __name__ == '__main__':
    for n, l, f in () if (IA / 'i_f8_cozinha_k12_1.png').exists() else ((12, (118, 662), 334),):
        r = base(n, l, f); r.save(IA / f'base_cozinha_{n}.png')
        gera(f'i_f8_cozinha_k{n}', 'Redraw image 1 as one clean finished pixel art picture. Keep every piece of kitchen furniture exactly at the same place and at the same small size. Continue the red brick wall evenly and cleanly up to the top and to both sides, with a dark ceiling line and three small hanging lamps at the top with warm light, a framed cork board and a wall clock on the empty wall. Wooden floor along the bottom, empty. No people, no text, no letters.', [r], seeds=[1, 2], tam=(1536, 864))
    gera('i_f8_cozinha_m', 'Redraw image 1 as one clean finished pixel art picture. Keep the stove, the extractor hood, the two counters, the fridge, the shelves and the ceiling lamps exactly at the same place and at the same small size. Furnish the empty wall at the same small scale: on the left a tall wooden pantry shelf full of jars and sacks and a stack of wooden crates full of purple yams, on the right a small wooden dining table against the wall with stools, plates and a fruit bowl and a small water cooler, two windows with a dark blue night sky and a few framed pictures and a garlic braid on the upper wall. Even clean red brick wall. The wooden floor is made of plain straight horizontal planks, empty. No people, no text, no letters.', [Image.open(IA / 'i_f8_cozinha_k12_1.png').convert('RGB')], seeds=[1, 2, 3, 4], tam=(1536, 864))
