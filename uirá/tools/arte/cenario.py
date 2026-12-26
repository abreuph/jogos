"""Cenarios, objetos e quadros da abertura da fase 1. python cenario.py [filtro ...] [-sN]"""
import sys
from ia import *
m = Image.open(REFS / '6.webp').convert('RGB').crop((40, 127, 238, 430)); MINDU = quadra(m, 832, 1); MINDU = m.resize((608, 928), 3)
EST = 'Highly detailed dark fantasy 2D game pixel art, crisp square pixels, atmospheric light, palette of forest greens, dark browns and grey stone with small glowing emerald green accents'
O = 'Only this single object, side view, completely visible with margin, seen straight from the side at eye level. Plain solid magenta background, no floor, no shadow, no people, no text, no letters. '
G = {
 'fundo/longe': ((1536, 640), f'{EST}. Very far background layer of a side scrolling game: misty overgrown ruins of the city of Manaus at the edge of the Amazon rainforest, pale foggy green light, silhouettes of abandoned apartment buildings covered by vegetation between giant tropical trees, low contrast, hazy, soft. Wide panorama, no ground in front, no people, no text.', 1),
 'fundo/meio': ((1536, 640), f'{EST}. Middle background layer of a side scrolling game: a row of giant dark tropical tree trunks with hanging vines, ferns and big leaves, dense canopy at the top, bushes at the bottom. Between the trunks the background is plain solid magenta. No sky, no light, no people, no text.', 1),
 'fundo/caverna': ((1536, 640), f'{EST}. Background of an underground cave under the rainforest park: dark wet rock walls, giant roots coming down from the ceiling, old broken concrete drainage pipes, small glowing green mushrooms, dim light, low contrast, very dark. No people, no text.', 1),
 'fundo/arena': ((1536, 640), f'{EST}. Background of a boss arena: a wide clearing in the corrupted rainforest at dusk, one colossal ancient hollow tree in the center with glowing red and green corruption veins, twisted roots everywhere, mist, eclipse light through the canopy. No people, no text.', 1),
 'tile/chao': ((1536, 384), f'{EST}. Side view cross section of a ground platform for a platform game: the top edge is a perfectly straight horizontal line of old cracked grey stone paving slabs with short grass, moss and small ferns; below it dark brown earth with stones and hanging roots, with thin glowing green cracks. The platform goes from the left edge to the right edge of the image. Above the platform plain solid magenta. No people, no text.', 1),
 'tile/terra': ((768, 768), f'{EST}. Seamless texture seen straight from the side: dark brown compact earth and dark grey buried stones with thin roots, very dark, low contrast, uniform, no light source. No text.', 0),
 'tile/ponte': ((1024, 384), f'{EST}. {O}A long horizontal old wooden plank platform with thick ropes and wooden beams under it, moss, straight flat top, ', 1),
 'obj/arvore': ((832, 1024), f'{EST}. {O}A giant Amazon tree with wide buttress roots, hanging vines and a dense dark green canopy, ', 1),
 'obj/arvore2': ((832, 1024), f'{EST}. {O}A tall twisted dead corrupted tree with a few leaves, hanging vines and thin glowing red cracks in the bark, ', 0),
 'obj/coreto': ((1024, 832), f'{EST}. {O}An abandoned wooden park gazebo with a broken tiled roof overgrown with vines and moss, ', 1),
 'obj/predio': ((832, 1024), f'{EST}. {O}The ruined corner of an abandoned concrete apartment building, four floors, broken windows, trees and vines growing out of it, ', 1),
 'obj/onibus': ((1024, 640), f'{EST}. {O}A wrecked abandoned city bus covered with moss and vines, flat tires, broken windows, faded blue and white paint, ', 0),
 'obj/cerca': ((832, 448), f'{EST}. {O}A section of broken wooden park fence with vines, ', 1),
 'obj/poste': ((512, 832), f'{EST}. {O}An old rusty iron park lamp post, bent, with vines, lamp glowing weak warm light, ', 0),
 'obj/placa': ((640, 640), f'{EST}. {O}An old empty wooden park sign board on two posts, moss, blank, ', 0),
 'obj/santuario': ((832, 832), f'{EST}. {O}An ancient stone altar grown together with the trunk of a small sacred tree, simple geometric carved lines glowing emerald green, two stone bowls with green fire, small candles, ', 0),
 'obj/bau': ((640, 640), f'{EST}. {O}A closed wooden treasure chest wrapped by roots with a golden lock and green crystal, ', 0),
 'obj/bau2': ((640, 640), f'{EST}. {O}An open wooden treasure chest wrapped by roots, lid open, emerald green light coming from inside, ', 0),
 'obj/alavanca': ((640, 640), f'{EST}. {O}An old stone pedestal with a wooden lever and ropes, ', 0),
 'obj/espinhos': ((832, 448), f'{EST}. {O}A row of sharp twisted thorny black roots growing up from the ground like spikes, red glowing tips, ', 0),
 'obj/raizes': ((512, 832), f'{EST}. {O}A tall wall of thick twisted brown roots blocking a passage, vertical, dense, ', 0),
 'obj/samambaia': ((640, 512), f'{EST}. {O}A lush group of tropical ferns and big leaves plants, ', 0),
 'obj/pedras': ((640, 512), f'{EST}. {O}A pile of broken concrete and mossy stones, ', 0),
 'obj/portal': ((640, 832), f'{EST}. {O}An ancient tall stone arch gate covered with roots and moss, geometric carved lines glowing emerald green, dark passage inside, ', 0),
 'obj/estatua': ((640, 832), f'{EST}. {O}A broken mossy stone statue of a jaguar sitting on a pedestal, ', 0),
 'obj/lanca_raiz': ((512, 640), f'{EST}. {O}A bunch of sharp giant thorny roots bursting up from the ground, pointing up, red corruption glow, ', 0)}
CEN = f'{EST}, cinematic wide illustration, dramatic composition, no text, no letters, no frame'
C = {
 'cena/1': f'{CEN}. The city of Manaus in the Amazon at golden sunset before the disaster: the pink opera house with its green, yellow and blue dome, historic buildings, the wide dark river with boats, the green forest around, birds, peaceful.',
 'cena/2': f'{CEN}. Ten tall luminous guardian spirits standing in a circle as silhouettes of green and golden light in the night rainforest, around a round stone seal on the ground, stars above.',
 'cena/3': f'{CEN}. A black sun eclipse with a violet and red burning ring opens in the sky above the Amazon river, dark energy pours down like roots, birds fleeing.',
 'cena/4': f'{CEN}. The city of Manaus destroyed: the opera house dome broken, streets invaded by gigantic roots, buildings in ruins, red and violet eclipse light, smoke, rain, no people.',
 'cena/5': 'The man of image 1, seen from behind, small, standing on a rocky ledge with his spear in his hand, long black hair in the wind, looking at ruined modern Brazilian concrete apartment buildings and a broken round opera house dome swallowed by the rainforest beside a wide dark river, under a black sun eclipse with a thin ring. No castle, no towers. ' + CEN + '.',
 'cena/menu': 'The man of image 1 kneeling on one knee with his glowing green crystal spear, on the right side of the picture, in front of a giant ancient tree in the dark misty rainforest, ruined city buildings covered by vegetation far away, a dark eclipse in the sky, fireflies, the left side of the picture is dark and empty. ' + CEN + '.'}
if __name__ == '__main__':
    from poses import REF
    a = sys.argv[1:]; s = 1
    if a and a[-1].startswith('-s'): s = int(a.pop()[2:])
    ok = lambda n: not a or any(n == x or n.startswith(x + '/') for x in a)
    for n, (t, p, r) in G.items():
        if ok(n): gera(n, ('Use image 1 as the art style, place and color reference. ' if r else '') + p, [MINDU] if r else [], s, t)
    for n, p in C.items():
        if ok(n): gera(n, p, [REF['uira']] if 'image 1' in p else [], s, (1280, 720))
