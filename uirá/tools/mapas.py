"""Mapas das fases 2 a 5. python tools/mapas.py [ducke distrito porto ponta]  -> resources/mapas/*.json, e confere se da para chegar em tudo e sair de tudo.
Unidade: bloco de 32 px. y e a linha do piso onde se pisa."""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
class Mapa:
    def __init__(s, id, nome, larg, **k): s.id = id; s.m = dict(nome=nome, largura=larg, altura=46, bloco=32, ar=[], solido=[], plataformas=[], inicio=[6, 26], caverna_y=26.5, arena=[], santuarios=[], inimigos=[], objetos=[], decor=[], luzes=[], **k); s.depois = set(); s.ops = []
    def ar(s, *r): s.ops.append((0, r))
    def sol(s, *r): s.ops.append((1, r))
    def sala(s, *rs): s.m.setdefault('salas', []); s.m['salas'] += [list(r) for r in rs]
    def pl(s, *ps): s.m['plataformas'] += [list(p) for p in ps]
    def ini(s, n, *ps): s.m['inimigos'] += [[n, x, y] for x, y in ps]
    def ob(s, t, x, y, **k): s.m['objetos'].append(dict(t=t, x=x, y=y, **k))
    def dep(s, t, x, y, **k): s.ob(t, x, y, **k); s.depois.add((x, y))      # so se alcanca com o poder do chefe
    def bau(s, id, x, y, **da): s.ob('bau', x, y, id=f'bau_{s.id}_{id}', da=da)
    def dica(s, x, y, w, t): s.ob('dica', x, y, w=w, txt=t)
    def san(s, id, x, y, n): s.m['santuarios'].append([id, x, y, n])
    def de(s, n, *ps, z=-1): s.m['decor'] += [[n, x, y, 1.0, z] for x, y in ps]
    def luz(s, *ps): s.m['luzes'] += [list(p) for p in ps]
    def fecha(s):
        """Aplica escavacoes e blocos na ordem em que foram pedidos e grava so os vazios, em retangulos."""
        w, h = s.m['largura'], s.m['altura']; g = [[1] * w for _ in range(h)]
        for v, (x, y, a, b) in s.ops:
            for j in range(y, min(y + b, h)):
                for i in range(x, min(x + a, w)): g[j][i] = v
        for y in range(h):
            for x in range(w):
                if g[y][x]: continue
                a = x
                while a < w and not g[y][a]: a += 1
                b = y
                while b < h and not any(g[b][x:a]): g[b][x:a] = [1] * (a - x); b += 1
                s.m['ar'].append([x, y, a - x, b - y])
        return s
    def poco(s, x, y0, y1, w=4):
        """Descida com volta: tabua na boca e degraus alternados de 3 em 3."""
        s.ar(x, y0, w, y1 - y0); s.pl([x, y0, w]); k = 0; y = y1 - 3
        while y > y0 + 1: s.pl([x + (0 if k % 2 == 0 else w - 2), y, 2]); y -= 3; k += 1
def ducke():
    m = Mapa('ducke', 'Reserva Adolpho Ducke', 306, tons=dict(nevoa=[.55, .85, .6, .5], fora=[.76, .86, .80], fundo=[.60, .60, .58], chefe=[.80, .76, .70], chefe2=[.86, .62, .56], luz=[1, .75, .35]), chefe_x=10)
    m.ar(2, 0, 298, 26)
    # 1. a mata fechada: tronco caido, jaguar na sombra e o primeiro caminho pelas copas
    m.sol(20, 24, 9, 2); m.pl([31, 23, 4], [36, 20, 4], [41, 17, 9], [34, 14, 5], [52, 20, 4]); m.ini('jaguar', (33, 26), (47, 26)); m.ini('macaco', (45, 17)); m.ini('besouro', (24, 24)); m.dica(26, 26, 4, 'camuflado'); m.ob('memoria', 36, 14, id='mem_floresta')
    m.san('ducke_trilha', 60, 26, 'Trilha dos Troncos'); m.ob('npc', 66, 26, id='yarai')
    # 2. o paredao: por dentro (muralha rachada) ou por cima (escalada)
    m.sol(78, 11, 24, 15); m.ar(78, 22, 24, 4); m.ob('quebra', 82, 26, w=2, h=4, id='ducke_racha', forca='pesado'); m.dica(77, 26, 4, 'rachada'); m.ini('aranha', (91, 26)); m.ini('besouro', (97, 26))
    m.pl([73, 23, 3], [69, 20, 3], [73, 17, 3], [69, 14, 3], [73, 11, 5]); m.ini('macaco', (88, 11)); m.ini('jaguar', (94, 11)); m.bau('paredao', 99, 11, essencia=160); m.pl([102, 14, 3], [105, 17, 3], [102, 20, 3], [105, 23, 3])
    # 3. a gruta (embaixo) e a clareira do gigante (em cima)
    m.poco(110, 26, 39); m.ar(110, 33, 50, 6); m.ar(118, 31, 14, 3); m.sol(122, 37, 4, 2); m.ar(130, 39, 5, 2); m.ob('espinhos', 130, 41, w=5); m.sol(140, 36, 5, 3); m.ini('aranha', (119, 39), (138, 39)); m.ini('besouro', (127, 39), (152, 39)); m.ini('jaguar', (143, 36)); m.ob('memoria', 142, 36, id='mem_pegada'); m.bau('gruta', 124, 37, essencia=170)
    m.ob('alavanca', 150, 39, id='ducke_porta'); m.ob('porta', 155, 39, id='ducke_porta', h=6); m.poco(156, 26, 39)
    m.ini('macaco', (120, 26)); m.ini('jaguar', (127, 26)); m.sol(131, 24, 6, 2); m.ini('gigante', (146, 26)); m.pl([118, 23, 4], [123, 20, 5], [130, 17, 5], [137, 14, 6]); m.ini('macaco', (133, 17)); m.bau('copa', 141, 14, essencia=120); m.pl([146, 17, 3], [150, 20, 3])
    m.san('ducke_gruta', 168, 26, 'Boca da Gruta')
    # 4. a grande arvore: so por cima; no alto, a copa; embaixo, a sala selada
    m.sol(188, 8, 9, 18); m.pl([183, 23, 5], [178, 20, 4], [183, 17, 5], [178, 14, 4], [183, 11, 5]); m.ini('macaco', (180, 14), (192, 8)); m.ini('jaguar', (179, 26)); m.pl([190, 5, 4]); m.bau('topo', 192, 5, frasco=1)
    m.pl([198, 11, 5], [204, 14, 5], [210, 17, 4], [205, 20, 4], [211, 23, 4]); m.ini('aranha', (207, 14)); m.ini('jaguar', (206, 26), (218, 26)); m.ini('besouro', (213, 26))
    m.poco(200, 26, 39); m.ar(184, 35, 20, 4); m.sala((78, 22, 24, 4), (290, 22, 12, 4)); m.ob('barreira', 197, 39, h=4); m.ob('memoria', 187, 39, id='mem_fome'); m.bau('selada', 190, 39, essencia=240); m.ini('aranha', (193, 39))
    # 5. a trilha da fera
    m.sol(222, 24, 8, 2); m.sol(224, 22, 4, 2); m.ini('gigante', (234, 26)); m.pl([230, 21, 4], [235, 18, 5]); m.ini('macaco', (237, 18)); m.bau('trilha', 238, 18, essencia=150)
    m.san('ducke_fera', 243, 26, 'Rastro da Fera')
    m.m['arena'] = [252, 288, 26]
    m.sol(290, 0, 12, 22); m.ar(290, 22, 12, 4); m.m['largura'] = 326; m.ar(302, 0, 18, 26); m.ob('quebra', 292, 26, w=2, h=4, id='ducke_muralha', forca='furia'); m.dica(289, 26, 3, 'furia'); m.depois |= {(299, 26), (314, 26)}
    m.bau('ombreiras', 299, 26, peca='ombreiras'); m.ob('portal', 314, 26); m.ob('volta', 3.4, 26, para='mindu')
    m.de('arvore', (14, 26), (40, 26), (58, 26), (121, 26), (149.5, 26), (176, 26), (246, 26), (308, 26), z=-2); m.de('arvore2', (30, 26), (72, 26), (128, 26), (208, 26), (232, 26), z=-2); m.de('torre', (64, 26), z=-2); m.de('tronco', (12, 26), (105.3, 26), (215, 26)); m.de('toca', (76, 26), (170.5, 26), z=-2)
    m.de('samambaia', (9, 26), (37, 26), (54, 26), (74, 26), (124, 26), (140, 26), (174, 26), (220, 26), (240, 26), (247, 26), z=1); m.de('pedras', (50, 26), (104, 26), (148, 39), (163, 26), (190, 39)); m.de('ossos', (236, 26), (248.5, 26), (117, 39), (144, 26))
    m.luz((114, 39), (121, 39), (128, 39), (137, 39), (147, 39), (158, 39), (188, 39), (195, 39), (202, 39), (87, 26), (94, 26), (294.5, 26), (300.5, 26)); return m
def distrito():
    m = Mapa('distrito', 'Distrito Industrial', 330, ambiente='fabrica', tons=dict(nevoa=[.9, .62, .4, .42], fora=[.88, .80, .74], fundo=[.64, .56, .52], chefe=[.84, .72, .64], chefe2=[.62, .70, .90], livre=[.98, .98, .95], luz=[1, .6, .25], folhas=[1, .5, .2]))
    m.ar(2, 0, 324, 26)
    m.ini('operario', (24, 26), (44, 26)); m.ini('salamandra', (37, 26)); m.dica(28, 26, 4, 'jato'); m.ob('jato', 31, 26, h=3, per=3.2, on=1.1); m.ob('jato', 34, 26, h=3, per=3.2, on=1.1, fase=1.6); m.sol(48, 24, 7, 2); m.pl([39, 22, 4], [44, 19, 6], [52, 17, 5]); m.ini('drone', (46, 14)); m.bau('passarela', 54, 17, essencia=150); m.ini('operario', (51, 24))
    m.san('distrito_portao', 62, 26, 'Portão das Fábricas'); m.ob('npc', 68, 26, id='maira', da=dict(lanca=1))
    # poco dos elevadores
    m.ar(78, 26, 20, 3); m.ob('espinhos', 78, 29, w=20); m.ob('movel', 79, 25, w=3, dx=5, per=5.0); m.ob('movel', 94, 25, w=3, dx=-5, per=5.0); m.ini('drone', (140, 17)); m.dica(74, 26, 3, 'movel'); m.ob('memoria', 88.5, 17, id='mem_turno'); m.pl([84, 20, 3], [87, 17, 4], [87, 25, 2]); m.ob('movel', 92, 24, w=2, dy=-4, per=4.4)
    # galpao: prensas embaixo, telhado em cima
    m.sol(102, 10, 32, 16); m.ar(102, 22, 32, 4); m.ar(106, 14, 25, 5); m.ar(131, 14, 3, 5); m.ob('prensa', 108, 26, w=3, h=4, per=3.6); m.ob('prensa', 114, 26, w=3, h=4, per=3.6, fase=1.8); m.ob('prensa', 120, 26, w=3, h=4, per=3.6, fase=.9); m.dica(103, 26, 3, 'prensa'); m.ini('automato', (128, 26)); m.ini('operario', (118, 19), (126, 19)); m.ini('salamandra', (111, 19)); m.ob('memoria', 122, 19, id='mem_ferro'); m.bau('galpao', 107, 19, essencia=190); m.pl([134, 19, 4], [138, 22, 3])
    m.pl([98, 23, 3], [101, 20, 1]); m.sala((102, 22, 32, 4), (106, 14, 28, 5), (246, 22, 10, 4), (317, 22, 12, 4))
    # subsolo das caldeiras
    m.poco(144, 26, 39); m.ar(144, 33, 54, 6); m.ob('jato', 153, 39, h=4, per=2.8, on=1.0); m.ob('jato', 157, 39, h=4, per=2.8, on=1.0, fase=1.4); m.sol(161, 37, 5, 2); m.ini('salamandra', (163, 37), (178, 39)); m.ini('operario', (168, 39)); m.ob('jato', 172, 39, h=4, per=2.8, on=1.0); m.ob('alavanca', 184, 39, id='distrito_porta'); m.ob('porta', 188, 39, id='distrito_porta', h=6); m.poco(192, 26, 39); m.ini('automato', (181, 39)); m.ob('memoria', 164, 37, id='mem_chama'); m.ob('quebra', 196, 39, w=2, h=6, id='distrito_racha', forca='pesado'); m.ar(196, 35, 8, 4); m.bau('caldeira', 201, 39, essencia=240)
    m.ini('operario', (152, 26), (180, 26)); m.ini('colosso', (168, 26)); m.pl([156, 23, 3], [160, 20, 6]); m.ini('drone', (164, 14), (186, 19)); m.ob('movel', 167, 19, w=3, dy=-6, per=6.0); m.pl([171, 13, 7]); m.bau('ponte', 175, 13, essencia=170); m.ini('salamandra', (173, 13))
    m.san('distrito_caldeira', 206, 26, 'Pátio das Caldeiras')
    # esteiras sobre o fogo
    m.ar(218, 26, 24, 3); m.ob('espinhos', 218, 29, w=24); m.ob('movel', 219, 25, w=3, dx=5, per=4.6); m.pl([229, 25, 3]); m.ob('movel', 238, 25, w=3, dx=-5, per=4.6, fase=1.2); m.ini('drone', (213, 20)); m.ob('jato', 230, 25, h=3, per=3.4, on=.9)
    m.sol(246, 20, 10, 6); m.ar(246, 22, 10, 4); m.ob('quebra', 249, 26, w=2, h=4, id='distrito_furia', forca='furia'); m.pl([243, 23, 3], [241, 20, 2]); m.ini('automato', (251, 20)); m.bau('cofre', 254, 26, frasco=1); m.ini('operario', (261, 26)); m.ini('salamandra', (258, 26)); m.pl([256, 23, 3])
    m.san('distrito_forja', 270, 26, 'Boca da Forja')
    m.m['arena'] = [279, 315, 26]; m.m['largura'] = 352
    m.sol(317, 0, 12, 22); m.ar(317, 22, 12, 4); m.ob('braseiro', 319.5, 26, id='distrito_fogo'); m.ob('porta', 323, 26, id='distrito_fogo', h=4); m.dica(317, 26, 3, 'braseiro'); m.ar(329, 0, 18, 26); m.depois |= {(326, 26), (341, 26)}; m.bau('bracadeiras', 326, 26, peca='bracadeiras'); m.ob('portal', 341, 26); m.ob('volta', 3.4, 26, para='ducke')
    m.de('tanque', (16, 26), (74, 26), (162, 26), (212, 26), (334, 26), z=-2); m.de('chamine', (28, 26), (66, 26), (150.7, 26), (184, 26), (267, 26), z=-2); m.de('caldeira', (42, 26), (176, 26), (261, 26), (170, 39), (149, 39), z=-2); m.de('maquina', (57.6, 26), (157, 26), (186, 39), (210, 26), z=-2); m.de('tubos', (12, 26), (100, 26), (142, 26), (244, 26), z=-2); m.de('sucata', (21, 26), (72, 26), (182, 26), (214, 26), (274, 26), (175, 39)); m.de('barris', (40, 26), (129, 26), (190, 26), (258, 26), (131, 19)); m.de('poste', (10, 26), (70, 26), (203, 26), (272, 26))
    m.luz((148, 39), (160, 39), (170, 39), (183, 39), (194, 39), (112, 19.5), (124, 19.5), (320, 26), (327, 26)); return m
def porto():
    m = Mapa('porto', 'Porto dos Afogados', 332, ambiente='porto', tons=dict(nevoa=[.6, .8, .85, .5], fora=[.74, .84, .90], fundo=[.50, .62, .68], chefe=[.70, .80, .90], chefe2=[.62, .70, .92], livre=[.95, 1, 1], luz=[.4, .9, 1], folhas=[.6, .85, .95]), chefe_x=10)
    m.ar(2, 0, 326, 26)
    def bacia(x, w, f=7, h=6.4, **k): m.ar(x, 26, w, f); m.ob('agua', x, 26 + f, w=w, h=h, **k)
    m.ini('afogado', (22, 26), (44, 26)); m.ini('caranguejo', (36, 26)); m.sol(27, 24, 5, 2)
    bacia(50, 13); m.ob('boia', 52, 26, w=3); m.ob('boia', 58, 26, w=3); m.ini('piranha', (56, 30)); m.dica(46, 26, 4, 'agua'); m.pl([46, 22, 3], [51, 19, 9]); m.pl([42, 24, 3]); m.bau('mastro', 56, 19, essencia=170)
    m.san('porto_cais', 70, 26, 'Cais das Correntes'); m.ob('npc', 76, 26, id='bento', vende=350)
    # correnteza sobre o cais
    m.ob('agua', 84, 26, w=18, h=.5); m.ob('corrente', 84, 26, w=18, h=2.2, forca=-85); m.dica(81, 26, 3, 'corrente'); m.ini('caranguejo', (94, 26)); m.ini('sereia', (99, 22)); m.pl([86, 22, 4], [92, 19, 5]); m.ob('memoria', 94, 19, id='mem_partida')
    # grande bacia com boias e enguia
    bacia(106, 30); m.ob('boia', 108, 26, w=3); m.ob('boia', 114, 26, w=3); m.pl([120, 25, 3]); m.ob('boia', 126, 26, w=3); m.ob('boia', 131, 26, w=3); m.ini('enguia', (117, 30)); m.ini('sereia', (121, 20))
    # tunel submerso (volta com a Bencao): parede da bacia abre para a camara
    m.ar(136, 30, 14, 3); m.ob('agua', 136, 33, w=8, h=6.4); m.ar(144, 27, 8, 6); m.ob('agua', 144, 33, w=4, h=3.0); m.sol(148, 30, 4, 3); m.dep('bau', 150, 30, id='bau_porto_submerso', da=dict(essencia=420))
    # armazem alagado: a mare sobe e desce
    m.sol(142, 12, 44, 14); m.ar(142, 22, 44, 4); m.ar(154, 26, 24, 5); m.ob('agua', 154, 31, w=24, h=.2, sobe=4.2, per=13.0); m.pl([157, 28, 3], [163, 27, 3], [169, 28, 3], [175, 28, 3]); m.dica(150, 26, 3, 'mare'); m.ini('afogado', (148.5, 26), (183, 26)); m.ini('sereia', (166, 24)); m.pl([138, 23, 3], [135, 20, 3], [138, 17, 3], [135, 14, 3], [138, 12, 4]); m.ini('caranguejo', (155, 12), (172, 12)); m.bau('telhado', 180, 12, essencia=220); m.ob('memoria', 164, 12, id='mem_canto'); m.ini('sereia', (164, 8)); m.pl([186, 15, 3], [189, 18, 3], [186, 21, 3])
    m.sala((142, 22, 44, 9), (319, 22, 24, 11)); m.san('porto_boca', 140, 26, 'Boca do Armazém'); m.san('porto_armazem', 194, 26, 'Armazém Alagado')
    # porao
    m.poco(204, 26, 39); m.ar(204, 33, 44, 6); m.ini('afogado', (212, 39), (226, 39)); m.ob('raio', 216, 39, w=5, h=1.0, per=3.0, on=1.0); m.ini('caranguejo', (222, 39)); m.sol(230, 37, 4, 2); m.ob('memoria', 232, 37, id='mem_nome'); m.ob('barreira', 238, 39, h=6); m.bau('porao', 243, 39, essencia=260); m.poco(244, 26, 39)
    m.ini('caranguejo', (212, 26)); m.sol(216, 24, 8, 2); m.sol(218, 22, 4, 2); m.ini('afogado', (229, 26)); m.ini('sereia', (224, 19)); m.pl([222, 19, 4], [227, 16, 5]); m.bau('guindaste', 230, 16, essencia=180)
    bacia(250, 16); m.ob('boia', 252, 26, w=3, afunda=1.4); m.ob('boia', 257, 26, w=3, afunda=1.4); m.ob('boia', 262, 26, w=3, afunda=1.4); m.ini('piranha', (256, 30), (261, 30))
    m.san('porto_abismo', 272, 26, 'Beira do Abismo')
    m.m['arena'] = [281, 317, 26]; m.m['largura'] = 366; m.ar(289, 26, 23, 6); m.ob('agua', 289, 32, w=23, h=5.4, id='arena'); m.ob('regia', 291, 26, w=3); m.ob('casco', 296, 25, w=4); m.ob('regia', 302, 26, w=3); m.ob('boia', 307, 26, w=3, afunda=1.1); m.ob('sino', 292.5, 26, h=4.6); m.ob('sino', 308.5, 26, h=4.6)
    m.sol(319, 0, 10, 22); m.ar(319, 22, 4, 4); m.ar(323, 26, 16, 7); m.ob('agua', 323, 33, w=16, h=6.4); m.sol(328, 0, 6, 29); m.ar(334, 22, 5, 4); m.ar(323, 22, 5, 4); m.sol(334, 0, 9, 22); m.ar(339, 22, 4, 4); m.ar(343, 0, 17, 26); m.dica(319, 26, 3, 'aguas'); m.depois |= {(341, 26), (355, 26)}; m.bau('mascara', 341, 26, peca='mascara'); m.ob('portal', 355, 26); m.ob('volta', 3.4, 26, para='distrito')
    m.de('armazem', (16, 26), (196.5, 26), (276, 26), z=-2); m.de('guindaste', (32, 26), (100.8, 26), (199, 26), (238, 26), (349, 26), z=-2); m.de('barco', (79, 26), (233, 26), z=-2); m.de('barco2', (24, 26), (212, 39)); m.de('estacas', (48.4, 26), (65, 26), (268, 26), (236, 39)); m.de('conteiner', (40, 26), (188.5, 26), (212, 26), z=-2); m.de('caixas', (12, 26), (67, 26), (74, 26), (144.4, 26), (180.5, 26), (227, 39), (270, 26), (162, 12)); m.de('poste', (9, 26), (72, 26), (103.6, 26), (192, 26), (274, 26))
    m.luz((208, 39), (221, 39), (234, 39), (247, 39), (146, 26), (182, 26), (320.5, 26), (337, 26)); return m
def ponta():
    m = Mapa('ponta', 'Ponta Negra', 340, ambiente='praia', tons=dict(nevoa=[.82, .72, .95, .6], fora=[.86, .82, .92], fundo=[.62, .56, .72], chefe=[.82, .72, .88], chefe2=[.84, .62, .84], livre=[1, .99, .95], luz=[.85, .6, 1], folhas=[.85, .75, .95]), chefe_x=9)
    m.ar(2, 0, 334, 26)
    m.ini('reflexo', (28, 26)); m.sol(20, 24, 6, 2); m.ini('mascara', (38, 21)); m.dica(33, 26, 4, 'falso'); m.ar(40, 26, 4, 3); m.ob('espinhos', 40, 29, w=4); m.ob('falso', 40, 29, w=4, h=3); m.ini('metamorfo', (50, 26)); m.pl([44, 22, 3], [48, 19, 4]); m.ob('oculta', 54, 17, w=3); m.ob('oculta', 59, 15, w=3); m.pl([63, 13, 4]); m.bau('mirante', 65, 13, essencia=200); m.dica(52, 26, 4, 'oculta')
    m.san('ponta_orla', 72, 26, 'Orla da Névoa'); m.ob('npc', 78, 26, id='raul')
    # hotel de duas alas ligadas por espelhos
    m.sol(90, 8, 40, 18); m.ar(90, 22, 40, 4); m.ob('ilusao', 108, 26, w=2, h=4); m.ini('espectro', (100, 26)); m.ini('mascara', (118, 24)); m.ar(94, 15, 32, 4); m.ob('espelho', 105, 26, par=[96.5, 19]); m.ob('espelho', 95, 19, par=[103.5, 26]); m.ini('reflexo', (110, 19)); m.ini('espectro', (118, 19)); m.ob('memoria', 121, 19, id='mem_danca'); m.ob('espelho', 124, 19, par=[127, 26]); m.ob('espelho', 128.4, 26, par=[122.6, 19]); m.dica(102, 26, 2, 'espelho'); m.bau('suite', 113, 19, essencia=230)
    m.pl([85, 23, 3], [81, 20, 3], [85, 17, 3], [81, 14, 3], [85, 11, 3], [87, 8, 3]); m.ini('guardiao', (104, 8)); m.ini('mascara', (118, 3)); m.bau('cobertura', 126, 8, frasco=1); m.pl([130, 11, 3], [134, 14, 3], [130, 17, 3], [134, 20, 3], [130, 23, 3])
    # calcada partida: chao de mentira e pontes escondidas
    m.ar(140, 26, 4, 3); m.ob('espinhos', 140, 29, w=4); m.ob('falso', 140, 29, w=4, h=3); m.ini('metamorfo', (148, 26)); m.ar(154, 26, 18, 3); m.ob('espinhos', 154, 29, w=18); m.ob('oculta', 156, 25, w=3); m.ob('oculta', 161, 24, w=3); m.ob('oculta', 167, 25, w=3); m.ini('espectro', (176, 26)); m.ini('guardiao', (184, 26)); m.pl([176, 22, 4], [181, 19, 5]); m.ob('memoria', 183, 19, id='mem_mascara'); m.ini('mascara', (170, 19))
    m.sala((90, 22, 40, 4), (94, 15, 32, 4), (261, 22, 8, 4), (325, 22, 14, 4)); m.san('ponta_hotel', 194, 26, 'Salão dos Hóspedes')
    # adegas
    m.poco(204, 26, 39); m.ar(204, 33, 46, 6); m.ini('espectro', (214, 39), (236, 39)); m.ini('reflexo', (222, 39)); m.sol(216, 37, 4, 2); m.ob('ilusao', 226, 39, w=2, h=6); m.ar(231, 39, 5, 2); m.ob('espinhos', 231, 41, w=5); m.ob('memoria', 239, 39, id='mem_eco'); m.ob('barreira', 242, 39, h=6); m.bau('adega', 244, 39, essencia=300); m.poco(246, 26, 39)
    m.ini('metamorfo', (214, 26), (232, 26)); m.ini('reflexo', (224, 26)); m.sol(218, 24, 5, 2); m.pl([226, 22, 4], [231, 19, 4]); m.ob('oculta', 237, 17, w=3); m.ob('oculta', 242, 14, w=3); m.pl([246, 12, 5]); m.bau('varanda', 249, 12, essencia=240); m.ini('mascara', (238, 11)); m.ini('guardiao', (258, 26))
    m.ob('quebra', 262, 26, w=2, h=4, id='ponta_racha', forca='pesado'); m.sol(261, 16, 8, 6); m.pl([257, 23, 3], [254, 20, 3], [257, 17, 3]); m.pl([270, 19, 3], [270, 22, 3])
    m.san('ponta_baile', 278, 26, 'Porta do Baile')
    m.m['arena'] = [287, 323, 26]; m.m['largura'] = 366; m.ob('agua', 287, 26, w=36, h=.5, id='arena'); m.ar(297, 26, 6, 5); m.ar(308, 26, 6, 5); m.ob('agua', 297, 31, w=6, h=4.8, id='fosso', cor=[.22, .12, .33]); m.ob('agua', 308, 31, w=6, h=4.8, id='fosso', cor=[.22, .12, .33]); m.ob('regia', 299, 26, w=2); m.ob('regia', 310, 26, w=2); m.ob('lustre', 293.5, 26, h=8.6); m.ob('lustre', 305.5, 26, h=8.6); m.ob('lustre', 317.5, 26, h=8.6)
    m.sol(325, 0, 14, 22); m.ar(325, 22, 14, 4); m.ob('placa_eco', 328, 26, id='ponta_eco'); m.ob('porta', 333, 26, id='ponta_eco', h=4); m.dica(325, 26, 3, 'eco'); m.ar(339, 0, 21, 26); m.depois |= {(336, 26), (354, 26)}; m.bau('luvas', 336, 26, peca='luvas'); m.ob('portal', 354, 26); m.ob('volta', 3.4, 26, para='porto')
    m.de('hotel', (14, 26), (197, 26), (346, 26), z=-2); m.de('hotel2', (56, 26), (188, 26), (228, 26), (272, 26), z=-2); m.de('palmeira', (30, 26), (68, 26), (138, 26), (180, 26), (212, 26), (252, 26), (283, 26), z=-2); m.de('balaustrada', (10, 26), (62, 26), (175.4, 26), (240, 26)); m.de('quiosque', (47.6, 26), (227, 26), z=-2); m.de('destrocos', (36, 26), (83, 26), (146, 26), (207, 39), (254, 26), (229, 39)); m.de('estatua', (75, 26), (197.4, 26), (275, 26)); m.de('poste', (24, 24), (70, 26), (136, 26), (192, 26), (281, 26))
    m.luz((98, 26), (114, 26), (125, 26), (100, 19.5), (116, 19.5), (210, 39), (221, 39), (238, 39), (249, 39), (330, 26), (337, 26)); return m
# ---------------------------------------------------------------- conferencia: simula pulos de verdade sobre a grade
B, G, VP = 32, 1500., 640.
def confere(m, poder):
    d = m.m; w, h = d['largura'], d['altura']; S = [[True] * w for _ in range(h)]
    for k, v in (('ar', False), ('solido', True)):
        for x, y, a, b in d[k]:
            for j in range(y, min(y + b, h)):
                for i in range(x, min(x + a, w)): S[j][i] = v
    P = set(); O = d['objetos']
    for x, y, n in d['plataformas']: P |= {(i, y) for i in range(x, x + n)}
    for o in O:
        if o['t'] in ('boia', 'oculta', 'regia', 'casco'): P |= {(i, o['y']) for i in range(o['x'], o['x'] + o['w'])}
        if o['t'] == 'movel':
            for k in range(9): X, Y = o['x'] + o.get('dx', 0) * k / 8, o['y'] + o.get('dy', 0) * k / 8; P |= {(int(X) + i, round(Y)) for i in range(o['w'])}
    agua = [(o['x'], o['x'] + o['w'], o['y'] - o['h'], o['y']) for o in O if o['t'] == 'agua' and o['h'] > 1.2]
    mol = lambda x, y: any(a <= x < b and t + .9 < y <= f + .1 for a, b, t, f in agua)
    sol = lambda x, y: x < 0 or y < 0 or x >= w or y >= h or S[y][x]
    def cabe(X, Y): return not any(sol(int(i // B), int(j // B)) for i in (X - 11, X + 11) for j in (Y - 1, Y - 30, Y - 58, Y - 82))
    chao = lambda x, y: (sol(x, y) and not sol(x, y - 1)) or ((x, y) in P and not sol(x, y - 1))
    def voo(x, y, vx, vy, vira=None, v2=0, fura=False):
        X, Y, t = x * B + 16., y * B - 1., 0.; dt = 1 / 40
        while t < 3:
            t += dt; vx_ = v2 if vira is not None and t > vira else vx; vy = min(vy + G * dt, 760)
            if cabe(X + vx_ * dt, Y): X += vx_ * dt
            Y2 = Y + vy * dt
            if vy < 0:
                if cabe(X, Y2): Y = Y2
                else: vy = 0
            else:
                l0, l1 = int(Y // B), int(Y2 // B)
                if l1 > l0:
                    for i in (X, X - 11, X + 11):
                        c = int(i // B)
                        if sol(c, l1) and not sol(c, l0) or (c, l1) in P and not (fura and l1 <= y): return c, l1
                Y = Y2
                if Y > h * B: return None
            if mol(X / B, Y / B): return ('agua', int(X // B), int(Y // B)) if poder else None
        return None
    from collections import deque
    ini = (d['inicio'][0], d['inicio'][1]); viz = {}
    def saidas(n):
        if n[0] == 'agua':
            _, x, y = n; r = [('agua', x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if mol(x + a + .5, y + b + .95) and not sol(x + a, y + b)]
            if not mol(x + .5, y - .05): r += [q for vx in (-200, -100, 100, 200) for q in [voo(x, y, vx, -590)] if q and q[0] != 'agua']
            return r
        x, y = n; r = []
        for a in (-1, 1):
            if chao(x + a, y) and cabe((x + a) * B + 16, y * B - 1): r.append((x + a, y))
            elif not sol(x + a, y - 1): r += [voo(x, y, a * v, 0) for v in (150, 275)]
        for vp in (640, 470):
            r += [voo(x, y, v, -vp) for v in (0, -195, 195, -275, 275)]
            r += [voo(x, y, 0, -vp, .28, v) for v in (-195, 195)]
        if (x, y) in P and not sol(x, y): r.append(voo(x, y, 0, 60, fura=True))
        for o in O:
            if o['t'] == 'espelho' and abs(o['x'] - x) < 1.6 and o['y'] == y: r.append((int(o['par'][0]), o['par'][1]))
        return [q for q in r if q]
    f = deque([ini]); vis = {ini}
    while f:
        n = f.popleft(); viz[n] = saidas(n)
        for q in viz[n]:
            if q not in vis: vis.add(q); f.append(q)
    rev = {}
    for a, l in viz.items():
        for b in l: rev.setdefault(b, []).append(a)
    volta = {ini}; f = deque([ini])
    while f:
        for a in rev.get(f.popleft(), []):
            if a not in volta: volta.add(a); f.append(a)
    ruim = 0; perto = lambda x, y: any((int(x) + i, y) in vis for i in (-1, 0, 1))
    alvos = [(o['t'] + ' ' + str(o.get('id', '')), o['x'], o['y']) for o in O if o['t'] in ('bau', 'memoria', 'alavanca', 'npc', 'portal', 'espelho', 'braseiro', 'placa_eco')] + [('santuario ' + s[0], s[1], s[2]) for s in d['santuarios']] + [('arena', d['arena'][0] + 6, d['arena'][2])]
    alvos += [('inimigo ' + e[0], e[1], e[2]) for e in d['inimigos'] if e[0] not in ('drone', 'sereia', 'mascara', 'piranha', 'enguia', 'espectro')]
    for n, x, y in alvos:
        dep = (x, y) in m.depois
        if not chao(int(x), int(y)): print(f'  RUIM {m.id}: {n} em {x},{y} sem chao'); ruim += 1
        elif not perto(x, y) and (poder or not dep): print(f'  RUIM {m.id}: {n} em {x},{y} nao se alcanca'); ruim += 1
    presos = [n for n in vis if n not in volta and n[0] != 'agua']
    if presos: print(f'  RUIM {m.id}: {len(presos)} lugares sem volta, ex.', sorted(presos)[:8]); ruim += 1
    for n, x, y, *_ in d['decor']:
        if not chao(int(x), int(y)): print(f'  RUIM {m.id}: decor {n} em {x},{y} sem chao'); ruim += 1
    for n, x, y, *_ in d['inimigos']:      # a area segura vai 230 px para cada lado do santuario
        if any(abs(x - s[1]) < 7.2 and abs(y - s[2]) < 4.5 for s in d['santuarios']): print(f'  RUIM {m.id}: {n} em {x},{y} nasce na area segura'); ruim += 1
    print(f"  {m.id} {'com' if poder else 'sem'} o poder do chefe: {len(vis)} lugares alcancados, {ruim} problemas"); return ruim
def faz(n):
    m = globals()[n]().fecha(); r = confere(m, False) + confere(m, True); (R / f'resources/mapas/{n}.json').write_text(json.dumps(m.m, ensure_ascii=False), 'utf8'); return r
if __name__ == '__main__':
    from multiprocessing import Pool
    ns = sys.argv[1:] or ['ducke', 'distrito', 'porto', 'ponta']
    with Pool(4) as p: r = p.map(faz, ns, 1)
    print('RESULTADO mapas:', 'OK' if not sum(r) else f'{sum(r)} PROBLEMAS'); sys.exit(bool(sum(r)))
