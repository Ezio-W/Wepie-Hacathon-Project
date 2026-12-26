"""Rebuild the room's kitten with Pillow: python tools/pack_cat.py path/to/cat.png

Source: bluecarrot16, [LPC] Cats and Dogs, OGA-BY 3.0
https://opengameart.org/content/lpc-cats-and-dogs
https://opengameart.org/sites/default/files/cat_0.png
"""
import hashlib
from pathlib import Path
import sys
from PIL import Image, ImageColor, ImageDraw

source = Path(sys.argv[1])
if hashlib.sha256(source.read_bytes()).hexdigest() != '914bae85486052a70d29b26d881bfce3dcaa987f6f95cab08e4a65e30fa13f97':
    raise ValueError("Expected the original 512 × 256 LPC cat sheet from bluecarrot16.")
cat = Image.open(source).convert('RGBA')
out = Path(__file__).resolve().parents[1]/'web'/'rain'
atlas = Image.new('RGBA',(8*32,5*32))

def rgb(c):
    return ImageColor.getrgb('#'+c)+(255,)

def put(row, col, tile):
    atlas.paste(tile,(col*32,row*32))

colors = ['efe9e7','b7b3b2','827c7c','3a3737','d6b39d','bc8b6d']
def ramp(replacements):
    return dict(zip(map(rgb,colors),map(rgb,replacements)))
cream = ramp(['fff1cf','e6b590','734044','342036','f58d75','bc5051'])
ginger = ramp(['ee9040','ca5930','803637','3a1c2c','ffb087','c44839'])

def painted(row, frame):
    tile=cat.crop((frame*32,row*32,frame*32+32,row*32+32))
    side=row in (0,3)
    sleeping=side and frame==3
    for y in range(32):
        for x in range(32):
            v=tile.getpixel((x,y))
            if not v[3]:
                continue
            # Index side markings towards the nose, leaving white socks and bib.
            u=31-x if row==3 else x
            if sleeping:
                orange=(u<12 and y<20) or (u<10 and y>19) or (17<=u<23 and y<=13)
            elif side:
                orange=(u<9 or (u<15 and (u-11)**2+(y-14)**2<25)) and y<20
                orange |= 17<=u<23 and y<=(12 if frame==1 else 13)
            elif row==1:
                orange=(x<17 and y<11) or (15<=y<=22 and x>=15)
            else:
                orange=y<12 or (x<16 and y<(17 if row==4 else 19)+frame)
            tile.putpixel((x,y),(ginger if orange else cream)[v])
    if side:
        if row==3:
            tile=tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        d=ImageDraw.Draw(tile)
        if sleeping:
            d.line((21,15,23,15),fill='#482338')
            d.line((26,15,27,15),fill='#482338')
            d.point((25,17),fill='#cb5a54')
        else:
            eye=13 if frame==1 else 14
            d.rectangle((23,eye,24,eye+1),fill='#342036')
            d.point((23,eye),fill='#673132')
            d.point((26,eye+1),fill='#df7061')
            d.line((12,15,12,16),fill='#a1412b')
            d.point((10,16),fill='#b64a2e')
        if row==3:
            tile=tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return tile

for row in range(5):
    for i in range(4 if row in [0,3,4] else 3):
        put(row,i,painted(row,i))

# Additional poses for both profiles: raised tail, relaxed tail, blink, meow.
for row in (0,3):
    for frame in range(4,8):
        tile=painted(row,1)
        if row==3:
            tile=tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        d=ImageDraw.Draw(tile)
        if frame in (4,5):
            d.rectangle((0,9,8,19),fill=(0,0,0,0))
            points=[(9,18),(7,17),(7,12),(5,11),(4,12)] if frame==4 else [(9,18),(6,18),(3,16),(2,14)]
            d.line(points,fill='#452537',width=3,joint='curve')
            d.line(points,fill='#e37338')
            d.point(points[-1],fill='#ffddad')
        if frame==6:
            d.line((23,14,25,14),fill='#452537')
            d.line((23,13,24,13),fill='#fff1cf')
        if frame==7:
            d.line((25,16,27,16),fill='#59283c')
            d.point((26,17),fill='#f87771')
        if row==3:
            tile=tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        put(row,frame,tile)
atlas.save(out/'kitten.png',optimize=True)
