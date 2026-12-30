"""Confere todos os quadros de todas as animacoes: nada cortado na borda da celula, nada abaixo do chao, nenhum pedaco solto.
python tests/animacoes.py   (sai com codigo 1 se houver defeito)"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
P = Path(__file__).resolve().parent.parent / 'assets/spritesheets'
NO_AR = {('uira', 'desce')}            # golpe no ar: a ponta da lanca passa do pe de proposito
VOA = {'vespa', 'taina', 'iara', 'espectro', 'enguia', 'boitata', 'boitata2'}      # voam, nadam ou sao pecas da serpente: nao pisam
SALTO = {('botof', 'investe')}      # voo da investida: o corpo segue o chefe no ar
ruins = tot = 0
for j in sorted(P.glob('*.json')):
    n = j.stem; d = json.loads(j.read_text('utf8')); im = np.array(Image.open(P / f'{n}.png').convert('RGBA'))[..., 3]; w, h = d['celula']; c = d['colunas']; vistos = {}
    for a, v in d['anims'].items():
        if v['loop'] and len(v['quadros']) < 2: print('  AVISO', n, a, 'tem um quadro so')
        for k, (i, _) in enumerate(v['quadros']):
            q = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w] > 120; tot += 1; e = []
            if not q.any(): e.append('vazio')
            else:
                if q[0].any() or q[-1].any() or q[:, 0].any() or q[:, -1].any(): e.append('cortado na borda da celula')
                b = np.nonzero(q.any(1))[0].max() - d['pivo'][1]
                if n not in VOA and (n, a) not in NO_AR | SALTO and b > 1: e.append(f'{b} px abaixo do chao')
                if n != 'taina':
                    m, _, st, _ = cv2.connectedComponentsWithStats(q.astype(np.uint8), connectivity=8); s = [int(x) for x in st[1:, 4] if x < 24]
                    if s: e.append(f'pedacos soltos {s}')
            if e: ruins += 1; print('  FALHOU', n, a, k, '; '.join(e))
print(f'RESULTADO animacoes: {"OK" if not ruins else str(ruins) + " FALHA(S)"} ({tot} quadros)'); sys.exit(ruins > 0)
