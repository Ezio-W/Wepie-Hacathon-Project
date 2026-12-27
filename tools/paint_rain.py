"""Rebuild the original Friday apartment layers and character atlas (Pillow, numpy)."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageColor
import random,math
import numpy as np
out=Path(__file__).resolve().parents[1]/'web/rain'
random.seed(2092)
ri=random.randint
pick=random.choice
W,H=640,360
def new(w=W,h=H):
    global im,d
    im=Image.new('RGBA',(w,h))
    d=ImageDraw.Draw(im)
def col(c):
    if isinstance(c,str):return '#'+c
    return c
def R(c,x,y,w,h):
    if w>0 and h>0:d.rectangle((int(x),int(y),int(x+w-1),int(y+h-1)),fill=col(c))
def L(c,*xy,w=1):d.line(list(xy),fill=col(c),width=w)
def P(c,*xy):d.polygon(list(xy),fill=col(c))
def E(c,x,y,a,b):d.ellipse((int(x-a),int(y-b),int(x+a),int(y+b)),fill=col(c))
def B(c,x,y,w,h,s=2):d.rounded_rectangle((x,y,x+w-1,y+h-1),radius=s,fill=col(c))
def pal(c):return np.array(ImageColor.getrgb(col(c)))
def tint(c,z):return tuple(np.clip(pal(c)*z,0,255).astype(int))
def G(x,y,w,h,a,b,vert=True):
    n=h if vert else w
    for i in range(n):
        c=tuple((pal(a)+(pal(b)-pal(a))*i/n).astype(int))
        if vert:R(c,x,y+i,w,1)
        else:R(c,x+i,y,1,h)
def lights(lamps,noise=0):
    global im,d
    a=np.array(im).astype(float)
    h,w=a.shape[:2];Y,X=np.ogrid[:h,:w]
    for x,y,r,s,c in lamps:
        a[:,:,:3]+=np.exp(-((X-x)/r)**2-((Y-y)/s)**2)[:,:,None]*np.array(c)
    if noise:a[:,:,:3]+=np.random.default_rng(63).normal(0,noise,(h,w,1))
    im=Image.fromarray(np.clip(a,0,255).astype('uint8'));d=ImageDraw.Draw(im)
def save(n):im.save(out/(n+'.png'),optimize=True)
ink='1c192b'
new()
G(0,0,W,165,'1a214b','77c7ed')
for i in range(90):
    x,y=ri(105,521),ri(0,64)
    R(pick(['4861a0','3c538e','596fa6']),x,y,ri(4,54),1)
# Mist along the river behind three rows of apartment blocks.
for depth,(c,edge) in enumerate([('455c99','596fb3'),('303e79','4b62a0'),('192452','353d72')]):
    x=104
    while x<543:
        w=ri(9,23)+depth*6
        y=ri(20,74)+depth*22
        R(c,x,y,w,174-y)
        R(edge,x,y,2,172-y)
        R(c,x+4,y-ri(2,6),w-8,7)
        R(edge,x+2,y+1,w-4,1)
        if ri(0,1):
            L(c,x+5,y,x+5,y-13)
            R('ffa4b7',x+5,y-13,1,2)
        stride=ri(4,7)
        for h in range(y+5,162,stride):
            if ri(0,1):R(tint(c,.87),x+2,h,w-3,2)
            for a in range(x+3,x+w-2,4):
                if ri(0,3):R(pick([edge,edge,'5da5d0','93e4fd','bebaea','ffa6bd','ffe6ae']),a,h,ri(1,3),ri(1,2))
        x+=w+ri(-5,8)
# Landmark: a stepped tower with a cyan service spine, rooftop aerial.
for x,y,w in [(212,39,31),(359,24,38),(457,49,26),(156,13,34),(276,65,27)]:
    R('283463',x,y,w,122-y);R('141f46',x+w-9,y,9,118-y)
    R('182249',x+5,y-6,w-9,6);R('28325d',x+11,y-10,6,5)
    L('19234a',x+13,y-8,x+13,y-24);R('ff788e',x+12,y-24,2,2)
    for j in range(y+3,120,5):
        R('182249',x+2,j,w-5,3)
        for i in range(x+2,x+w-10,4):
            if ri(0,2):R(pick(['55afd4','4b689f','9df1ff','ffd9ac']),i,j,3,2)
    R('4bccf0',x+w-8,y+1,1,107-y);R('63b8e8',x,y,w,1)
    R('d370a6',x+w-4,y+7,2,13)
for x,y in [(221,55),(396,76),(313,79)]:
    R('202451',x,y,9,30);R('ed6ba0',x+1,y+1,7,28)
    for i in range(y+3,y+28,6):
        R('ffe3de',x+2,i,5,1);R('ffbcc3',x+4,i-1,1,5);R('ffe3de',x+2,i+2,4,1)
for j in range(4):
    for x in range(130,505):
        y=round(18+5*j+.0009*(x-300)**2*-1)
        R('161e44',x,y,1,1)
R('152246',111,119,440,4);R('34446b',113,118,445,1)
R('17234c',109,125,442,3)
for x in range(127,535,69):
    R('162048',x,121,7,45)
    L('162048',x,133,x-16,121,w=3)
for x in range(140,540,8):R('e594a1',x,120,2,1)
lights([(290,81,96,62,[15,36,56]),(221,68,9,20,[58,0,23]),(395,89,9,22,[70,5,31]),(325,135,139,17,[43,39,45])],2)
im=im.crop((128,0,529,168));save('city')

def books(x,y,w):
    while w>=3:
        b=ri(3,6);h=ri(10,22)
        c=pick(['a16d5d','5f414b','b18869','78555c','32455b','b05043','506660','ab8353'])
        R(c,x,y-h,b,h);R(tint(c,.6),x,y-h,1,h);R(tint(c,1.36),x+1,y-h,b-1,1)
        R(tint(c,1.4),x+1,y-h+3,b-1,ri(1,2));R(tint(c,.65),x,y-3,b,1)
        x+=b;w-=b
def stack(x,y,w=20,n=3):
    for i in range(n):
        l=x+ri(-3,3);c=pick(['98714f','81454a','546268','583c49'])
        R(c,l,y-i*4-4,w,4);R('d1a373',l+2,y-i*4-3,w-3,2)
def mug(x,y,c='af7970',scale=1):
    B(c,x+6,y-6,6,5);R('4c3543',x+8,y-5,3,3);B(c,x,y-7,8,8);R('ffdbab',x,y-7,8,1);R(tint(c,.65),x+6,y-6,2,6);R(tint(c,1.3),x+1,y-5,1,4)
def leaf(x,y,u,v,c,s):
    length=max(1,math.hypot(u-x,v-y));dx=round(s*(y-v)/length);dy=round(s*(u-x)/length)
    a=(u+x)//2;b=(y+v)//2
    P(c,x,y,a+dx,b+dy,u,v,a-dx,b-dy)
    P(tint(c,1.42),x,y,a+dx,b+dy,u,v)
    L(tint(c,.69),x,y,a,b)
def plant(x,y,n=1,pot='ae6447',dark=False):
    w=int(11*n);h=int(14*n)
    for j in range(int(n*16)):
        u=x+ri(-w*2,w*2);v=y-h-ri(5,h*2+5)
        c=pick(['29483e','275553','436451','567452','2e5148']) if not dark else pick(['151f30','1d2d38','192332'])
        L(c,x,y-h,u,v)
        leaf(u,v,u+(ri(4,12) if u>x else -ri(4,12)),v-ri(-3,10),c,round(n*3))
        leaf(u,v,u+ri(-10,10),v+ri(4,10),c,round(n*3))
    P(pot,x-w,y-h,x+w,y-h,x+w-3,y,x-w+3,y)
    P(tint(pot,.66),x+2,y-h,x+w,y-h,x+w-3,y,x,y)
    R(tint(pot,.58),x-w-1,y-h,w*2+2,4);R(tint(pot,1.35),x-w-1,y-h,w*2+2,1)
def photo(x,y,w=13,h=15):
    R('382435',x+1,y+1,w,h);R('dec1a0',x,y,w,h);R('526182',x+1,y+1,w-2,h-4)
    E('ffd18e',x+w-4,y+4,1,1)
    P('a26358',x+1,y+h-4,x+w//2,y+4,x+w-2,y+h-4)
    if x%3:
        for z in ([3,7] if x%2 else [4]):
            B('292138',x+z,y+5,4,6)
            R('ffcc94',x+z+1,y+6,2,2)
    R('895043',x+w//2,y-2,2,4)
def handle(x,y):
    R('372531',x,y,6,9);R('de9762',x-6,y+2,10,2);R('ffda94',x-5,y+2,8,1)
def pillow(x,y,c,light,shade):
    P(ink,x-4,y-15,x+16,y-19,x+24,y+6,x+6,y+11)
    P(c,x-3,y-14,x+15,y-18,x+23,y+5,x+6,y+10)
    P(shade,x-1,y-10,x+8,y+3,x+17,y+5,x+22,y+5,x+6,y+9)
    L(light,x-3,y-14,x+14,y-18,x+17,y-10)
    L(shade,x+3,y-7,x+9,y-4,x+6,y-7)
new()
# Interior shell
G(0,0,640,204,'382433','905740')
for x in range(0,640,34):
    R('4b3036',x,0,1,202);R('785043',x+1,0,1,201)
for y in [25,186,199]:R('382433',0,y,640,5);R('945c44',0,y,640,1)
# Wood floor, staggered seams and amber grain
G(0,201,640,159,'53333a','301f33')
for y in range(202,360,10):
    x=-ri(12,134)
    while x<640:
        w=ri(58,134);c=pick(['704039','84493f','724036','76433d','7e483c'])
        R(c,x,y,w-1,9)
        R(tint(c,1.22),x,y,w-1,1)
        for j in range(16):R(tint(c,pick([.85,.95,1.12])),ri(x,x+w-10),ri(y+1,y+8),ri(2,14),1)
        x+=w
# Water-light reflections
for i in range(140):
    x=ri(149,455);y=ri(218,320)
    R(pick(['966161','ad6d53','a25948']),x,y,ri(2,24),1)
# apartment door
R('301f2a',18,36,87,169);R('9e6142',21,39,81,165);R('37212e',23,41,77,163)
G(26,44,71,158,'583039','884336')
for y,h in [(52,78),(137,55)]:
    R('35202b',32,y,59,h);R('a85e3b',33,y+1,58,h-1);R('653436',35,y+3,54,h-5)
R('271f2a',53,63,17,8);R('be8154',55,65,5,4);R('d69760',62,65,6,4)
E('281b27',62,97,3,3);E('d68a4f',62,97,1,1)
handle(90,126);R('ffad59',28,202,68,1)
# Plaid entry mat, shoes
R('452938',16,207,89,16);R('97513d',18,208,84,13)
for x in range(21,100,5):R('b47145',x,209,2,11)
for x in [41,55,80,91]:
    E('342635',x,217,6,3);B('ba6a53' if x>60 else '555367',x-5,209,10,8)
    R('ddb489',x-4,216,8,1)
# Coat rack, scarf and bag
R('2d2130',109,72,49,6);R('ae6844',109,71,49,3)
for x in [114,126,144]:R('ffba73',x,74,2,7)
P('242435',109,90,115,80,120,81,131,92,134,143,128,145,130,165,109,161,106,138,103,141)
P('38445a',110,91,116,81,121,87,125,102,122,158,109,156)
P('4b5964',109,90,116,82,112,104,110,135,104,137)
P('a9553c',119,86,126,78,133,85,131,120,125,123,122,99)
L('ffb866',125,82,129,88,128,117)
L('d29058',137,106,145,81,152,105,w=2)
B('402c35',129,104,25,29);B('c78854',130,105,23,26);R('e7ae6c',130,106,23,4)
R('8d493b',139,109,5,8)
# Window
R('151628',151,0,350,185);R('00000000',159,0,332,169)
for x in [160,245,332,422,483]:
    R('1c1b2c',x,0,7,173);R('725058',x,0,1,173);R('375179',x+6,0,1,173)
for y in [36,132]:
    R('18192c',157,y,337,5);R('526187',157,y+4,337,1)
R('a3604b',149,168,346,5);R('eca973',147,168,349,1)
for x in [249,340,431]:R('4e3440',x,87,3,13);R('ffb76f',x+1,88,1,11)
# velvet curtains with narrow reflected edges
for i in range(2):
    def X(a):return 647-a if i else a
    for a,b,c in [(146,195,'422638'),(150,177,'714040'),(156,166,'a14e3c'),(166,161,'69363c'),(171,157,'452939'),(180,164,'593243'),(186,167,'372840'),(192,168,'563347')]:
        P(c,X(a),0,X(a+9),0,X(b+7),109,X(b+17),183,X(b-4),186,X(b),110)
        L(tint(c,1.35),X(a),0,X(b),105,X(b+8),180)
    R('af603e',X(168)-12,105,24,6);R('ffb963',X(168)-12,105,24,1)
# Pinned photos
for x in range(185,330):
    y=round(19-17*((x-255)/74)**2)
    R('37233d',x,y,1,1)
for x in [196,215,236,259,284,305]:
    y=round(19-17*((x-255)/74)**2)
    photo(x,y)
# wool rug
P('452737',159,227,414,227,455,322,109,322)
P('9b503e',159,227,414,227,454,318,111,318)
for a,c in [(2,'c58351'),(5,'583443'),(9,'d39355'),(12,'703746'),(16,'5b3543')]:
    P(c,159+a,227+a,414-a,227+a,454-a*2,318-a,111+a*2,318-a)
for x in range(137,434,14):
    for y in [233,311]:
        if y==233 and not 162<x<410:continue
        P('d6965e',x,y-3,x+5,y,x,y+3,x-5,y);R('903d40',x-1,y-1,3,3)
for y in range(251,303,11):
    for x in range(166,410,16):
        if (x+y)%2:x+=8
        L('895046',x-3,y,x,y-2,x+3,y,x,y+2,x-3,y)
for x in range(112,452,3):R('c8906d',x,319,1,ri(2,5))
# sofa
E('382131',309,221,105,13)
for x in [223,383]:R('302030',x,215,9,12);R('99563b',x+1,219,3,7)
B('201e31',214,139,185,81,10);B('364251',216,141,181,76,9)
for x in [224,276,328]:
    B('182638',x,142,56,54,6);B('43656a',x+1,142,54,49,6)
    B('58807b',x+3,143,51,37,5);R('78a199',x+7,143,42,1)
    P('355664',x+2,161,x+7,179,x+47,181,x+52,159,x+51,190,x+4,190)
    L('74948c',x+5,150,x+7,147,x+13,147)
    R('395358',x+25,164,4,3);R('95a68c',x+25,167,3,1)
for x in [228,306]:
    B('162339',x,185,79,24,4);B('577c78',x+1,185,77,20,4)
    B('78988b',x+2,186,74,11,3);R('acb49b',x+3,195,71,1)
R('22354b',222,207,165,10);R('3d5559',223,208,165,3)
for x in [212,381]:
    B('162033',x,170,20,50,5);B('3d6263',x+1,170,17,47,4);B('74968a',x+1,171,17,13,4)
    R('b3ba90',x+3,172,12,1);R('273f50',x+13,186,5,31)
pillow(228,180,'b5533c','ffb260','893839');pillow(250,179,'e1aa66','ffdf94','bf7143')
pillow(351,179,'875462','db7981','50324b')
# Separate prop so the same throw can be carried over to the cat.
base=im.copy()
new()
P('532c40',315,185,340,164,361,183,355,218,346,222,315,218)
P('be6853',310,186,331,169,346,172,354,187,350,220,316,218,321,195)
P('99404a',321,195,332,178,327,202,325,217,316,218)
P('e39664',330,180,346,173,350,195,337,217,337,196)
for y in [201,205,214]:L('f3b878',319,y,331,y+2,347,y-1)
for x in range(318,351,4):R('ed9f67',x,219,1,3)
im.crop((306,159,364,226)).save(out/'quilt.png')
im=base;d=ImageDraw.Draw(im)
# Side table, glow lamp
R('221728',184,166,34,6);R('ae6840',183,163,35,4);R('ffbf68',183,163,35,1)
for x in [187,210]:R('372232',x,170,5,47)
R('b0794e',199,109,3,54);E('613745',200,161,10,2)
P('c36432',187,91,214,91,224,121,176,121)
P('ffb442',188,92,213,92,221,119,179,119)
for x in range(188,215,4):L('e28432',x,92,x+(x-201)//2,119)
R('ffe49c',178,118,45,3);R('ffecae',187,120,27,2)
L('ffa448',216,120,216,137);E('ffd883',216,137,1,2)
plant(162,212,1.27,'ab5737');mug(185,163,'cb6943')
# Stereo, books and trailing plants
R('201827',402,164,80,57);R('965241',405,167,74,51);R('3c2533',407,170,70,44)
books(409,194,31);stack(450,193,23,4);books(432,214,37);stack(409,214,19)
R('8e5338',404,193,74,3);R('c97942',405,193,74,1);R('7d4536',441,169,3,23)
R('b76c45',401,161,82,6);R('ffb267',403,161,78,1)
R('281c30',413,142,40,19);R('ab6546',415,144,36,14);R('231829',418,147,20,7)
for x in range(419,437,3):R('ffb070',x,148,1,4)
E('432738',444,151,4,4);E('ceb07f',444,151,2,2)
R('d99159',418,139,28,3);E('262336',431,138,14,2);E('ad6054',431,138,4,1)
plant(466,161,.94);plant(456,220,.66,'aa6741')
for x in [451,477,488]:
    for j in range(ri(6,15)):
        a=x+int(math.sin(j*.9)*3);b=j*6
        L('38303c',x,0,a,b)
        leaf(a,b,a+pick([-8,8]),b+6,pick(['3b584c','273947']),3)
# kitchen
R('332333',497,0,144,206)
R('895143',498,22,142,17)
books(505,26,46)
for x in [558,575,590,605]:B('ab6748',x,13,12,12);R('d3a968',x,11,12,3)
R('c47c4e',498,25,142,5)
for y in range(43,163,10):
    for x in range(551+(y%4)*4,645,18):R(pick(['644448','774f45','61444b']),x,y,17,9)
R('422736',565,144,75,65);R('9c5540',567,150,72,55)
for x in [570,608]:
    R('5d3235',x,153,34,51);R('82463d',x+1,154,32,48);R('d1905d',x+9,157,14,2)
R('d19863',564,141,76,6)
R('ffcc90',564,141,76,1)
for x in [580,614]:
    R('331e2a',x,57,27,28);R('9a5338',x+1,58,25,25);R('c38550',x+7,76,13,2)
R('ffcb6b',576,86,64,3)
B('513042',582,124,23,15);B('c88b50',584,122,19,17)
L('332331',584,128,576,126,576,134,585,136,w=2)
R('bb794a',587,119,13,4);R('e9ab6b',590,122,2,15)
mug(614,139,'b05943')
R('352030',502,47,73,169);B('523445',504,49,68,165,5)
for y,h in [(51,102),(155,54)]:
    B('e5b18c',505,y,62,h,4);R('b98677',563,y+4,5,h-5)
    R('f6ca94',506,y+3,1,h-7);R('78424b',510,y+9,4,24);R('ffdc9f',510,y+8,2,24)
photo(519,72,19,18);photo(539,98,16,21)
R('eed6a2',517,116,15,18)
for y in [121,125,129]:R('a47667',520,y,ri(6,10),1)
for x,y,c in [(519,116,'c44935'),(547,65,'635793'),(553,82,'4d7870'),(530,99,'c95538')]:E(c,x,y,3,3);R('ffde93',x,y-2,2,1)
plant(554,51,.54);stack(515,51,22,3)
# To-do notes, the loose mouse toy and a paper bag left next to the bench
R('e5be77',38,86,11,12);R('ffb96d',40,84,6,4)
L('ab6542',40,90,46,90);L('a96a48',40,93,43,93)
E('39212d',144,225,16,3);B('803d30',130,209,26,16)
R('ae6642',131,210,15,14);L('ca9567',136,211,136,204,142,204,142,211)
L('693939',142,211,142,205,148,205,148,211)
P('668a45',142,210,139,201,143,203,144,198,147,202,154,197,148,210)
R('c37d42',131,210,21,1)
# glowing reflections of the lamp on polished boards
for i in range(55):
    y=ri(216,310);x=ri(146,223)
    R(pick(['b4794e','b06140','d68a50']),x,y,ri(2,18),1) if x<148-(y-230)*.46 or y<223 else None
for x,y in [(429,33),(340,58),(191,41),(272,55)]:
    L('434064',x-2,y,x+2,y);L('434064',x,y-2,x,y+2)
    R('d5fdff',x,y,1,1)
for x in [79,52,32,91]:
    R('b07b5b',x,136+(x%5),1,ri(2,8))
for x in [282,300,317,333,349,366]:
    E('2e493f',x,168,1,1)
# The unlit room needs a real shade, without the baked amber spill.
lit=im
im=lit.copy();d=ImageDraw.Draw(im)
P('30263d',187,91,214,91,224,121,176,121)
P('756283',188,92,213,92,221,119,179,119)
for x in range(188,215,4):L('534861',x,92,x+(x-201)//2,119)
R('9a91ae',178,118,45,2);R('5c4965',187,120,27,2)
L('76536a',216,120,216,137);E('ae8b80',216,137,1,2)
lights([(302,130,106,112,[0,13,39]),(318,250,137,57,[-4,7,25]),
        (541,91,88,129,[-22,-9,0]),(130,170,70,98,[-18,-6,5])],2.4)
save('unlit')
im=lit;d=ImageDraw.Draw(im)
# light reflected off floor, soft pools around lamps
lights([(202,113,83,88,[55,21,0]),(201,110,29,28,[87,60,23]),(202,122,11,9,[80,110,60]),(230,230,96,60,[34,14,0]),(306,156,99,45,[0,9,25]),(89,124,96,120,[-19,-9,0]),(585,106,51,52,[65,29,2]),(610,87,37,8,[84,43,0]),(322,345,314,52,[-28,-12,-3]),(332,255,86,45,[21,4,3])],2.4)
# A warm cone spills past the seat; leave cool shadows around the frame.
z=np.array(im).astype(float)
Y,X=np.ogrid[:H,:W]
edge=((X-310)/343)**4 + .53*((Y-181)/180)**4
cone=np.exp(-((X-200)/(24+.38*np.maximum(0,Y-115)))**4)*np.exp(-((Y-157)/82)**2)*(Y>119)
z[:,:,:3]=z[:,:,:3]*np.maximum(.48,1-.53*edge[:,:,None])+cone[:,:,None]*[44,25,7]+np.clip(edge[:,:,None],0,1)*[1,1,10]
im=Image.fromarray(np.clip(z,0,255).astype('uint8'));d=ImageDraw.Draw(im)
lights([(199,119,57,49,[21,8,-5]),(550,138,58,91,[-18,-10,3]),(270,307,131,32,[14,9,1]),(300,223,80,11,[-19,-12,-8])])
save('room')
# Near objects, drawn after the actors
new()
E('251b2b',492,342,81,19)
for x in [428,541]:R('281924',x,303,8,39);R('603338',x+1,311,2,29)
B('211928',412,286,150,34,13);B('56303a',413,281,149,31,10)
B('b57249',414,278,147,28,10)
for i in range(70):R(pick(['a16347','ae6846','ce8054']),ri(421,539),ri(281,303),ri(2,16),1)
R('f8b568',421,279,130,1)
stack(432,287,26,3);mug(478,294,'648492')
mug(504,283,'cc6c43')
R('392334',514,294,18,4);R('b6785e',517,295,9,1)
P('edbd83',458,284,470,286,466,300,449,298);L('ad6950',457,289,466,290)
B('291c2a',528,262,18,28);B('c57445',529,262,16,25);R('ffdc92',529,262,16,4);R('ba543b',533,261,8,4)
plant(604,357,2.23,'3b2832',True);plant(631,361,1.8,'3b2832',True)
plant(40,372,2.3,'472934',True);plant(3,351,1.65,'422d39',True)
for i in range(18):
    x=ri(64,151);y=ri(338,384)
    leaf(x,y,x+ri(-25,25),y-ri(10,29),'192032',7)
lights([(330,373,330,52,[-23,-13,-5])],1.35)
save('near')

# Sprite sheet. Each frame is 80×104 with the ground at (40,100); faces right.
atlas=Image.new('RGBA',(640,520))
def put(i):
    atlas.alpha_composite(im,(i%8*80,i//8*104))
outline='23192c';hair='382138';lock='573046';skin='ffd4a5';peach='e4896b'
def head(x,y,girl,blink,grin,back):
    def q(c,*coords):
        P(c,*[a+(x if i%2==0 else y) for i,a in enumerate(coords)])
    def box(c,a,b,w,h):R(c,x+a,y+b,w,h)
    # Hair and silhouette
    if girl:
        q(outline,-14,-3,-13,-10,-6,-15,4,-16,12,-12,16,-6,16,8,18,19,12,23,-15,24,-21,17,-17,9)
        q(hair,-13,-3,-12,-10,-6,-14,4,-15,11,-11,15,-5,15,10,17,19,10,22,-14,23,-19,16,-16,9)
        q(lock,-14,1,-12,-10,-2,-14,9,-11,0,-9,-8,-1,-11,11,-6,18,-14,21,-17,17,-14,13)
        q('803e4a',-13,-4,-9,-11,-3,-13,-6,-7,-12,0)
        L('e5754f',x-13,y-4,x-10,y-11,x-4,y-14,x+4,y-15)
        q('8a4b50',-18,16,-14,12,-13,6,-11,12,-13,16)
        L('ad5551',x-15,y+7,x-15,y+12,x-19,y+17)
        q(outline,-8,-12,-13,-15,-12,-22,-7,-25,1,-24,5,-20,4,-14)
        q(lock,-8,-13,-12,-16,-11,-21,-7,-24,1,-23,4,-20,3,-15)
        q('865055',-11,-17,-10,-21,-6,-23,0,-22,-5,-21)
        L('ba725e',x-12,y-18,x-10,y-21,x-6,y-24)
        q('b5413d',-10,-16,-3,-18,4,-16,3,-14,-5,-15)
        box('ffbf62',-9,-16,5,1);box('f7834c',-5,-17,7,1)
        L('9c5050',x+10,y-11,x+14,y-13,x+16,y-10)
    else:
        q('181729',-14,6,-16,-2,-13,-11,-8,-15,-1,-14,-4,-18,5,-15,13,-13,17,-8,15,-8,18,0,15,4,8,12,-11,14)
        q('292137',-14,-2,-11,-11,-3,-14,9,-13,14,-8,16,-2,9,5,-9,13)
        q('45344a',-14,-6,-9,-13,-1,-13,0,-16,8,-13,14,-9,7,-10,4,-7,1,-10,-9,-4,-8,-8)
        L('787094',x-13,y-8,x-9,y-13,x-4,y-14)
    if back:return
    q(outline,-6,-4,11,-7,15,0,15,5,13,10,8,14,1,14,-8,9)
    q(peach,-6,-4,11,-6,14,0,14,7,10,12,6,13,-1,11,-8,7)
    q(skin,-3,-3,11,-4,14,2,14,6,10,11,4,12,-2,9)
    E(peach,x-6,y+5,3,3);box('ffbd8a',-7,4,2,2)
    q(hair if girl else '261f33',-9,4,-8,-7,4,-12,11,-9,15,-5,16,0,12,-1,9,-5,10,-1,6,-2,4,-6,2,-2,-2,0,-2,7,-5,3)
    if girl:
        q(lock,-7,-3,0,-10,7,-10,11,-7,5,-9,0,-6,-2,-4)
        box('ffcc71',-10,-3,6,1);box('fa9862',-9,-1,4,1)
        box('ffcc71',-7,8,2,3)
        L('884348',x+12,y-9,x+15,y-6,x+15,y-2)
    else:
        q('39324a',-8,-7,1,-13,13,-9,8,-9,6,-5,4,-8,0,-5,-4,-4)
    for a in [1,10]:
        box('915047',a,0,3,1)
        if blink or grin:
            box('4f2933',a,4,3,1)
            if grin:box('4f2933',a+1,3,2,1)
        else:
            box('432233',a,3,3,1);box('432436',a+1,4,2,3)
            box('fffbe1',a+1,4,1,1)
    box('f39878',0,7,4,1);box('f69570',11,7,3,1)
    if girl:box('86383c',1,8,1,1)
    if grin:
        box('983544',6,9,4,2);box('fead81',7,10,2,1)
    else:box('a55c50',7,10,2,1)
def human(girl,i):
    new(80,104)
    sit=i in [3,4,5,6,7,14,15]
    walk=i in [8,9,10,11,12,13]
    step=[0,1,2,1,0,-1][i-8] if walk else 0
    bounce=1 if walk and step in (0,2) else 0
    y=(56 if girl else 61) if sit else (32 if girl else 27)+bounce
    x=(43 if i in [4,6] else 41) if sit else 40
    trouser='613548' if girl else '25233a'
    soft='93515a' if girl else '38374c'
    shade,mid,light,rim=('a14433','d26a3c','f29850','ffca75') if girl else ('223045','35435c','536078','78859a')
    if sit:
        B(outline,15,87,41,13,5);B(soft,17,88,35,10,5)
        B(outline,28,79,32,18,7);B(trouser,29,80,30,16,7)
        R(soft,35,86,21,3);R('efb887',13,92,7,6)
        R('ab6c5c',14,97,9,2)
    else:
        for k,dx in enumerate(([11,-11],[5,-4],[-10,10],[-4,4],[11,-11],[6,-4])[i-8] if walk else [7,-8]):
            a=39+dx;z=98-(3 if walk and k==0 and i in [9,10,13] else 0)
            P(outline,27,y+31,52,y+31,a+6,z-5,a-6,z-5)
            P(trouser,29,y+36,49,y+35,a+5,z-6,a-5,z-6)
            L(soft,30+k*7,y+39,a-4,z-8,w=2)
            B(outline,a-6,z-7,17,9,3)
            B('e7ae7b' if girl else 'ac8981',a-5,z-6,15,7,3)
            R('f7ce99',a-5,z-1,15,2);R('82464c',a-4,z-5,7,3)
    # Soft oversized clothes with folds and hand-knitted ribs
    B(outline,25,y+11,31,32 if girl else 34,8)
    B(mid,26,y+12,29,29 if girl else 32,7)
    P(shade,27,y+19,33,y+27,49,y+33,54,y+40,26,y+40)
    P(light,33,y+13,50,y+13,53,y+22,51,y+32,43,y+30)
    L(rim,34,y+14,46,y+14,51,y+17)
    if girl:
        R('923a3c',27,y+37,27,5)
        for n in range(28,54,3):R(mid,n,y+38,2,3)
        L('e88e4a',36,y+31,44,y+34,51,y+35)
        R('fed89b',47,y+22,4,3);R('a24334',48,y+23,3,2)
    else:
        R('2a2639',27,y+41,26,3);L('192034',49,y+17,50,y+39)
        L('8598a3',45,y+18,45,y+26)
        P('4d5770',24,y+10,30,y+7,48,y+9,39,y+20,25,y+18)
        L('8694a7',25,y+11,29,y+9,38,y+9)
        P('263247',26,y+19,33,y+26,26,y+32)
    start=(33,y+18)
    end=(61,90 if i in [4,6,14] else 85) if sit else (35+step*4,y+37)
    if i==2:end=(60,y+18)
    for w,c in [(15,outline),(13,shade),(10,mid)]:
        L(c,*start,*end,w=w)
        for pt in (start,end):E(c,*pt,w//2,w//2)
    L(light,start[0]-4,start[1]-2,end[0]-3,end[1]-1,w=3)
    L(rim,start[0]-6,start[1]-2,start[0]-5,start[1]+5)
    if sit or i==2:
        B(peach,end[0]+5,end[1]-2,8,6);B(skin,end[0]+5,end[1]-3,8,5)
        R(light,end[0]+2,end[1]-5,3,10)
    else:
        B(peach,end[0]-3,end[1]+5,7,6);R(skin,end[0]-2,end[1]+6,4,4)
        R(light,end[0]-5,end[1]+2,11,2)
    if girl and sit:
        R('793243',26,94,26,3);R('b95337',26,93,24,2)
        L('ffbe6b',27,95,37,95)
    head(x,y,girl,i in [1,5],i in [2,6,7],i==15)
    put(i+16*girl)
for g in [False,True]:
    for i in range(16):human(g,i)
for i in range(6):
    new(80,104)
    # A little piebald cat with one marmalade ear.
    c='f9d8ab';a='be5f3c';k='392135'
    if i==4:
        E(k,40,92,18,9);E(c,40,92,17,8)
        E(a,34,90,9,6)
        B(c,42,85,16,12)
        P(k,43,87,45,80,50,86,57,80,58,90)
        P(c,44,89,45,82,50,87,56,82,57,91)
        L(k,44,91,46,92,48,91);L(k,52,91,54,92,56,91);R('bb6850',49,94,2,1)
        P(a,43,87,46,82,50,88)
        L(k,29,95,41,98,49,97,w=3);put(i+32);continue
    yy=89 if i in [1,2] else 86
    tail=[23,90,18,90,17,83,20,80] if i in [0,1,5] else [26,92,15,94,12,90]
    L(k,*tail,w=5);L(a,*tail,w=3)
    E(k,37,92,14,7);E(c,37,92,13,6);E(a,30,91,6,4)
    for x in ([27,51] if i==1 else [32,45]):B(k,x-2,95,6,6);R(c,x-1,95,5,5)
    B(k,36,yy-8,21,16,5);B(c,37,yy-7,19,14,4)
    P(k,36,yy,36,yy-13,43,yy-8,50,yy-8,56,yy-13,56,yy)
    P(c,37,yy,37,yy-11,44,yy-6,51,yy-6,55,yy-11,55,yy);R(c,41,yy-7,12,5)
    P(a,37,yy+2,37,yy-11,44,yy-6,44,yy-3)
    for x in [43,52]:R(k,x,yy-1,2,1 if i==5 else 3)
    R('8c443b',48,yy+2,2,1)
    if i==3:R('ae554c',48,yy+4,2,2)
    put(32+i)
for i in range(2):
    new(80,104)
    P('4c2930',12,76,21,69,62,69,69,76,65,99,16,99)
    R('905037',17,73,49,14)
    R('c77f4e',19,69,44,2)
    R('643341',21,76,42,10)
    if i:E('df7350',41,82,22,7)
    P('d18a53',13,82,67,82,65,99,16,99)
    P('f2b561',16,82,44,82,40,89,10,89)
    P('ad5d38',46,82,66,82,72,86,49,87)
    R('ad5a38',40,90,7,8);R('f5c78c',53,91,9,5)
    if i:
        P('b9493d',14,81,34,79,33,93,19,96,17,89)
        L('f8bb6d',16,84,22,91,32,89);L('ed9b5f',19,85,23,89,32,87)
    put(38+i)
atlas.save(out/'cast.png')
# Refrigerator interior, separate because the door can stay open.
new(120,118)
R('201e34',2,2,64,101);G(5,5,57,94,'b7eefe','4f6999')
for y in [28,55,83]:
    R('e5f4ff',5,y,56,3);R('7392c1',5,y+3,56,1)
for x,y,c in [(12,28,'6e9487'),(21,28,'f0ddaa'),(48,55,'687e8e'),(42,28,'98a693')]:
    R(c,x,y-13,7,13);R('d8e3eb',x+2,y-16,3,5);R('cf7864',x,y-10,7,4)
for x in [10,26,41]:B('69876c',x,71,15,11);R('c9afa2',x,79,13,3)
B('e1bd97',17,44,23,11);R('c0745c',17,44,23,2)
P('504152',64,2,100,8,100,110,64,103)
P('93adc8',67,5,98,10,98,106,67,100)
for y in [32,60,88]:
    L('d9f2ff',68,y,98,y+4,w=4)
    for x in [73,81,89]:B('ba735a',x,y-8,6,9)
lights([(32,9,33,30,[55,60,65])]);save('cold')
