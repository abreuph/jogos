import sys,json
from PIL import Image
o,*l=sys.argv[1:];W=Image.new('RGBA',(1700,1500),(60,60,90,255));x=y=0
for it in l:
    n,_,a=it.partition(':');f=Image.open(f'out/{n}.png');d=json.load(open(f'out/{n}.json'));w,h=d['w']*2,d['h']*2;print(n,d['w'],d['h'],d['ox'],d['oy'],d['boca'])
    for an in a.split(',') if a else d['anims']:
        q=d['anims'][an][-1];c=f.crop((q%d['cols']*w,q//d['cols']*h,q%d['cols']*w+w,q//d['cols']*h+h)).resize((w//2,h//2))
        if x+w//2>1700: x=0;y+=h//2+2
        W.paste(c,(x,y),c);x+=w//2
    x=0;y+=h//2+2
W.crop((0,0,1700,min(y,1500))).save(o)
