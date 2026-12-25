"""Amplia uma folha sobre fundo neutro: python ver.py entrada.png saida.png escala"""
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA');k=int(sys.argv[3])
b=Image.new('RGBA',im.size,(112,104,126,255));b.alpha_composite(im)
b.resize((im.width*k,im.height*k),0).save(sys.argv[2])
