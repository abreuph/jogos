"""O cara roxo do Marcelo, a partir da foto de referencia (raw/foto_cara.png): inteiro/cortado, no prato, e o Marcelo servindo. Fundo verde nos objetos, porque o cara e roxo como o fundo rosa das outras geracoes."""
import sys; from pathlib import Path
from PIL import Image
import numpy as np
import gerar_poses as G
R = Path(__file__).resolve().parent / 'raw'; foto = Image.open(R / 'foto_cara.png').convert('RGB'); foto.thumbnail((640, 640)); f = Image.new('RGB', (640, 640), (120, 120, 120)); f.paste(foto, ((640 - foto.width) // 2, (640 - foto.height) // 2))
EST = ' Coarse retro pixel art game item, big square pixels, thick black pixel outline around the whole object, flat shading with two or three tones per color. Plain solid bright green background, no shadow, no text, no person, only this object, completely visible with margin.'
O = dict(o_cara='Redraw the purple yam of image 1 as a game item: one brown rough yam root cut in half, showing the round bright purple flesh toward the viewer, side view.', o_prato='One round white plate seen from the side and slightly from above, with a pile of thick round slices of cooked purple yam with the bright purple flesh and thin brown skin of image 1, a little butter and green herbs on top. No fish, no meat.',
 o_panelao='A giant black iron cauldron with two handles on short legs, wide open mouth, full of creamy bright purple yam soup with round slices of the purple yam of image 1 floating, front view.')
for n in sys.argv[1:] or [*O, 'serve']:
    if n in O:
        G.gera(n + 'v', O[n] + EST, [f], seeds=[1, 2], tam=(512, 512))
        for k in (1, 2):      # o verde vira o rosa que os recortes esperam
            a = np.array(Image.open(G.SAI / f'{n}v_{k}.png').convert('RGB')).astype(int); b = np.median(a[:8].reshape(-1, 3), 0); v = (a[..., 1] - np.maximum(a[..., 0], a[..., 2]) > 50) & (np.abs(a - b).sum(2) < 190); a[v] = (255, 0, 255); Image.fromarray(a.astype(np.uint8)).save(G.SAI / f'{n}_{k}.png')
    else:
        r = Image.open(R / 'ref_marcelo.png').convert('RGB'); c = Image.new('RGB', (1088, 1088), r.getpixel((5, 5))); c.paste(r, (160, 0)); c = c.resize((G.T, G.T), Image.LANCZOS)
        G.gera('marcelo_serve', 'Redraw the character of image 1 in a new pose. He stands proudly like a chef presenting his best dish: his near arm extended to the right holding one white plate at chest height, on the plate there is a pile of thick round slices of the dark purple yam of image 2 with brown skin, the other hand on his hip, big happy smile. No fish, no meat. ' + G.QUEM['marcelo'] + G.FIM.format(v=G.LADO), [c, f], seeds=[1, 2], tam=(G.T, G.T))
    print(n, flush=True)
