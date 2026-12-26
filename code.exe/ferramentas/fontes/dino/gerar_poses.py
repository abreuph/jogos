"""Gera as poses do Dino a partir de raw/ref1.png (precisa do ComfyUI local ligado).
python gerar_poses.py 1 [pose ...]"""
import sys
from gerar_ia import *
r = Image.open(AQUI / 'raw' / 'ref1.png').convert('RGB'); q = Image.new('RGB', (1088, 1088), r.getpixel((5, 5))); q.paste(r, (160, 0))
FIM = """ Same man, same face, black beanie with two red eyes and a white toothy grin on the front, long dark brown curly hair, full beard, black t-shirt, black pants, black sneakers with white soles, same body size and same head size, same coarse pixel art style with thick black pixel outline, flat shading. Three-quarter view facing right. Full body visible, plain magenta background, no shadow, no effects, no text."""
MIC = 'a black handheld microphone with a round silver head'
POSES = dict(
 guarda=f'He is in a fighting stance facing right, knees slightly bent, feet apart, holding {MIC} in his near fist in front of his chest, other fist raised.',
 arma=f'He is winding up a blow: his near arm pulled far back behind his head holding {MIC}, body twisted to the left, legs apart, angry face.',
 micada=f'He is hitting with {MIC} like a hammer: his near arm fully extended horizontally toward the right holding the microphone, body leaning forward, legs apart in a fighting lunge, determined face.',
 selfie='He is thrusting a long black selfie stick with a smartphone on its tip like a spear: both hands on the handle, arms stretched forward, the long stick horizontal pointing to the right, legs in a wide lunge.',
 grito=f'He is shouting very loudly into {MIC}: he holds the microphone in front of his wide open mouth, leaning forward to the right, other arm stretched back, legs apart.',
 solta=f'He is doing a mic drop: his near arm stretched straight forward to the right with the open palm facing down, {MIC} falling in the air just below his hand, proud face, standing with legs apart.',
 foto='He is taking a photo: he holds a black smartphone horizontally with both hands in front of his face, arms half extended toward the right, one eye closed, legs apart.',
 danca='He is dancing a viral internet dance: one arm raised high, the other arm bent on his hip, hips pushed to the side, one knee bent, happy smile.',
 danca2='He is dancing a viral internet dance: both arms bent swinging to the left side, knees bent and turned to the right, on tiptoe, happy smile.',
 giro='He is doing a high spinning kick: standing on one leg, the other leg fully extended horizontally toward the right, arms spread for balance.',
 cadeira='He is riding a red and black racing gamer chair with small wheels like a race car toward the right: sitting leaned back, both legs stretched forward to the right with the shoe soles in front, holding the arm rests, excited shouting face. The whole chair is visible.',
 pulo='He is jumping in the air: knees bent up, both feet off the ground, arms raised to the sides.',
 caixa='He is in the air jumping, both feet off the ground, knees bent, throwing something downward to the right with both arms stretched down and forward, empty hands, shouting.',
 pisa='He is falling from the sky doing a stomp: body upright in the air, one leg fully stretched straight down with the shoe sole down, the other knee bent up, both arms raised up, shouting.',
 live='He is filming himself: his far arm raised high and stretched forward to the right holding a smartphone pointing at his own face, the other hand making a V peace sign, big smile, standing.',
 fala=f'He is standing relaxed and talking happily into {MIC} held near his mouth with his near hand, other hand open in a friendly gesture to the right.',
 ergue='He is standing with legs apart and raising both arms high above his head with open hands, shouting with an open mouth, happy.',
 aponta='He is standing with legs apart, one arm fully extended pointing with the index finger to the right, other hand on his hip, confident smile.',
 dor='He is being hit and hurt: body leaning back to the left, eyes closed in pain, teeth clenched, arms bent in front of his chest, stumbling backwards, both legs complete, both feet on the ground.',
 caido='He is lying flat on his back on the ground, knocked out, body horizontal, head on the left, feet on the right, eyes closed.',
 levanta='He is getting up: kneeling on one knee with one hand on the ground, head down.',
 vitoria='He is celebrating victory: standing, one fist raised high in the air, the other hand on his hip, big happy smile.')
if __name__ == '__main__':
    s = [int(x) for x in sys.argv[1].split(',')]
    for n in sys.argv[2:] or POSES: gera('p_' + n, 'Redraw the character of image 1 in a new pose. ' + POSES[n] + FIM, [q], seeds=s, tam=(1088, 1088)); print(n, flush=True)
