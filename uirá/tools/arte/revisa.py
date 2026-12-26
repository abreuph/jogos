"""Folha de revisao: uma linha por animacao, com a linha do chao em vermelho. python revisa.py saida personagem [animacao ...]"""
import sys
from pixel import *
from PIL import ImageDraw
def revisa(saida, nome, so=()):
    d = json.loads((UIRA / f'assets/spritesheets/{nome}.json').read_text('utf8')); im = Image.open(UIRA / f'assets/spritesheets/{nome}.png'); w, h = d['celula']; c = d['colunas']; ls = [(a, v['quadros']) for a, v in d['anims'].items() if not so or a in so]
    W = Image.new('RGB', (max(len(q) for _, q in ls) * w, len(ls) * h), (78, 96, 92)); D = ImageDraw.Draw(W)
    for r, (a, qs) in enumerate(ls):
        D.line((0, r * h + d['pivo'][1], W.width, r * h + d['pivo'][1]), fill=(170, 60, 60)); D.text((3, r * h + 3), a, fill='white')
        for k, (i, _) in enumerate(qs): t = im.crop((i % c * w, i // c * h, i % c * w + w, i // c * h + h)); W.paste(t, (k * w, r * h), t)
    W.save(saida)
if __name__ == '__main__': revisa(sys.argv[1], sys.argv[2], sys.argv[3:])
