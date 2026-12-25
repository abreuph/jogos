import sys,glob
from PIL import Image,ImageDraw
from pathlib import Path
o,*ns=sys.argv[1:];rows=[]
for n in ns:
    fs=[f for p in n.split(',') for f in sorted(glob.glob(f'raw/ia/p_{p}_*.png'))];rows.append(fs)
c=max(map(len,rows));im=Image.new('RGB',(c*216,len(rows)*168))
for j,r in enumerate(rows):
    for i,f in enumerate(r): a=Image.open(f).convert('RGB').resize((216,168));im.paste(a,(i*216,j*168));ImageDraw.Draw(im).text((i*216+3,j*168+2),Path(f).stem[2:],fill='black')
im.save(o)
