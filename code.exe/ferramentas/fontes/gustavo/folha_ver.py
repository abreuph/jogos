"""python folha_ver.py saida.png anim...  -> quadros ampliados"""
import sys
from animar_gustavo import *
an={'idle':[parado(0)],'walk':[anda(k) for k in range(8)],'run':[corre(k) for k in range(8)]} if sys.argv[2]=='corpo' else {n:l for n,l in poses().items() if n in sys.argv[2:] or sys.argv[2]=='tudo'}
l=[];vistos=set()
for n,f in an.items():
    for i in f:
        if id(i) not in vistos and n not in (('idle','walk','run') if sys.argv[2]!='corpo' else ()): vistos.add(id(i)); l.append(i)
m=Image.new('RGBA',(8*240,-(-len(l)//8)*176),(110,110,130,255))
for k,i in enumerate(l): m.alpha_composite(i.crop((8,16,248,192)),(k%8*240,k//8*176))
m.save(sys.argv[1])
