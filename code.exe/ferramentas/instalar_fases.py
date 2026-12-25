"""Traz para o jogo os chefoes, inimigos e cenarios prontos de pixel_chars (pastas gepetto e cenarios, em out/).
Copia as imagens para assets/ e grava assets/fases.js com os tamanhos. Rode de novo sempre que refizer algum desenho."""
import json, shutil, sys
from pathlib import Path
from PIL import Image
J = Path(__file__).resolve().parent.parent; A = J / 'assets'; P = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Repositorio Clone' / 'pixel_chars'
folhas, objs, tam, imgs = {}, {}, {}, []
for d in ('gepetto',):
    for f in sorted((P / d / 'out').glob('*.json')): folhas[f.stem] = json.loads(f.read_text(encoding='utf8')); shutil.copy(f.with_suffix('.png'), A)
for f in sorted((P / 'cenarios' / 'out').glob('*.png')):
    shutil.copy(f, A); imgs.append(f.stem); w, h = Image.open(f).size
    if f.stem.startswith('o_'): objs[f.stem[2:]] = dict(w=w, h=h, e=1)
    else: tam.setdefault(f.stem[:2], [0, 0])[f.stem.endswith('piso')] = w
(A / 'fases.js').write_text('// gerado por ferramentas/instalar_fases.py\nObject.assign(SPRITES, ' + json.dumps(folhas) + ');\nconst IMAGENS_FASES = ' + json.dumps(imgs) + ';\nconst TAM_FASES = ' + json.dumps(tam) + ';\nconst OBJETOS = ' + json.dumps(objs) + ';\n', encoding='utf8')
import re, time
h = J / 'index.html'; h.write_text(re.sub(r'\?v=\d+', '?v=' + str(int(time.time())), h.read_text(encoding='utf8')), encoding='utf8')      # versao nova: o navegador busca tudo de novo
print(len(folhas), 'androides', len(objs), 'objetos', tam)
