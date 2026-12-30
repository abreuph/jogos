"""Cenarios e objetos das fases 2 a 5, no estilo dos quadros de mapa do autor (6.webp). python cenario_f25.py [filtro ...] [-sN]"""
import sys
from ia import *
M = Image.open(REFS / '6.webp').convert('RGB')
REG = {n: M.crop((x, 127, x + 201, 431)).resize((608, 920), 3) for n, x in (('ducke', 257), ('distrito', 476), ('porto', 695), ('ponta', 914))}
E = 'Highly detailed dark fantasy 2D game pixel art, crisp square pixels, atmospheric light, '
PAL = dict(ducke='palette of deep forest greens, dark browns, moss and grey rock with small amber and emerald glows', distrito='palette of rusty browns, dark iron grey, soot black with orange fire glows and a few green vines',
 porto='palette of dark teal, blue grey, wet dark wood and rust with small pale cyan glows', ponta='palette of violet grey mist, pale sand, worn cream stone and soft lilac with small pink glows')
O = 'Only this single object, side view, completely visible with margin, seen straight from the side at eye level. Plain solid magenta background, no floor, no shadow, no people, no text, no letters. '
def L(p): return (1536, 640), p + ' Wide panorama of a side scrolling game. No people, no text.'
def ch(p): return (1536, 384), 'Side view cross section of a ground platform for a platform game: the top edge is a perfectly straight horizontal line of ' + p + ' The platform goes from the left edge to the right edge of the image. Above the platform plain solid magenta. No people, no text.'
def te(p): return (768, 768), 'Seamless texture seen straight from the side: ' + p + ', very dark, low contrast, uniform, no light source. No text.'
def ob(p, w=832, h=832): return (w, h), O + p
def po(p): return (1024, 384), O + p + ' long horizontal platform, straight perfectly flat top.'
MEIO = ' Between the shapes the background is plain solid magenta. No sky, no light.'
G = dict(
 ducke=dict(longe=L('Very far background layer: endless dense primary Amazon rainforest, colossal trees of different heights fading into green fog, rays of pale light, soft, hazy, low contrast.'),
  meio=L('Middle background layer: a row of colossal dark tree trunks with thick buttress roots, hanging lianas, natural wooden shelf mushrooms, dense canopy at the top, ferns at the bottom.' + MEIO),
  caverna=L('Background of a deep natural cave under the rainforest: dark wet limestone, stalactites, huge roots, small amber glowing mushrooms, underground stream, dim, very dark, low contrast.'),
  arena=L('Background of a boss arena: a huge devastated clearing in the rainforest at dusk, trees broken in half, enormous claw marks on the trunks, one giant fallen tree, scattered old bones, red corrupted glow in the mist.'),
  chao=ch('old grey rock and roots covered with thick green moss, short grass and dry leaves; below it dark brown earth with stones and roots.'), terra=te('dark brown compact earth with grey boulders and thick roots'),
  ponte=po('A thick natural fallen tree log with bark, moss and small shelf mushrooms,'),
  arvore=ob('A colossal Amazon kapok tree with enormous buttress roots, lianas, very thick trunk, dark canopy.', 832, 1024), arvore2=ob('A colossal broken tree trunk, snapped in half, splinters at the top, moss, big claw marks on the bark.', 832, 1024),
  tronco=ob('A big hollow fallen tree log lying horizontally, moss, mushrooms.', 1024, 512), torre=ob('An abandoned tall wooden and metal scientific observation tower of a forest reserve, stairs, small platform on top, covered by lianas.', 640, 1024),
  toca=ob('A rocky cave mouth made of big mossy boulders with a dark entrance.', 832, 640), samambaia=ob('A lush group of giant tropical ferns and big leaves plants.', 640, 512), pedras=ob('A pile of big mossy boulders with claw marks.', 640, 512), ossos=ob('A pile of old animal bones and a large skull with moss.', 640, 448),
  rachada=ob('A tall vertical wall of stacked boulders and dry clay full of cracks with amber light in the cracks, rectangular, filling the image height.', 512, 832), muralha=ob('A tall vertical wall of petrified giant stone roots twisted together with one ancient simple geometric golden carved line glowing, rectangular, filling the image height.', 512, 832)),
 distrito=dict(longe=L('Very far background layer: abandoned industrial district of Manaus at dusk, silhouettes of factories, tall chimneys with smoke, storage tanks, orange glow of distant fires in brown smog, soft, hazy, low contrast.'),
  meio=L('Middle background layer: a row of dark rusty steel structures, thick vertical and horizontal pipes, girders, catwalks with railings, hanging cables and vines.' + MEIO),
  caverna=L('Background of an underground factory basement: dark brick walls, big rusty pipes, valves, furnaces glowing dim orange far away, hanging chains, very dark, low contrast.'),
  arena=L('Background of a boss arena: a gigantic abandoned foundry hall, broken roof showing a smoky red eclipse sky, huge melting furnaces glowing orange, rivers of molten metal, hanging chains.'),
  chao=ch('rusty steel floor plates with rivets and worn yellow and black safety edge, some weeds; below it dark concrete with steel beams and thin pipes.'), terra=te('dark concrete blocks and rusty steel beams with rivets and pipes'),
  ponte=po('A rusty steel grating catwalk with beams under it,'),
  tanque=ob('A huge rusty cylindrical industrial storage tank with ladder and vines.', 832, 1024), chamine=ob('A tall old brick factory chimney with iron rings and vines.', 512, 1024), caldeira=ob('A big old iron furnace boiler with open door and orange fire inside, pipes and gauges.'),
  maquina=ob('A big broken industrial gear machine with large cogs, rust and vines.'), tubos=ob('A group of thick rusty vertical and bent pipes with valves.', 640, 832), sucata=ob('A pile of rusty scrap metal, gears and sheet metal.', 640, 512), barris=ob('Three old rusty oil barrels, one lying down.', 640, 512), poste=ob('An old industrial street lamp post with a warm orange light.', 512, 832),
  rachada=ob('A tall vertical wall of old bricks full of cracks with orange light in the cracks, rectangular, filling the image height.', 512, 832), muralha=ob('A tall vertical wall of thick black iron plates with rivets and one ancient simple geometric golden carved line glowing, rectangular, filling the image height.', 512, 832),
  raizes=ob('A tall narrow vertical heavy iron sliding gate with yellow and black stripes, rust.', 512, 832), movel=po('A steel elevator platform with yellow and black safety stripes and small rollers under it,'), bico=ob('A small short round iron floor grate burner nozzle, soot, seen from the side.', 512, 384),
  prensa=ob('A massive hydraulic press head: thick steel piston rod at the top and a wide heavy flat steel block at the bottom with yellow and black stripes.', 640, 832), espinhos=ob('A row of sharp broken rusty steel spikes and rebar pointing up from the ground, tips glowing hot orange.', 832, 448), braseiro=ob('An ancient tall stone and iron brazier bowl on a pedestal, unlit, with simple geometric carved lines.', 512, 832)),
 porto=dict(longe=L('Very far background layer: flooded harbor of Manaus under a dark stormy teal sky, silhouettes of cranes, warehouses, half sunken riverboats on the wide dark river, rain mist, soft, hazy, low contrast.'),
  meio=L('Middle background layer: a row of dark wooden pier posts, harbor crane legs, hanging nets and ropes, corners of warehouses with rusty metal roofs.' + MEIO),
  caverna=L('Background of a flooded warehouse basement under the harbor: dark wet brick arches, wooden posts, algae, old crates, faint cyan reflections of water, very dark, low contrast.'),
  arena=L('Background of a boss arena: a wide flooded harbor basin at night, half sunken big riverboat, giant water lily pads, a pale cyan glow from the deep water, thin waterfalls, eclipse behind storm clouds.'),
  chao=ch('wet dark wooden pier planks on stone blocks with ropes and iron bolts, puddles and algae; below it dark wet stone blocks with barnacles.'), terra=te('dark wet stone blocks with algae and barnacles'),
  ponte=po('An old wet wooden pier plank deck with ropes and rusty bolts,'),
  armazem=ob('An abandoned harbor warehouse with a rusty metal gable roof and big wooden door, algae.', 1024, 832), guindaste=ob('A tall rusty harbor crane with a hook.', 832, 1024), barco=ob('A half broken wooden Amazon riverboat with two decks, peeling paint, moss, lying aground.', 1024, 640), barco2=ob('An old small wooden fishing boat with a torn net, lying tilted.', 832, 512),
  estacas=ob('A group of old wooden pier posts tied with thick rope, barnacles.', 640, 640), conteiner=ob('Two stacked old rusty shipping containers, dented, teal and brown, blank.', 832, 640), caixas=ob('A stack of old wooden cargo crates and barrels with rope.', 640, 512), poste=ob('An old iron harbor lamp post with a pale cyan light, ropes.', 512, 832),
  rachada=ob('A tall vertical wall of rotten wooden boards and crates nailed together full of cracks, rectangular, filling the image height.', 512, 832), muralha=ob('A tall vertical wall of dark stone blocks with coral and one ancient simple geometric golden carved line glowing, rectangular, filling the image height.', 512, 832),
  raizes=ob('A tall narrow vertical rusty iron sluice gate with bars and algae.', 512, 832), boia=po('A floating wooden raft made of planks tied over old barrels,'), espinhos=ob('A row of sharp rusty iron hooks, harpoons and broken wood stakes pointing up from the ground.', 832, 448)),
 ponta=dict(longe=L('Very far background layer: devastated river beach of Manaus in violet mist, silhouettes of ruined hotels, a wide pale river, a violet eclipse sky with swirling clouds, soft, hazy, low contrast.'),
  meio=L('Middle background layer: a row of dark ruined hotel facades with balconies and arches, broken columns, bent palm trees, torn awnings.' + MEIO),
  caverna=L('Background of flooded abandoned hotel cellars: dark arches with cracked plaster, old mirrors with faint lilac light, broken chandeliers, sand, very dark, low contrast.'),
  arena=L('Background of a boss arena: a ruined grand hotel ballroom open to the beach, tall cracked mirrors with pink and violet light, broken chandeliers, torn curtains, mist, violet eclipse outside.'),
  chao=ch('worn cream stone promenade slabs with pale sand and a little dry grass; below it packed pale sand, broken stone and dark earth.'), terra=te('dark packed sand with broken plaster and stones, violet brown'),
  ponte=po('An old broken cream stone balcony slab with small carved supports under it,'),
  hotel=ob('A ruined four floors colonial hotel facade with balconies, arched windows and broken roof, cream plaster.', 832, 1024), hotel2=ob('The ruined corner of a modern concrete beach hotel with collapsed floors and hanging curtains.', 832, 1024), balaustrada=ob('A section of a broken cream stone balustrade.', 1024, 448), palmeira=ob('A tall bent palm tree with dry leaves.', 640, 1024),
  quiosque=ob('An abandoned beach kiosk with a torn striped awning and broken counter.'), destrocos=ob('A pile of broken wood, stone and a torn beach umbrella half buried in sand.', 640, 448), estatua=ob('A broken cream stone statue of a river dolphin on a pedestal.', 640, 832), poste=ob('An elegant old iron promenade lamp post with a soft lilac light.', 512, 832),
  rachada=ob('A tall vertical wall of cracked cream plaster and bricks with violet light in the cracks, rectangular, filling the image height.', 512, 832), muralha=ob('A tall vertical wall of cream stone blocks with one ancient simple geometric golden carved line glowing, rectangular, filling the image height.', 512, 832),
  raizes=ob('A tall narrow vertical ornate rusty iron gate.', 512, 832), espelho=ob('A tall oval ancient spirit mirror with a carved stone frame, silver blue shining surface with lilac light.', 640, 832), oculta=po('A translucent glowing lilac crystal slab,'), espinhos=ob('A row of sharp broken mirror glass shards pointing up from the ground, lilac glowing edges.', 832, 448)))
def nome(r, n): return ('fundo/' if n in ('longe', 'meio', 'caverna', 'arena') else 'tile/' if n in ('chao', 'terra', 'ponte') else 'obj/') + f'{n}_{r}'
if __name__ == '__main__':
    a = sys.argv[1:]; s = 1
    if a and a[-1].startswith('-s'): s = int(a.pop()[2:])
    for r, d in G.items():
        for n, (t, p) in d.items():
            if not a or r in a or nome(r, n) in a: gera(nome(r, n), f'Use image 1 as the art style, place and color reference. {E}{PAL[r]}. {p}', [REG[r]], s, t)
