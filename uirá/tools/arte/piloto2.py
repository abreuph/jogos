from piloto import *
T=(832,832); r8=ref.resize(T,3); out=[]
TX={'corre0':'sprinting to the right at full speed: body leaning forward, near leg stretched far forward touching the ground, far leg bent far behind him, holding the spear low and horizontal in his near hand, tip forward',
 'alto':'raising the spear with both hands high above his head, spear tip pointing back to the left, about to strike down, body leaning back, legs apart'}
for k in TX:
    g=desenha(P[k]).resize(T,0)
    a=gera('piloto/A_'+k,'Turn the mannequin of image 1 into the character of image 2. Keep exactly the pose of image 1: the position of every leg, arm, hand, the torso, the head and the spear stays the same. Replace the mannequin by the long black haired warrior of image 2, with his face, brown leather armor, dark green trousers, brown boots and golden spear with green crystal, in the same detailed pixel art style of image 2 with dark outline. No orange or blue limbs. Plain solid magenta background, no shadow, no text.',[g,r8],1,T)
    b=gera('piloto/B_'+k,'Redraw the character of image 1 in a completely new pose: he is '+TX[k]+'. Same man, same face, same long black hair, same brown leather armor, dark green trousers, brown boots and one single spear with golden and green tip, same detailed pixel art style with dark outline. Exactly two arms and two legs. Side view facing right, full body and whole spear visible. Plain solid magenta background, no shadow, no effects, no text.',[r8],1,T)
    out+=[a,b]
folha(out,SAI/'piloto/f2.png',4,480)
