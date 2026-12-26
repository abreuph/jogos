"""Gera as poses, as costas, a mesa e os objetos do Gustavo a partir de raw/ref1.png (precisa do ComfyUI local ligado).
python gerar_poses.py 1,2 [pose ...]"""
import sys
from gerar_ia import *
r = Image.open(AQUI / 'raw' / 'ref1.png').convert('RGB'); q = Image.new('RGB', (1088, 1088), r.getpixel((5, 5))); q.paste(r, (160, 0))
FIM = """ Same man, same face, same short voluminous curly black hair, clean shaven, sleeveless electric blue triathlon race top with neon yellow trim, black necklace, skin tight black leggings with a neon yellow side stripe, neon yellow running shoes with white soles, black sport watch, same body size and same head size, same coarse pixel art style with thick black pixel outline, flat shading. Exactly two arms and two legs. Three-quarter view facing right. Full body visible, plain magenta background, no shadow, no effects, no text."""
POSES = dict(
 guarda='He is in a fighting stance facing right, knees slightly bent, feet apart, both fists raised in front of his chest, focused face.',
 soco='He is throwing a straight punch: his near arm fully extended horizontally toward the right with a closed fist, other fist at his chin, legs apart in a lunge, determined face.',
 crawl='He is standing in a lunge doing a freestyle swimming stroke in the air as an attack: his near arm raised high above his head and reaching forward to the right with an open flat hand, the other arm stretched back down behind him, body leaning forward.',
 crawl2='He is standing in a deep lunge at the end of a freestyle swimming stroke: his near arm slammed straight down in front of him to the right with an open flat hand, the other arm raised straight up behind his head, body leaning strongly forward.',
 borboleta='He is standing on tiptoe with both arms raised straight up high above his head, open hands, back slightly arched backward, chest forward, mouth open, about to slam both arms down like a butterfly swimmer.',
 borbo2='He is in a wide low squat slamming both open hands down hard on the air in front of him to the right, both arms stretched down and forward, back bent forward, shouting face.',
 nado='He is swimming freestyle crawl in the air, whole body horizontal and stretched, head on the right, face looking right, near arm reaching far forward to the right, other arm pulled back along his body, legs straight behind him on the left kicking.',
 nado2='He is swimming freestyle crawl in the air, whole body horizontal and stretched, head on the right, face looking right, near arm raised up out of the water bent above his back, other arm stretched forward to the right, legs straight behind him on the left kicking.',
 mergulho='He is flying horizontally through the air toward the right like a swimmer diving from the starting block: whole body horizontal and straight like an arrow, his two arms both stretched forward to the right with the hands joined together in front of his head, legs together straight behind him on the left.',
 joelho='He is doing a knee strike like a muay thai fighter: his near leg is bent with the knee raised to chest height in front of him to the right and the foot hanging down below the knee, standing on the other straight leg on tiptoe, both fists close to his chest, angry face.',
 chute='He is doing a high front kick: standing on one leg, the other leg fully extended forward to the right at chest height with the neon yellow shoe sole forward, arms bent for balance.',
 largada='He is in the sprint starting position on a running track, side view facing right: crouched, both hands on the ground in front of him, one knee near the ground, the other leg stretched back, hips up, looking forward.',
 sprint='He is sprinting at full speed to the right: body leaning strongly forward, one leg stretched far back, the other knee high in front, arms pumping with bent elbows, both feet off the ground, determined face.',
 bike='He is riding a black and neon yellow triathlon racing bicycle toward the right, side view: crouched forward over the handlebars, feet on the pedals. The whole bicycle with two complete round spoked wheels is visible. He wears a neon yellow aerodynamic bike helmet over his curly hair.',
 garrafa='He is throwing something forward: his near arm stretched forward to the right at head height with an open empty hand, body twisted, other arm back, legs apart.',
 pulo='He is jumping in the air: knees bent up, both feet off the ground, arms raised to the sides.',
 tesoura='He is in the air doing a flying kick: one leg fully extended horizontally toward the right with the shoe sole forward, the other knee bent under his body, fists closed.',
 bomba='He is doing a cannonball jump: seen from the side facing right, sitting in the air curled up, both knees pulled up to his chest and hugged by both arms, both neon yellow shoes together below, head up with black curly hair, eyes closed and cheeks full of air.',
 giro='He is spinning very fast like a whirlwind: standing on the tip of one foot, the other leg bent, both arms fully stretched out horizontally to both sides, front view facing the viewer, shouting face, hair blown by the wind.',
 ergue='He is standing with legs apart and raising both arms high above his head with closed fists, shouting with an open mouth, happy.',
 dor='He is being hit and hurt: body leaning back to the left, eyes closed in pain, teeth clenched, arms bent in front of his chest, stumbling backwards, both legs complete, both feet on the ground.',
 caido='He is lying flat on his back on the ground, knocked out, body horizontal, head on the left, feet on the right, eyes closed.',
 levanta='He is getting up: kneeling on one knee with one hand on the ground, head down.',
 vitoria='He is celebrating victory: standing, one fist raised high in the air, the other hand on his hip, big happy smile.',
 fita='He is crossing the finish line of a race: running to the right, chest pushed forward, both arms raised in a wide V above his head, open hands, eyes closed, big happy smile.',
 medalha='He is standing proudly with a big round golden medal with a blue ribbon hanging around his neck, biting the medal that he holds with one hand near his mouth, the other fist raised, happy.')
CENAS = dict(
 costas='The same man of image 1, now seen completely FROM BEHIND: we see only the back of his short voluminous curly black hair, the back of his neck, the back of his sleeveless electric blue triathlon top with neon yellow trim, bare arms, black leggings with a neon yellow side stripe and neon yellow shoes; the face is not visible. He stands still, relaxed, arms down, looking away at the horizon. Same body proportions and size. Same coarse pixel art style. Full body visible, plain magenta background, no shadow, no text, only one person.',
 mesa='The same man of image 1, same face, same curly black hair, same blue sleeveless triathlon top and black leggings. Now he is sitting on a black office chair at a small dark wooden desk, side view facing the RIGHT side of the image, both hands typing on a keyboard in front of a black computer monitor on the desk, concentrated. A small blue water bottle is on the desk. The monitor screen faces the man, so we see it from the side. Same coarse pixel art style. The whole man, the whole chair and the whole desk completely visible, plain magenta background, no floor, no shadow, no text, only one person.')
EST = 'coarse retro pixel art, big square pixels, thick black pixel outline, flat shading with two or three tones per color. Plain magenta background, no shadow, no text, no person, only one object, completely visible with margin.'
O = dict(o_garrafa='A sport water bottle, electric blue transparent plastic with a neon yellow cap, standing upright, front view, ', o_roda='One single bicycle racing wheel with a black tire, neon yellow rim and thin spokes, perfect circle, seen exactly from the side, ', o_podio='A winner podium with three white and blue steps, the middle step is the highest, front view, ')
if __name__ == '__main__':
    s = [int(x) for x in sys.argv[1].split(',')]
    for n in sys.argv[2:] or [*POSES, *CENAS, *O]:
        if n in O: gera(n, O[n] + EST, [], seeds=s, tam=(512, 512))
        else: gera('p_' + n, CENAS.get(n) or 'Redraw the character of image 1 in a new pose. ' + POSES[n] + FIM, [q], seeds=s, tam=(1088, 1088))
        print(n, flush=True)
