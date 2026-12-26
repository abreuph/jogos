"""Recria as cidades do jogo com o mesmo detalhe dos personagens (dois pontos por ponto do jogo). O cenario antigo serve de guia da composicao.
python cidades.py fundo f1 [painel ...] | piso f1 | obj nome ... ; ultimo argumento -sN muda a semente"""
import sys
from gerar_ia import *
JOGO = Path.home() / 'GamePH/DevGamer/jogo-ph/assets'; ANT = AQUI / 'cidade_antes'; ANT.mkdir(exist_ok=True)
import shutil
for f in [*JOGO.glob('f[1-8]_*.png'), *JOGO.glob('o_*.png'), *JOGO.glob('carro?.png'), JOGO / 'predios.png']:
    if not (ANT / f.name).exists(): shutil.copy(f, ANT)
EST = 'high quality detailed 16-bit arcade beat em up pixel art background, like Final Fight and Streets of Rage, crisp square pixels, thin dark outlines, rich hand placed shading with three or four tones per color, volume, light and texture, realistic materials'
LUGAR = dict(
 f1='historic downtown square of Manaus, Brazil, at night after a robot attack: pink Belle Epoque Amazonas opera house theatre with the green yellow and blue tiled dome, old colonial buildings with arched windows, some broken and burning, smoke, storm clouds, moonlight',
 f2='wrecked modern cable stayed bridge over the wide dark Negro river in the Amazon at sunset, orange and purple sky, burning wreckage far away, city skyline of Manaus on the other side',
 f3='Ponta Negra beach promenade of Manaus at night, tall apartment towers with lit windows, some destroyed, sand beach, river, palm trees, deep blue sky, moon light, rain',
 f4='flooded Amazon rainforest igapo, giant trees with buttress roots, hanging vines, green mist, water reflections, wrecks of old machines covered with plants, small hole in the canopy with sunset light',
 f5='floating harbor of Manaus at the Meeting of the Waters, storm purple sky, two colors river, cargo ships, cranes and containers far away, smoke columns, a dark purple portal in the clouds',
 f6='inside a computer code world, dark deep blue digital space, floating glowing cyan cubes and server towers, circuit lines, falling green code, an energy sphere')
# pedaco com pedido proprio: sem lua repetida nem predio famoso repetido
SEMLUA = '. The sky has only dark clouds and smoke: no moon, no sun'
PEDACO = {('f1', 0): 'old street of downtown Manaus, Brazil, at night after a robot attack, colonial buildings with arched windows, trees and lamps' + SEMLUA, ('f1', 2): 'dark public square of downtown Manaus at night after a robot attack: round trees, iron street lamps, plain grey modern apartment blocks far away, a stone statue, small fires. No palace, no dome' + SEMLUA,
 ('f1', 3): 'dark public square of downtown Manaus at night after a robot attack: a stone statue, round trees, iron street lamps, plain grey modern apartment blocks far away, small fires. No palace, no dome' + SEMLUA, ('f1', 4): 'old street of downtown Manaus, Brazil, at night after a robot attack, colonial buildings with arched windows, trees and lamps' + SEMLUA,
 ('f3', 0): 'Ponta Negra promenade of Manaus at night, tall apartment towers with lit windows, some damaged, palm trees and kiosks, deep blue sky' + SEMLUA, ('f3', 1): 'Ponta Negra beach of Manaus at night, apartment towers with lit windows, some damaged, sand, palm trees and kiosks, deep blue sky' + SEMLUA,
 ('f3', 2): 'Ponta Negra beach of Manaus at night, small apartment buildings far away, sand beach on the left, dark river with a boat on the right, deep blue sky' + SEMLUA,
 ('f3', 3): 'the wide dark Negro river at night with a few boats and dark wrecks, open water up to the horizon, no buildings, one full moon and its reflection on the water', ('f3', 4): 'the wide dark Negro river at night with a white boat and burning dark wrecks, open water up to the horizon, no buildings, no beach' + SEMLUA}
MATA = 'dense dark flooded Amazon rainforest igapo, giant trees with buttress roots, hanging vines, green mist, black water, dark wrecked spider robots covered with plants. Closed green canopy everywhere, dim green light: no sky, no sun, no light spots'
PORTO = 'floating harbor of Manaus at the Meeting of the Waters, stormy purple sky with clouds and lightning, river, ships, smoke columns. No portal, no circle, no moon in the sky'
PEDACO.update({('f4', i): MATA for i in (0, 1, 3, 4)}); PEDACO.update({('f5', i): PORTO for i in (0, 1, 3, 4)}); PEDACO['f5', 2] = 'the Meeting of the Waters river in Manaus, dark river and brown river side by side, passenger boats, stormy purple sky, one small glowing violet oval portal in the clouds at the top'
NEON = ('blocos', 'cristal', 'escada', 'fw1', 'fw2', 'servidor', 'servidor2')
for i in (0, 1, 2): PEDACO['f3', i] = PEDACO['f3', i].replace(SEMLUA, '').replace('deep blue sky', 'clear dark indigo and purple night sky with tiny stars, empty sky: no moon, no clouds, no smoke')
def amplia(im, k): return im.convert('RGBA').resize((im.width * k, im.height * k), 0)
def fundo(f, paineis, s):
    a = Image.open(ANT / f'{f}_fundo.png'); L = 384; n = 5; passo = (a.width - L) / (n - 1)
    for i in paineis or range(n):
        x = round(i * passo); r = amplia(a.crop((x, 0, x + L, 146)), 4); r = r.resize((1536, 576), 0)
        gera(f'c_{f}_fundo{i}', f'Repaint image 1 as {EST}. Keep exactly the same composition: every building, tree and object stays in the same place with the same size, same silhouette, same colors and same time of day, but much more detailed and beautiful. The place is {PEDACO.get((f, i), LUGAR[f])}. Seen straight from the side, wide panorama that continues to the left and to the right. No people, no robots, no text, no letters, no frame.', [r], seeds=[s], tam=(1536, 576)); print(f, i, flush=True)
def piso(f, s):
    a = Image.open(ANT / f'{f}_piso.png'); 
    for i in range(2):
        r = Image.new('RGB', (384, 80)); q = a.convert('RGB').crop((0, 0, 300, 80)) if not i else a.convert('RGB').crop((300, 0, 600, 80)); o = a.convert('RGB'); x0 = i * 300 - 42
        for x in range(-600, 1200, 600): r.paste(o, (x - x0, 0))
        r = r.resize((1536, 320), 0); gera(f'c_{f}_piso{i}', f'Repaint image 1 as {EST}. It is the street floor of a side view fighting game, seen from the side and slightly from above. Keep exactly the same composition: same sidewalk line at the top, same paving pattern, same holes and cracks in the same places, same colors, but much more detailed, {'with glowing cyan neon lines, dark blue glass blocks, tiny circuits and glowing green code. Everything is digital and clean: no stone, no dirt, no cracks' if f == 'f6' else 'with real stone texture, dirt, small debris and soft light'}. No people, no objects standing, no text.', [r], seeds=[s], tam=(1536, 320)); print(f, 'piso', i, flush=True)
OBJ = json.loads((AQUI / 'cidade_obj.json').read_text(encoding='utf8')) if (AQUI / 'cidade_obj.json').exists() else {}
def recorte(nome):
    if nome in OBJ and 'sx' in OBJ[nome]: o = OBJ[nome]; return Image.open(ANT / 'predios.png').convert('RGBA').crop((o['sx'], 0, o['sx'] + o['w'], 140))
    return Image.open(ANT / (nome + '.png' if nome.startswith('carro') else f'o_{nome}.png')).convert('RGBA')
def medida(im):      # tela do gerador: multiplo de 16, com margem, perto de 1 megaponto
    m = 14; w, h = im.width + 2 * m, im.height + 2 * m; k = max(3, min(8, int((1.05e6 / (w * h)) ** .5))); return m, k, -(-w * k // 16) * 16, -(-h * k // 16) * 16
def obj(nome, s):
    im = recorte(nome); m, k, W, H = medida(im); cor = (255, 0, 255) if OBJ.get(nome, {}).get('verde') else (0, 190, 40); r = Image.new('RGB', (W, H), cor); q = amplia(im, k); r.paste(q, ((W - q.width) // 2, H - m * k - q.height), q)
    gera('c_o_' + nome, f"Repaint the object of image 1 as {EST}. It is {OBJ.get(nome, {}).get('d', nome)}. Keep exactly the same silhouette, same position, same size, same parts and same colors, but much more detailed and beautiful, with {'clean glowing neon edges, dark blue glass faces, tiny circuits and light, brand new and digital, no rust, no dirt, no plants' if nome in NEON else 'volume, light, dirt and damage'}. Only this object, plain solid {'magenta' if cor[0] else 'green'} background, no floor, no shadow, no people.", [r], seeds=[s], tam=(W, H)); print(nome, flush=True)
if __name__ == '__main__':
    a = sys.argv[1:]; s = 1
    if a[-1].startswith('-s'): s = int(a.pop()[2:])
    if a[0] == 'fundo': fundo(a[1], [int(x) for x in a[2:]], s)
    if a[0] == 'piso': [piso(f, s) for f in a[1:]]
    if a[0] == 'obj': [obj(n, s) for n in a[1:] or OBJ]
