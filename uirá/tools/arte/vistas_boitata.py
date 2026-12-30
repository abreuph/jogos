"""Cabeca do Boitata de tres quartos e de frente, para o giro ser desenhado e nao achatado."""
import sys
from ia import *
r = Image.open(SAI / 'boitata/r_fechada_s1.png').convert('RGB'); c = Image.new('RGB', (832, 832), r.getpixel((1100, 20))); c.paste(r.crop((640, 100, 1110, 540)), (180, 200))
F = 'Same creature as image 1: grey and black cracked scales, glowing orange eyes, two golden horns, orange spikes on the cheeks, mane of flames on top. Only the head, no neck, no body. Same colors, same detailed pixel art style with dark outline. Plain solid pure blue background, no text.'
for s in (1, 2, 3):
    gera('boitata/v_tq', 'Redraw the serpent head of image 1 rotated in three-quarter view: it looks toward the viewer and a little to the right, both eyes visible, snout pointing to the lower right. ' + F, [c], s, (832, 832))
    gera('boitata/v_frente', 'Redraw the serpent head of image 1 in perfect front view: it looks straight at the viewer, symmetrical face, both eyes visible, one horn on each side, snout in the center pointing to the viewer, mouth closed. ' + F, [c], s, (832, 832))
fr = Image.open(SAI / 'boitata/v_frente_s1.png').convert('RGB')
for s in (1, 2, 3):
    gera('boitata/v_meio', 'Turn the head of image 1 forty-five degrees to the right: three-quarter view, both glowing eyes visible but the far eye smaller and partly hidden by the nose bridge, the snout pointing to the right and toward the viewer, near horn on the left and far horn on the right. ' + F, [fr], s, (832, 832))
    gera('boitata/v_meio2', 'The same head seen halfway between image 1 (front view) and image 2 (side view): three-quarter view looking to the right, snout pointing to the lower right, both eyes visible. ' + F, [fr, c], s, (832, 832))
calma = Image.open(SAI / 'boitata/r_calma_s1.png').convert('RGB').crop((640, 100, 1110, 540))
for n, a in (('v1', 'v_meio2_s2'), ('v2', 'v_meio_s2'), ('v3', 'v_frente_s1')):
    gera(f'boitata/{n}_calma', 'Edit image 1: recolor this serpent head with exactly the colors of image 2: scales of deep blue and silver, calm golden eyes, horns of pale gold, soft white and gold flames. Same head, same pose, same size, same position. Detailed pixel art with dark outline. Plain solid pure blue background, no text.', [Image.open(SAI / f'boitata/{a}.png').convert('RGB'), calma], 1, (832, 832))
