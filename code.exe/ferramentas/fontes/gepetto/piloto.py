import sys,time;sys.path.insert(0,'.')
from gerar_ia import *
from lado2 import quad
G=(0,200,40)
def estilo():
    l=[quad(n) for n in ('cassio','breno')];z=7;q=Image.new('RGB',(1024,1024),(0,190,40));x=40
    for i in l: i=i.resize((i.width*z,i.height*z),0);q.paste(i,(x,990-i.height),i);x+=500
    return q
S=Image.open('../referencias/50_monstros.png');B=Image.open('../chefoes/raw/chefoes.webp').convert('RGB')
def cel(n):
    r,c=(n-1)//10,(n-1)%10;x=42+c*126.4;y=(58,198,338,478,618)[r];i=S.crop((int(x)+2,y+14,int(x+126.4)-3,y+110));q=Image.new('RGB',(130,130),(70,92,108));q.paste(i,((130-i.width)//2,17));return q.resize((1024,1024),3)
def chefe(c): c=B.crop(c);q=Image.new('RGB',(max(c.size),)*2,(76,86,94));q.paste(c,((q.width-c.width)//2,(q.height-c.height)//2));return q.resize((1024,1024),3)
if __name__=='__main__':
    e=estilo();e.save('raw/estilo.png')
    P="Redraw the robot of image 1 as a new video game sprite. Keep its design, colors, armor and weapons. Draw it in exactly the same art style as the two men of image 2: clean retro pixel art, big square pixels, thin black pixel outline, simple flat colors with only two or three tones per color, soft clean shapes, few small details. Only the robot, no men. Side three-quarter view, body and head facing the RIGHT side of the image, standing ready to fight. Full body visible with margin, plain solid green background, no floor, no shadow, no text."
    for nome,ref in (('gigas',chefe((20,225,312,628))),('m11',cel(11)),('m31',cel(31)),('m44',cel(44))):
        ref.save(f'raw/ref_{nome}.png');t=time.time()
        gera('A_'+nome,P.replace('robot','robot animal' if nome=='m31' else 'robot'),[ref,e],seeds=[1],tam=(832,832));print(nome,round(time.time()-t,1),flush=True)
        gera('B_'+nome,P.replace('robot','robot animal' if nome=='m31' else 'robot').replace('the two men of image 2','a cute clean 16-bit cartoon sprite').replace(', no men',''),[ref],seeds=[1],tam=(832,832));print(nome,round(time.time()-t,1),flush=True)
