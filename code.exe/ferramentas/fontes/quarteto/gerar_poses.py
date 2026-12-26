"""Poses de golpe, costas e objetos dos quatro, sempre a partir do desenho oficial raw/ref_<quem>.png (ComfyUI local ligado).
python gerar_poses.py quem|objetos|torcida 1,2 [pose ...]      sem lista: so o que ainda nao existe"""
import sys
from gerar_ia import *
T = 832
QUEM = dict(
 marcelo='Same man, same face, same short curly black hair, same black rectangular glasses, clean shaven, dark green t-shirt, long white kitchen apron, red kitchen towel around his neck, blue jeans, black shoes',
 matheus='Same man, same face, same wavy black hair, same full black beard, same clear transparent glasses, open dark brown leather jacket over white t-shirt, red rose on the chest, black trousers, brown boots',
 carlao='Same man, same face, same spiky black hair, same full black beard, same round thin glasses, dark maroon t-shirt, black and cyan headphones, black cargo trousers, cyan sneakers with white soles',
 valcinei='Same man, same face, same short spiky black hair, same thick black mustache, no beard, no glasses, tan brown skin, black football jersey with thin white vertical stripes, black and white striped scarf around his neck, white captain armband, black track pants with white side stripe, white sneakers')
FIM = ', same body size and same head size, same coarse pixel art style with thick black pixel outline, flat shading. Exactly two arms and two legs. {v}Full body visible, plain magenta background, no shadow, no text, no logo, only one person.'
LADO = 'Three-quarter view facing right. '
COMUM = dict(
 guarda='He is in a fighting stance facing right, knees slightly bent, feet apart, both fists raised in front of his chest, focused face.',
 pulo='He is jumping in the air: knees bent up, both feet off the ground, arms raised to the sides.',
 dor='He is being hit and hurt: body leaning back to the left, eyes closed in pain, teeth clenched, arms bent in front of his chest, stumbling backwards, both feet on the ground.',
 caido='He is lying flat on his back on the ground, knocked out, body horizontal, head on the left, feet on the right, eyes closed.',
 levanta='He is getting up: kneeling on one knee with one hand on the ground, head down.',
 vitoria='He is celebrating victory: standing, one fist raised high in the air, the other hand on his hip, big happy smile.',
 ergue='He is standing with legs apart and raising both arms high above his head with closed fists, shouting with an open mouth, happy.',
 preso='He is a sad prisoner: standing straight, front view facing the viewer, both arms raised with both closed hands at shoulder height as if holding vertical prison bars in front of him, worried face. No bars visible.',
 costas='Now he is seen completely FROM BEHIND: we see only the back of his head and hair, his back and the back of his legs; the face is not visible. He stands still, relaxed, arms down, looking away at the horizon.')
FRENTE = ('preso', 'costas')
GOLPES = dict(
 marcelo=dict(
  frigi='He is hitting with a big black iron frying pan: his near arm fully extended horizontally toward the right holding the frying pan by the handle, the pan far in front of him, legs apart in a lunge.',
  frigi2='He is raising a big black iron frying pan high above his head with both hands, about to smash it down, body leaning slightly back, legs apart.',
  esmaga='He is smashing a big black iron frying pan down in front of him to the right with both hands, body bent forward, knees bent, angry face.',
  pica='He is chopping very fast: leaning forward, his near arm stretched forward to the right holding a big chef knife, the other arm bent behind.',
  vira='He is flipping a pancake: holding a black frying pan with both hands in front of him to the right, arms swinging up, pan tilted upward at head height, looking up, smiling.',
  flamba='He is pushing a black frying pan forward to the right with both hands at chest height, legs apart, leaning forward, shouting face.',
  sal='He is sprinkling salt with style like a famous chef: near arm raised in front of him to the right with bent elbow pointing forward and hand bent down at head height, fingers pinched, chin up, cool proud face.',
  sopra='He leans forward to the right with both hands on his hips and shouts loudly: chin forward, mouth open in a small dark circle, red cheeks. Nothing comes out of his mouth.',
  joga='He is throwing something forward: his near arm stretched forward to the right at head height with an open empty hand, body twisted, other arm back, legs apart.',
  bandeja='He is running fast to the right like a hurried waiter: one arm raised holding a round silver tray with a covered silver dish at shoulder height in front of him, legs wide in a running stride.',
  rolo='He is bending down and pushing a wooden rolling pin on the ground to the right with both hands, knees bent, back bent.',
  mexe='He is stirring a big pot: standing, holding a very long wooden spoon vertically with both hands in front of his chest, looking down, concentrated.',
  chef='He is standing proudly with his arms crossed on his chest, holding a wooden spoon in one hand, chin up, confident smile.',
  prova='He is tasting food: holding a wooden spoon near his mouth with one hand, eyes closed, delighted smile, the other hand making an OK sign.',
  panela='He is falling from the air holding a big silver cooking pot upside down below him with both hands, knees bent, both feet off the ground, looking down.'),
 matheus=dict(
  rosa='He is attacking elegantly with a red rose: his near arm fully extended horizontally toward the right holding one long red rose like a sword, the other hand behind his back, legs in a fencing lunge.',
  pisca='He is winking one eye and pointing with a finger gun: his near arm extended forward to the right, index finger pointing, charming smile, other hand on his jacket collar.',
  tango='He is dancing tango alone: one arm stretched forward to the right, the other arm bent on his chest, one leg stretched far back, body upright and elegant, chin up.',
  tango2='He is spinning in a dance on the tip of one foot, both arms open to the sides, jacket flying, chin up, front view.',
  mergulha='He is ending a tango with a deep dramatic bow to the right: body leaning far forward, near arm sweeping low in front of him, other arm raised behind.',
  ajoelha='He is kneeling on one knee facing right, holding up a small open black ring box with a shiny diamond ring in his stretched hand, in love face.',
  beijo='He is blowing a kiss toward the right: one hand open flat in front of his mouth, lips making a kiss, eyes half closed, the other hand on his heart.',
  arco='He is shooting a bow like Cupid: his near arm extended forward to the right holding a golden bow, the other hand pulling the string back to his cheek, legs apart.',
  desliza='He is sliding on both knees on the floor toward the right, body leaning back, both arms wide open, a red rose held between his teeth.',
  jaqueta='He is swinging his brown leather jacket like a bullfighter cape in front of him to the right with both hands, he wears only the white t-shirt, legs apart.',
  voa='He is in the air doing a flying kick: one leg fully extended toward the right with the boot sole forward, the other knee bent under his body, one hand on his heart.',
  petala='He is in the air throwing flowers down: both feet off the ground, near arm throwing down and forward to the right with an open hand, the other arm holding a big bouquet of red roses.',
  fala='He is declaring his love like a poet: one hand on his heart, the other arm stretched forward and up to the right with an open palm, passionate face, mouth open.',
  c_parado='He is standing relaxed, both feet on the ground, exactly the same standing pose, looking to the right with open eyes and a calm charming smile: one hand holds a big glass beer mug full of golden beer with white foam, held by the handle at chest height in front of him to the right, the other arm hangs down.',
  c_guarda='He is in a fighting stance facing right, knees slightly bent, feet apart: the front hand holds a big glass beer mug full of golden beer with white foam, held by the handle in front of his chest, the other fist raised, focused charming face.',
  c_pulo='He is jumping in the air, knees bent up, both feet off the ground: one arm raised holding a big glass beer mug full of golden beer with white foam, held by the handle, beer splashing, the other arm open to the side.',
  c_rosa='He is attacking with a flower like a sword: near arm fully extended horizontally toward the right holding one long red rose, legs in a lunge; the other hand behind him holds a big glass beer mug full of golden beer with white foam, held by the handle.',
  c_tango='He is dancing tango: his front arm is extended to the right and that hand holds a big glass beer mug full of golden beer with white foam by the handle, his back arm is stretched down to the left with an open empty hand, one leg stretched far behind, elegant proud pose. Only one mug.',
  c_tango2='He is dancing tango spinning on one foot: one knee raised, one arm open to the left, the other arm extended to the right holding a big glass beer mug full of golden beer with white foam, held by the handle, elegant pose.',
  c_fala='He is declaring his love like a poet: one hand on his heart holding nothing, the other arm stretched forward and up to the right offering a big glass beer mug full of golden beer with white foam, held by the handle, passionate face, mouth open.',
  c_vitoria='He is celebrating victory: standing, one arm raised high in the air holding a big glass beer mug full of golden beer with white foam, held by the handle, the other hand on his hip, big happy smile.',
  c_bate='He is hitting an enemy with a beer mug: near arm fully extended horizontally toward the right in a strong punch holding a big glass beer mug full of golden beer with white foam, held by the handle, beer and foam splashing forward to the right, legs apart in a deep lunge, fierce happy face.',
  c_alto='He is about to smash a beer mug down: both arms raised high above his head holding a big glass beer mug full of golden beer with white foam, held by the handle with both hands, body leaning slightly back, legs apart, shouting face.',
  c_esmaga='He is smashing a beer mug down in front of him to the right with both hands at knee height, body bent forward, knees bent, golden beer and white foam exploding out of the mug, shouting face.',
  brinda='He is proposing a toast: near arm raised high above his head to the right holding a big glass beer mug by the handle, the mug full of golden beer with thick white foam on top, the other hand on his heart, big charming smile, mouth open.',
  bebe='He is drinking beer: head tilted back, one hand holds a big glass beer mug by the handle tilted at his mouth, golden beer and white foam in the mug, eyes closed, the other hand on his hip.',
  espuma='He is standing relaxed after a drink: he holds a big glass beer mug with golden beer and white foam at chest height, white beer foam on his mustache, one eye winking, charming half smile, the other thumb up.',
  derrama='He is throwing beer from a mug: near arm swinging forward to the right at chest height holding a big glass beer mug tilted to the right, golden beer splashing out of it, legs apart in a lunge, shouting happily.',
  estala='He is snapping his fingers with one raised hand, looking at the viewer with a cool confident half smile, the other hand in the trousers pocket.',
  carta='He is throwing a letter: his near arm stretched forward to the right with an open empty hand, elegant pose, other arm back.'),
 carlao=dict(
  soco='He is throwing a straight punch: his near arm fully extended horizontally toward the right with a closed fist, other fist at his chin, legs apart in a lunge.',
  risca='He is slashing with a big black vinyl record: his near arm extended horizontally toward the right holding the vinyl record, legs apart, determined face.',
  palmas='He is pushing both open palms forward to the right at chest height, both arms fully extended, legs apart, shouting face.',
  sobe='He is raising both open hands slowly from the waist up to the sky like a DJ building tension, knees bent, body leaning back, looking up, front three-quarter view.',
  drop='He is punching the ground: one knee on the ground, one fist smashed on the ground in front of him to the right, other arm raised behind, head down, powerful pose.',
  chute='He is doing a high side kick: standing on one leg, the other leg fully extended toward the right at chest height with the cyan sneaker sole forward, arms bent for balance.',
  lanca='He is throwing a disc like a frisbee: his near arm stretched forward to the right with an open empty hand, body twisted, other arm back, legs apart.',
  shuffle='He is dancing the melbourne shuffle: running on the spot, one knee raised high in front, the other leg stretched back, arms pumping, headphones on his ears, smiling.',
  shuffle2='He is dancing the melbourne shuffle: legs wide apart sliding on the floor, one arm up, one arm down, headphones on his ears, smiling.',
  desliza='He is sliding on the ground toward the right feet first like a baseball player: one leg stretched forward to the right, the other leg bent under him, one hand on the ground behind him.',
  toca='He is a DJ playing: one hand pressing one headphone cup on his ear, the other hand stretched forward and down to the right as if turning knobs on a mixer, head tilted, focused smile.',
  maos='He is a DJ in ecstasy with the headphones on his ears: both arms raised high in a V above his head with open hands, mouth open, eyes closed, jumping slightly.',
  estrela='He is jumping in the air in a star shape: both arms and both legs wide open, shouting face, front view.',
  pisa='He is falling from the air with both feet together stomping down, knees bent, both fists up, looking down.'),
 valcinei=dict(
  cachecol='He is whipping with a black and white striped scarf: his near arm extended horizontally toward the right, the scarf stretched forward like a whip from his hand, legs apart.',
  bandeira='He is thrusting a flag pole: holding with both hands a long wooden pole horizontally toward the right with a black and white plain striped flag at the end, legs in a lunge.',
  bandeira2='He is swinging a big plain black and white striped flag on a long pole high above his head with both hands, legs apart, shouting face.',
  bumbo='He is beating a big bass drum: a big round black and white drum hangs in front of his belly from a strap, his near arm swings a drum mallet, the other arm raised with another mallet, shouting face.',
  cartao='He is showing a red card like a football referee: near arm raised straight up high holding one small plain red card, the other arm pointing to the right, serious face.',
  sinal='He is holding a burning flare: near arm raised high and forward to the right holding a red flare stick, the other fist closed, shouting face.',
  grito='He is shouting very loudly toward the right: both hands open around his mouth like a megaphone, body leaning forward, mouth wide open.',
  corre='He is running fast to the right carrying a big plain black and white striped flag on a pole over his shoulder, legs wide in a running stride, shouting face.',
  peitada='He is running to the right and hitting with his chest and shoulder: body leaning strongly forward, both arms thrown back, chest first, legs wide in a running stride, angry face.',
  joga='He is throwing something heavy forward with both hands over his head like a football throw-in: both arms stretched up and forward to the right with open empty hands, one leg back.',
  estica='He is standing and holding a black and white striped scarf stretched wide open above his head with both hands, proud face, singing with mouth open, front view.',
  aponta='He is a leader giving an order: near arm fully extended pointing forward to the right with the index finger, other hand closed on his chest, shouting face.',
  mergulha='He is in the air swinging a flag pole downward to the right with both hands, both feet off the ground, knees bent, shouting face.',
  pisa='He is falling from the air with both feet together stomping down, knees bent, both fists up, shouting face.',
  taca='He is lifting a big golden football trophy cup with both hands high above his head, big happy smile, front view.'))
EST = 'coarse retro pixel art, big square pixels, thick black pixel outline, flat shading with two or three tones per color. Plain magenta background, no shadow, no text, no letters, no person, only one object, completely visible with margin.'
O = dict(o_pressao='A silver pressure cooker with a black handle and a valve on the lid, front view, ', o_rolo='One wooden rolling pin, horizontal, seen from the side, ', o_tampa='A pot lid alone: one shallow dome shaped dark gray metal lid with a small round black knob on top, seen from the side, flat bottom edge, there is no pot, ', o_faca='One big chef knife with a black handle, diagonal, ', o_pimenta='One shiny red chili pepper with a green stem, ', o_chapeu='A tall white chef hat, front view, ', o_cara='One big brown yam root with rough skin and one slice cut showing white inside, ',
 o_carta='A closed white love letter envelope sealed with a red heart, front view, ', o_coracao='One shiny red heart, front view, ', o_flecha='One golden arrow pointing right with a red heart shaped tip and white feathers, horizontal, ', o_anel='A golden ring with a big shiny diamond, front view, ', o_perfume='An elegant pink glass perfume bottle with golden cap, front view, ', o_caneca='One big glass beer mug full of golden beer with bubbles and very thick white foam overflowing at the top, thick glass handle on the left side, front view, ', o_vazia='One big empty glass beer mug with a little white foam left inside, thick glass handle on the left side, front view, ', o_urubu1='One strong black vulture bird, black feathers with lighter gray feather edges, bare dark gray wrinkled head, hooked beak, white wing tips, a plain red and black striped scarf around its neck, flying to the right with both wings raised high up, fierce face, side view facing right, ', o_urubu2='One strong black vulture bird, black feathers with lighter gray feather edges, bare dark gray wrinkled head, hooked beak, white wing tips, a plain red and black striped scarf around its neck, flying to the right with both wings stretched down, fierce face, side view facing right, ', o_urubu3='One strong black vulture bird, black feathers with lighter gray feather edges, bare dark gray wrinkled head, hooked beak, white wing tips, a plain red and black striped scarf around its neck, attacking: diving to the right with both open claws stretched forward to the right, wings spread back, beak wide open, side view facing right, ', o_buque='A bouquet of red roses wrapped in white paper, front view, ', o_rosa='One red rose with a long green stem and leaves, vertical, ',
 o_som='One tall black concert loudspeaker tower with two big round speaker cones with cyan glowing rings, front view, ', o_vinil='One black vinyl record with a cyan round label, perfect circle seen exactly from the front, ', o_cabine='A wide DJ booth desk, black front panel with glowing cyan triangle lines, two turntables and a mixer on top, front view, ', o_globo='One silver mirror disco ball, perfect circle, ', o_fone='Black headphones with cyan glowing ear cups, front view, ', o_sinte='A small black synthesizer keyboard with cyan lights and knobs, front view, ',
 o_gamba='One cute angry black skunk animal with one thick white stripe on its back and a big fluffy raised black and white tail, standing, side view facing right, ', o_gamba2='One cute angry black skunk animal with one thick white stripe on its back, jumping with open mouth and open front paws, big fluffy tail, side view facing right, ', o_bumbo='One big round bass drum with black and white shell and white skin, front view, ', o_apito='A classic sports referee pea whistle made of shiny yellow plastic: round chamber body with a rectangular mouthpiece pointing left and a small ring on the right, side view, ', o_cachecol='A folded black and white striped knitted scarf, front view, ', o_bandeira='A big waving flag with plain black and white vertical stripes on a wooden pole, pole on the left, ',
 o_jaula='A tall strong prison cage of dark steel with thick vertical bars, solid steel base and solid steel roof with a small red warning light, empty, the background is visible between the bars, front view, ', o_cadeado='One big steel padlock, closed, front view, ')
FA = dict(a='a strong bald black man with a short beard and a plain white t-shirt with black shoulders', b='a young woman with long dark brown hair in a ponytail and a black jersey with thin white stripes, black trousers', c='an old man with white hair, white mustache, black cap and a plain black and white striped shirt', d='a chubby young man with curly brown hair, black bucket hat, plain white jersey with a black collar')
FAN = {f'{k}_{n}': (f'Replace the man by a different person, an invented football supporter: {v}, with a black and white scarf. ' + a) for k, v in FA.items() for n, a in dict(corre='This person is running fast to the right, shouting, one fist raised, legs wide in a running stride.', bate='This person is punching toward the right with one arm fully extended, closed fist, angry face, legs apart.', festa='This person is jumping with both arms raised high, mouth open, celebrating.').items()}
if __name__ == '__main__':
    q, s = sys.argv[1], [int(x) for x in sys.argv[2].split(',')]; falta = lambda n: not all((SAI / f'{n}_{k}.png').exists() for k in s)
    if q == 'objetos':
        for n in sys.argv[3:] or [n for n in O if falta(n)]: gera(n, O[n] + EST, [], seeds=s, tam=(512, 512)); print(n, flush=True)
        sys.exit()
    fan = q == 'torcida'; r = Image.open(AQUI / 'raw' / f'ref_{"valcinei" if fan else q}.png').convert('RGB'); c = Image.new('RGB', (1088, 1088), r.getpixel((5, 5))); c.paste(r, (160, 0)); c = c.resize((T, T), Image.LANCZOS)
    P = FAN if fan else {**COMUM, **GOLPES[q]}
    for n in sys.argv[3:] or P:
        a = f'fan_{n}' if fan else f'{q}_{n}'
        if not sys.argv[3:] and not falta(a): continue
        v = '' if n in FRENTE or 'front' in P[n] else LADO
        gera(a, (P[n] + ' Same body size, same coarse pixel art style with thick black pixel outline, flat shading. Three-quarter view facing right. Full body visible, plain magenta background, no shadow, no text, no logo, only one person.') if fan else 'Redraw the character of image 1 in a new pose. ' + P[n] + ' ' + QUEM[q] + FIM.format(v=v), [c], seeds=s, tam=(T, T)); print(a, flush=True)
