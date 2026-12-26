"""Recorta as tres imagens que o PH mandou para a fase 7 (Teatro Amazonas) e guarda como referencia dos desenhos."""
from pathlib import Path; from PIL import Image, ImageOps
A = Path(__file__).resolve().parent; F = A.parent / 'fase6'; M = Image.open(A / 'monstros.webp').convert('RGB'); C = Image.open(A / 'cabeca.webp').convert('RGB')
CX = dict(maestro=(50, 30, 380, 415), bailarina=(395, 30, 750, 430), lustre=(805, 10, 1115, 415), ruina=(25, 460, 370, 845), piranhao=(410, 510, 755, 775), raizal=(780, 530, 1140, 845))
for n, b in CX.items():
    im = M.crop(b); (ImageOps.mirror(im) if n in ('bailarina', 'piranhao', 'raizal') else im).save(F / f'{n}.png')      # no jogo todos olham para a direita
ImageOps.mirror(C.crop((230, 50, 925, 840))).save(F / 'cranio.png')
