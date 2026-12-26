from ia import *; from manequim import *
import time
a = Image.open(REFS / '1.webp').convert('RGB'); ref = quadra(a.crop((48, 935, 250, 1105)))
P = {'corre0': dict(quadril=(0, 46), tronco=18, pe_p=(24, 3, 10), pe_l=(-30, 20, -60), mao_p=(-14, 55), mao_l=(22, 66), lanca=(-50, 62, 40, 44)),
     'corre2': dict(quadril=(0, 47), tronco=16, pe_p=(-2, 0, 0), pe_l=(-8, 24, -50), mao_p=(-4, 52), mao_l=(12, 60), lanca=(-46, 60, 44, 44)),
     'alto': dict(quadril=(0, 44), tronco=-8, pe_p=(-14, 0), pe_l=(16, 0), mao_p=(2, 98), mao_l=(-14, 90), lanca=(30, 108, -46, 80))}
if __name__ == '__main__':
    out = []
    for k, p in P.items():
        g = desenha(p); t = time.time()
        f = gera('piloto/' + k, 'Image 1 is the character: an indigenous Amazonian warrior with long black hair, brown leather armor, dark green trousers, brown boots and a spear with a golden and green tip. Image 2 is a pose guide mannequin. Redraw the character of image 1 in exactly the same pose, same size and same position as the mannequin of image 2: legs, arms, torso, head and spear exactly like the mannequin. The orange limbs are the near arm and leg, the blue limbs are the far arm and leg. Side view facing right. Same face, same hair, same clothes, same colors as image 1. Detailed dark fantasy pixel art, crisp square pixels, dark outline. Plain solid magenta background, no shadow, no effects, no text.', [ref, g], 1)
        print(time.time() - t); gg = SAI / f'piloto/{k}_guia.png'; g.save(gg); out += [gg, f]
    folha(out, SAI / 'piloto/folha.png', 6, 330)
