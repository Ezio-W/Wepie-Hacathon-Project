"""Dawn, from the height of two fingertips. Requires Pillow and numpy."""
import paint_home as p
from paint_home import box, line, poly, oval, fade, glow, pick, r
from PIL import Image, ImageFilter


def tabletop():
    p.page()
    # The same window seen over the table rim.
    city = Image.open(p.OUT/'meeting.png').crop((213,35,417,119))
    p.im.paste(city.resize((640,242),Image.Resampling.NEAREST).filter(ImageFilter.GaussianBlur(1)),(0,-91))
    box('3c4f67',0,108,640,13)
    box('eeece3',0,109,640,3)
    fade('a8a9aa','5b6b83',0,115,640,185)
    for x in range(-130,660,224):
        poly('c4c1b9',x,115,x+180,115,x+67,299,x-113,299)
    for i in range(400):
        x,y=r(0,639),r(116,297)
        box(pick(['b4b3b3','9097a2','bbbfc1']),x,y,r(2,24),1)
    fade('6c7c8f','35405d',0,300,640,60)
    box('e3dbcb',0,298,640,4)
    box('a0b9c7',0,303,640,3)
    box('202c45',0,314,640,21)
    box('45536a',0,316,640,3)
    # Stationery in the corners, two ceramic cups.
    for x in [115,454]:
        oval('64657a',x+12,149,40,9)
        oval('606580',x+32,122,15,13)
        oval('e3e1dc',x+30,121,14,12)
        oval('969daa',x+32,122,9,7)
        poly('6e788c',x-28,102,x+28,102,x+24,148,x-21,148)
        poly('ded9c6',x-27,102,x+22,102,x+19,145,x-19,145)
        box('f5efda',x-16,105,6,37)
        oval('dddcca',x,144,20,5)
        oval('f8f3e8',x,102,28,7)
        oval('9c8879',x,103,23,4)
        oval('7d4d3e',x,105,19,2)
    # Weighted lamp base and fabric shade.
    oval('82737b',315,141,59,11)
    box('51516a',275,133,90,9)
    oval('51516a',320,141,45,7)
    oval('c1875d',320,133,45,10)
    oval('f5cd87',320,131,41,8)
    oval('a77150',320,129,17,5)
    box('6a4d4b',313,36,14,93)
    box('dfa75a',315,44,8,85)
    box('fff5ac',316,49,3,80)
    for y in range(70,114,3):box('886550',349,y,2,2)
    oval('bd8054',350,115,3,5)
    poly('975438',272,-2,368,-2,393,76,247,76)
    poly('ffbe63',275,-2,365,-2,390,74,250,74)
    for x in range(253,390,8):line('ffdb90',x,72,round(320+(x-320)*.64),0,w=3)
    oval('e68b42',320,76,73,7)
    oval('fff5b2',320,75,69,5)
    glow(320,79,120,59,[68,47,20])
    glow(320,184,138,99,[55,32,10])
    glow(320,193,51,44,[27,22,17])
    p.finish('table')


def hand(lin):
    # Index fingertip at (245, 60); mirrored at runtime for the other side.
    p.page(250,100)
    edge='472635'
    poly(edge,107,38,143,24,165,17,199,20,219,27,238,40,246,55,246,61,241,64,234,62,228,51,205,45,199,60,181,65,152,62,113,69)
    poly('b96252',110,39,145,25,165,19,199,22,217,29,236,41,244,55,244,60,238,61,230,49,201,42,196,58,153,60,113,67)
    poly('f6ad73',111,39,167,19,198,22,218,30,235,42,244,55,238,58,231,47,202,39,184,41,173,54,140,56,117,64)
    poly('ffce92',117,40,155,23,169,20,197,22,218,31,233,41,219,36,190,31,164,39,150,48,128,52)
    line('fff1bc',132,33,166,20,196,23,214,29,w=2)
    line('db805f',216,35,219,32,222,33)
    line('ffe7ad',235,45,240,53,w=2)
    # Curled fingers. Creases and nails on the light-facing knuckles.
    for i in range(3):
        x,y=201-16*i,35+i*6
        poly('8f4140',x-10,y+3,x,y-3,x+12,y+1,x+20,y+17,x+18,y+26,x+10,y+28,x+3,y+25,x+4,y+18,x-5,y+13)
        poly('db805d',x-10,y+3,x,y-2,x+11,y+2,x+18,y+17,x+16,y+24,x+10,y+25,x+5,y+23,x+7,y+16,x-4,y+12)
        poly('f9b77b',x-10,y+3,x,y-2,x+10,y+2,x+15,y+14,x+9,y+16,x+3,y+9,x-8,y+9)
        line('ffdb95',x-6,y+1,x+1,y-1,x+9,y+3,w=2)
        line('f5a679',x+11,y+19,x+10,y+23,w=3)
    poly('c47052',131,49,157,40,178,48,185,59,180,67,170,69,158,60,134,64)
    poly('ffc384',135,47,156,39,176,48,182,58,178,64,169,65,158,54,136,56)
    line('ffe5ac',164,46,175,51,178,55,w=2)
    sleeve=['51293a','934439','c6713c','ee9e4e','ffcf7a','fff1b0'] if lin else ['19243f','283753','2d4964','3e6480','5e91a5','9ac5c8']
    a,b,c,d,e,f=sleeve
    poly(a,0,3,98,11,112,18,132,16,147,27,151,55,143,76,120,82,111,91,0,98)
    poly(c,0,6,97,14,110,20,132,18,145,28,148,53,141,73,115,80,103,88,0,95)
    poly(d,0,9,96,14,106,19,119,46,92,32,100,47,83,63,0,71)
    poly(e,0,8,98,15,103,20,73,20,88,24,50,34,0,27)
    poly(b,0,73,76,69,93,55,85,75,105,72,116,80,99,87,0,95)
    poly(b,106,20,125,19,138,56,130,77,111,81,116,54)
    poly(d,110,22,132,18,144,27,147,53,138,69,119,72,122,54)
    poly(e,110,22,131,19,141,28,144,45,121,46)
    for x in range(114,138,5):
        line(c,x,23,x+10,52,x+7,68,w=2)
        line(f,x,23,x+5,37,w=1)
    line(f,4,7,95,14,104,19,w=2)
    return p.im


if __name__=='__main__':
    tabletop()
    sheet=Image.new('RGBA',(250,200))
    for i in range(2):sheet.paste(hand(i),(0,100*i))
    sheet.save(p.OUT/'sleeves.png')
