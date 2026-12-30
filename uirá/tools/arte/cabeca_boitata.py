"""Cabeca do Boitata com o pescoco reto para tras: monta cabeca + corpo num esboco e o motor local costura os dois."""
import sys; sys.path.insert(0, 'tools/arte')
from ia import *
import numpy as np
AZ = (20, 92, 255)
def corte(n, s=1):
    i = Image.open(SAI / f'boitata/{n}_s{s}.png').convert('RGB').resize((832, 832), 3); a = np.array(i).astype(int); m = ~((a[..., 2] > a[..., :2].max(-1) + 60) & (a[..., 2] > 170) & (a[..., 0] < 110)); return i, Image.fromarray((m * 255).astype('uint8'))
def esboco(n, s=1):
    W = Image.new('RGB', (1152, 640), AZ); b, mb = corte('corpo'); x = b.crop((60, 260, 790, 560)) if 0 else None
    c = Image.open(SAI / 'boitata/corpo_s1.png').convert('RGB'); a = np.array(c).astype(int); m = ~((a[..., 2] > a[..., :2].max(-1) + 60) & (a[..., 2] > 150)); ys, xs = np.nonzero(m); q = (xs.min() + 30, ys.min(), xs.max() - 30, ys.max() + 1); c = c.crop(q); mm = Image.fromarray((m * 255).astype('uint8')).crop(q); e = 215 / c.height; t = (int(c.width * e), 215); W.paste(c.resize(t), (-260, 235), mm.resize(t))
    h, mh = corte(n, s); from PIL import ImageDraw
    p = Image.new('L', h.size, 0); ImageDraw.Draw(p).polygon([(360, 60), (832, 60), (832, 832), (480, 832), (480, 500), (400, 420), (330, 380), (330, 300), (385, 250)], fill=255); mh = Image.composite(mh, Image.new('L', h.size, 0), p); W.paste(h, (330, 30), mh); return W
P = 'Image 1 is a rough collage. Redraw it as one clean finished sprite: a fire serpent in perfect side view, straight like an arrow, its thick neck perfectly horizontal and as tall as the back of the head, coming from the left border of the image and joining smoothly and seamlessly behind the skull and the jaw. Black cracked scales with glowing lava lines on the upper side, golden belly scales on the lower side, a mane of flames along the top of the neck streaming back to the left. Head facing right, two golden horns pointing back to the left, %s. Same colors, detailed pixel art with dark outline. Plain solid pure blue background, no text.'
if __name__ == '__main__':
    e = esboco('cabeca'); e.save(sys.argv[1] + '/esb.png')
    base = Image.open(SAI / 'boitata/r_fechada_s1.png').convert('RGB')
    F = ' Nothing else changes: same body, same horns, same mane, same position, same size. Detailed pixel art with dark outline. Plain solid pure blue background, no text.'
    ab = Image.open(SAI / 'boitata/n_ruge2_s2.png').convert('RGB').crop((330, 60, 832, 560))
    for s in (1, 2): gera('boitata/r_aberta', 'Edit image 1: open the mouth of the serpent wide, exactly like the mouth in image 2: big golden fangs, glowing orange throat, tongue of fire inside.' + F, [base, ab], s, (1152, 640))
    for s in (1, 2): gera('boitata/r_meia', 'Edit image 1: the mouth of the serpent slightly open, showing a row of small golden fangs and a little orange glow inside.' + F, [base, ab], s, (1152, 640))
    gera('boitata/r_cansa', 'Edit image 1: the serpent is exhausted, eyelid closed over the eye, no glow in the eye, mouth slightly open.' + F, [base], 1, (1152, 640))
    gera('boitata/r_calma', 'Edit image 1: the serpent is purified: scales of deep blue and gold, calm golden eye, soft white and gold flames.' + F, [base], 1, (1152, 640))
    m = Image.open(SAI / 'boitata/r_meia_s2.png').convert('RGB')
    for s in (1, 2, 3): gera('boitata/r_ruge', 'Edit image 1: the serpent roars, the lower jaw drops much further down so the mouth is wide open at ninety degrees, big golden fangs above and below, dark red throat with orange fire deep inside.' + F, [m], s, (1152, 640))
