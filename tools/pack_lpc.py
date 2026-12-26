"""Pack the two official generator downloads with Pillow, without a network dependency.

Open the two URLs in web/rain/lpc-credits.txt, download Spritesheet (PNG)
and Credits (TXT) for each. Name the pairs me.png/.txt and lin.png/.txt.
Run python tools/pack_lpc.py <directory containing the four downloads>.
"""
from pathlib import Path
import sys
from PIL import Image, ImageColor

SOURCE = Path(sys.argv[1])
OUT = Path(__file__).resolve().parents[1] / 'web' / 'rain'
GENERATOR = 'https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/#'
CAST = [
    ('me', '你 / Player', 'sex=male&body=Body_Color_light&head=Human_Male_light&hair=Curtains_black&clothes=Longsleeve_2_bluegray&legs=Cuffed_Pants_black&socks=Ankle_Socks_charcoal'),
    ('lin', '林夏 / Lin Xia', 'sex=female&body=Body_Color_light&head=Human_Female_light&hair=Bangs_bun_dark_brown&clothes=Longsleeve_2_orange&legs=Cuffed_Pants_maroon&socks=Ankle_Socks_white'),
]
CREDITS = """星期五，雨  /  角色美术
小猫 / Kitten — kitten.png
"[LPC] Cats and Dogs" by bluecarrot16, used under OGA-BY 3.0.
https://opengameart.org/content/lpc-cats-and-dogs
https://static.opengameart.org/OGA-BY-3.0.txt
Repacked, recolored with ginger patches, adjusted eyes, added tail, blink
and meow frames. 橘白花色、眼睛、摇尾、眨眼和叫声动作由本项目调整。

人物 / Human characters — lpc.png
Universal LPC Spritesheet Character Generator — Liberated Pixel Cup
https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/

lpc.png — 取自生成器导出的两套角色。选取并重排四向行走、待机、坐姿和伸手帧，
调整发色、服装、肤色及眼睛，加入眨眼、笑眼和发夹。仅适用于该角色图集。
Adapted from the generator exports: frame selection, repacking, palette changes,
blink/smile variants and hair clip. Generated credits below identify the source
layers by their walk filenames; their idle, sit and reach frames are used as well.

Licenses used (alternatives also listed in the original export):
  Body, head, clothes, trousers, socks: OGA-BY 3.0
  https://static.opengameart.org/OGA-BY-3.0.txt
  Curtains hair / Mandi Paugh, bluecarrot16: CC BY 3.0
  https://creativecommons.org/licenses/by/3.0/
  Bangs bun hair / bluecarrot16, ElizaWy: CC0
  https://creativecommons.org/publicdomain/zero/1.0/

"""
# Keep the original colour ramps but bring outlines into the violet shadows of this room.
PALETTE = {
    '000000':'191627','080a0a':'211e32','101414':'2d293f','1c2222':'36334a',
    '2a3034':'45405b','4a5057':'676078','11150b':'1d1a2a','22282a':'332f45',
    '0b2b28':'1e2034','2e403a':'29324c','315b49':'374764','557e85':'4d6585',
    '79979d':'8395aa','050100':'211626','160701':'301b2d','290e02':'452236',
    '421603':'602d39','5f1f04':'813843','792806':'a45648',
    'ef7e19':'ed8040','ffa749':'ffba69','d75b1a':'c95832','9c3f23':'873134',
    'f9d5ba':'ffd4ad','e4a47c':'f0a681','cc8665':'cf795e','99423c':'9c4d49',
    'ffffff':'fff3d5','e5e6c7':'e9c79d','57cee4':'553548','5686ae':'82483d',
    '2a3c49':'402839','271920':'281a2e'
}

def rgb(s):
    return ImageColor.getrgb('#'+s)+(255,)

swap={rgb(a):rgb(b) for a,b in PALETTE.items()}

def frame(source, row, column, female, emotion='normal'):
    x,y=column*64,row*64
    tile=source.crop((x,y,x+64,y+64))
    if not tile.getbbox():
        raise ValueError(f'Missing generator frame {row}:{column}')
    eyes=[(i,j) for j in range(64) for i in range(64) if tile.getpixel((i,j))==rgb('5686ae')]
    pixels=tile.load()
    for j in range(64):
        for i in range(64):
            pixels[i,j]=swap.get(pixels[i,j],pixels[i,j])
    for ex,ey in eyes:
        side=1 if ex<32 else -1
        if female and len(eyes)==1:
            for dx in range(3):
                tile.putpixel((ex+side*(6+dx),ey-5),rgb('ffb660'))
            tile.putpixel((ex+side*7,ey-3),rgb('ffd382'))
        if emotion=='normal':
            continue
        # Profile eyes have their pupil at the leading edge of the four-pixel eye.
        start=ex if ex<32 else ex-3
        if len(eyes)==2:
            start=ex-2 if ex<32 else ex-1
        for i in range(4):
            for j in (-1,0,1):
                pixels[start+i,ey+j]=rgb('ffd4ad')
            pixels[start+i,ey+int(emotion=='smile' and i in (0,3))]=rgb('502b38')
        if emotion=='smile':
            for i in (1,2):
                pixels[start+i,ey+2]=rgb('f48d74')
            if len(eyes)==1:
                pixels[ex-side,ey+3]=rgb('9c4d49')
                pixels[ex,ey+3]=rgb('9c4d49')
    return tile

# One row per compass direction N W S E. Runtime column mapping: night.js/drawPerson.
sheet=Image.new('RGBA',(18*64,8*64))
for actor,(key,name,settings) in enumerate(CAST):
    text=(SOURCE/(key+'.txt')).read_text()
    assert 'hair/' in text and 'torso/' in text and 'legs/' in text and 'socks/' in text
    CREDITS+=f'\n{name}\n{GENERATOR}{settings}\n\n{text}\n'
    src=Image.open(SOURCE/(key+'.png')).convert('RGBA')
    for direction in range(4):
        frames=[(8,j,'normal') for j in range(1,9)]
        frames.extend([(22,0,'normal'),(22,1,'normal'),(22,0,'blink'),(22,0,'smile'),
                       (30,0,'normal'),(30,1,'normal'),(30,1,'blink'),(30,1,'smile'),
                       (4,4,'normal'),(4,5,'normal')])
        for i,(row,j,emotion) in enumerate(frames):
            tile=frame(src,row+direction,j,actor,emotion)
            sheet.paste(tile,(i*64,(actor*4+direction)*64))

sheet.save(OUT/'lpc.png',optimize=True)
(OUT/'lpc-credits.txt').write_text(CREDITS,encoding='utf-8')
