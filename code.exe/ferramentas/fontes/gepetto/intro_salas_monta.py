"""Reduz as salas da introducao para dois pontos por ponto do jogo e instala. python intro_salas_monta.py"""
from cidade_monta import *
ESCOLHA = dict(f8_cozinha='m_3', f8_codigo=2, f8_festa=2)
if __name__ == '__main__':
    p = JOGO / 'fases.js'; b = p.read_text(encoding='utf8'); l = json.loads(re.search(r'IMAGENS_FASES = (\[.*?\]);', b).group(1))
    for n, s in ESCOLHA.items():
        a = cv2.resize(np.array(Image.open(IA / f'i_{n}_{s}.png').convert('RGB')), (768, 432), interpolation=cv2.INTER_AREA)
        for d in (OUT, JOGO): Image.fromarray(tons(a, 110)).save(d / f'{n}.png')
        if n not in l: l.append(n)
    p.write_text(re.sub(r'IMAGENS_FASES = \[.*?\];', lambda m: 'IMAGENS_FASES = ' + json.dumps(l) + ';', b), encoding='utf8'); print(l[-5:])
