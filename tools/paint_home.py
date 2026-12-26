"""Pixel backdrops for the walk home. Run with Pillow + numpy on macOS.
Set RAIN_FONT to a local Chinese font to rebuild on another platform.
"""
from pathlib import Path
import os
import math
import random
import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'web' / 'rain'
FONT = os.getenv('RAIN_FONT', '/System/Library/Fonts/STHeiti Medium.ttc')
rng = random.Random(614)
pick, r = rng.choice, rng.randint


def page(w=640,h=360):
    global im,d,lamps
    im=Image.new('RGBA',(w,h))
    d=ImageDraw.Draw(im)
    lamps=[]


def box(c,x,y,w,h):
    d.rectangle((x,y,x+w-1,y+h-1),'#'+c)


def line(c,*coords,w=1):
    d.line(coords,'#'+c,w)


def poly(c,*coords):
    d.polygon(coords,'#'+c)


def oval(c,x,y,w,h):
    d.ellipse((x-w,y-h,x+w,y+h),'#'+c)


def label(c,x,y,size,word):
    d.text((x,y),word,'#'+c,font=ImageFont.truetype(FONT,size),anchor='mm')


def fade(c1,c2,x,y,w,h):
    a,b=[np.array(ImageColor.getrgb('#'+c)) for c in (c1,c2)]
    for i in range(h):
        col=tuple(np.rint(a+(b-a)*i/h).astype(int))
        d.line((x,y+i,x+w-1,y+i),fill=col)


def glow(x,y,w,h,rgb):
    lamps.append((x,y,w,h,rgb))


def finish(name):
    a=np.array(im,dtype=float)
    y,x=np.ogrid[:im.height,:im.width]
    for u,v,w,h,rgb in lamps:
        a[:,:,:3]+=np.exp(-((x-u)/w)**2-((y-v)/h)**2)[:,:,None]*rgb
    edge=((x-320)/335)**4+((y-182)/195)**4
    a[:,:,:3]*=np.maximum(.5,1-.32*edge[:,:,None])
    a[:,:,:3]+=np.random.default_rng(614).normal(0,1.55,(im.height,im.width,1))
    Image.fromarray(a.clip(0,255).astype('uint8')).save(OUT/(name+'.png'),optimize=True)


def brick(x,y,w,h,palette,bw=24,bh=10):
    for j in range(0,h,bh):
        for i in range(-bw if j//bh%2 else -bw//2,w,bw):
            start=max(i,0)
            end=min(w,i+bw-1)
            if start<end:
                box(pick(palette),x+start,y+j,end-start,min(h-j,bh-1))


def leaves(x,y,w,h,n=70):
    for _ in range(n):
        a,b=r(-w,w),r(-h,h)
        if a*a/w**2+b*b/h**2>1:
            continue
        u,v=x+a,y+b
        p=pick(['112337','162c40','18344a','24475a','285360'])
        oval(p,u,v,r(2,6),r(2,4))
        if b<0:line(pick(['327480','254e64','395b79']),u-2,v-2,u+2,v-3)


def pot(x,y,scale=1):
    s=scale
    poly('48293a',x-11*s,y-17*s,x+11*s,y-17*s,x+8*s,y,x-8*s,y)
    poly('955048',x-10*s,y-16*s,x+2*s,y-16*s,x,y-1,x-8*s,y-1)
    box('bf6f57',x-12*s,y-18*s,24*s,3*s)
    for i in range(24):
        u,v=x+r(-16,16)*s,y-r(21,46)*s
        line('1a3240',x,y-18*s,u,v,w=s)
        poly(pick(['1d4050','25545a','347264','193b44']),u-6*s,v,u-3*s,v+5*s,u+5*s,v+2*s,u+6*s,v-5*s)
        line(pick(['559166','387568']),u-5*s,v,u+4*s,v-3*s,w=s)


def pipe(x,y,h):
    for a,b,c in [(0,9,'101629'),(1,6,'344264'),(2,2,'657393')]:
        box(c,x+a,y,b,h)
    for j in range(y+19,y+h-5,62):
        box('13152d',x-1,j,11,5);box('526580',x-1,j,9,2)


def lantern(x,y):
    line('1c142c',x,y-23,x,y+24)
    box('f06a47',x-1,y+15,3,8)
    box('411f39',x-6,y-16,13,31)
    oval('a52c45',x,y,10,14);oval('e94037',x,y,8,13)
    oval('ff8e47',x-2,y,4,11)
    for j in range(y-10,y+11,4):box('e04c3a',x-8,j,17,1)
    glow(x,y,23,30,[85,21,4])


def shaxian_sign():
    box('26172b',3,65,242,46)
    box('ab513f',6,66,236,42)
    fade('b52229','811426',8,68,232,39)
    for y in (69,105):
        box('ffad48',10,y,228,1)
    # Pixel redraw of the green-ring badge, with the red disk and cutout.
    x,y=34,86
    green,cream,red='00863e','fff5da','db221a'
    for radius,color in [(20,'004c32'),(19,green),(13,cream),(11,red)]:
        oval(color,x,y,radius,radius)
    poly(cream,x-12,y,x,y,x-8,y+9,x-11,y+7)
    oval(cream,x-2,y-5,3,3)
    oval(green,x-2,y-4,1,1)
    oval(green,x-9,y+4,2,2)
    # Set the tiny capitals around the ring without anti-aliasing the sign.
    font=ImageFont.load_default(size=22)
    word='SHAXIAN DELICACIES'
    for i,ch in enumerate(word):
        if ch==' ': continue
        angle=-130+260*i/(len(word)-1)
        a=math.radians(angle)
        stamp=Image.new('L',(32,32))
        ImageDraw.Draw(stamp).text((16,16),ch,255,font=font,anchor='mm')
        stamp=stamp.rotate(-angle,resample=Image.Resampling.BICUBIC)
        stamp=stamp.resize((7,7),Image.Resampling.BOX).point(lambda p: 255 if p>=100 else 0)
        im.paste('#'+cream,(round(x+17*math.sin(a))-3,round(y-17*math.cos(a))-3),stamp)
    d.rounded_rectangle((15,101,53,108),radius=3,fill='#'+green,outline='#'+cream)
    label(cream,34,104,7,'沙 县 小 吃')
    face=ImageFont.truetype(os.getenv('RAIN_FONT','/System/Library/Fonts/Supplemental/Songti.ttc'),30)
    for i,ch in enumerate('沙县小吃'):
        x=76+i*45
        d.text((x+1,89),ch,'#56172b',font=face,anchor='mm',stroke_width=1)
        d.text((x,87),ch,'#ffde48',font=face,anchor='mm')
    glow(124,85,111,26,[62,12,2])


def street():
    page()
    # Narrow strip of skyline in the gap between buildings.
    fade('1f305a','7779b9',0,0,640,235)
    for x in range(212,345,13):
        y=r(10,140)
        box('263464',x,y,19,236-y)
        box('384b86',x,y,2,231-y)
        for j in range(y+5,210,6):
            box(pick(['5163a6','ffd0a2','719cdd','293e70']),x+5,j,5,2)
    glow(297,102,40,91,[18,52,86])
    # Wet glazed tile on the facades and upper-storey windows.
    for x,w in [(0,272),(326,314)]:
        box('171d36',x,0,w,232)
        brick(x,0,w,222,['2d3551','303755','343956','303b5b'],19,8)
        box('151936',x,211,w,20)
        for a in range(x+20,x+w-48,78):
            hot=a in (98,424,502)
            box('11162c',a-4,-6,63,65)
            fade(*(('ffcf7c','aa5158') if hot else ('33558d','233053')),a,0,54,53)
            for u in range(a+1,a+54,6):
                box('bf6860' if hot else '486599',u,0,2,r(24,52))
            for u in (a,a+26,a+52):box('171e38',u,0,3,54)
            box('10182f',a-8,54,70,6)
            box('49547a',a-8,54,70,1)
            for u in range(a-2,a+59,7):box('15223b',u,32,2,22)
            box('1a223e',a-3,31,62,3)
            if hot:glow(a+25,22,43,47,[44,24,6])
    pipe(331,-8,235);pipe(253,0,236);pipe(566,0,236)
    # The breakfast shop, still open.
    box('1c132b',12,76,228,159)
    fade('f7985b','8a3840',24,129,202,91)
    for x in range(30,220,49):
        box('ffcf7f',x,131,30,55)
        box('472638',x-5,130,5,101)
        box('833e3f',x,130,2,96)
        box('d0724e',x+4,141,21,22)
        for i in range(5):box('ffbd72',x+7,144+i*4,r(6,14),1)
        box('53263a',x+9,122,2,21)
        poly('a83e30',x,148,x+5,141,x+15,141,x+20,148)
        box('ffffba',x+3,148,14,3)
        glow(x+10,151,17,20,[95,68,18])
        for i in range(3):
            box('6a3540',x+4+i*8,173-(i%2)*3,5,10)
            box('ffe7ac',x+4+i*8,176,5,3)
    box('462537',21,182,209,7);box('ffbd77',21,182,209,2)
    for i in range(25):
        box(pick(['672c3a','562739','4d293e']),23+i*8,189,7,42)
    for x in [34,77,128,184]:
        box('361c2a',x,200,4,28);box('361c2a',x+18,200,4,28)
        box('462439',x,212,19,3);box('372236',x-3,197,28,6)
        box('cc644a',x-2,197,26,2)
    shaxian_sign()
    poly('231c36',11,110,238,110,250,139,-1,139)
    for x in range(6,239,16):
        poly('ac3e47' if (x-6)%32 else 'ebaf82',x,110,x+15,110,x+9,130,x-6,130)
        box('782d41' if (x-6)%32 else 'c37a64',x-6,131,16,6)
    lantern(24,158);lantern(229,158)
    # Alley, waste bins, and a vertical lightbox.
    for x in [272,303]:
        box('192541',x,184,27,48);box('283855',x+1,187,22,39)
        box('42577b',x-1,185,28,2);box('121b35',x+4,189,12,4)
    box('101935',263,23,28,108);box('bb4776',266,26,21,99)
    box('f47789',268,28,17,94)
    for i,l in enumerate('洗衣店'):label('fff1ca',276,46+i*28,15,l)
    glow(275,72,21,80,[77,5,26])
    # Recessed stair entrance, wall intercom and a letter box.
    box('15182d',364,69,136,169)
    box('684259',374,81,116,149)
    fade('ffc16e','8a4445',380,99,101,132)
    for i in range(11):
        box('643543',391,145+i*7,78,6)
        box('d47c54',391,145+i*7,78,1)
    for x in [383,454]:
        box('302134',x,112,24,119);box('644147',x+1,116,18,78)
        box('252137',x+4,120,13,68);box('49506a',x+5,120,3,67)
        for j in range(124,191,16):box('242039',x+3,j,16,3)
    box('25223f',355,70,154,14);box('5c6689',355,68,154,3)
    box('4a3446',407,89,45,9);box('fff4ac',409,92,41,6)
    glow(429,99,42,29,[119,86,34]);glow(429,172,52,102,[75,34,10])
    box('12182f',349,124,24,33);box('234372',351,126,20,29)
    label('cce8ff',361,140,16,'7')
    box('17192f',497,160,17,31);box('526385',499,162,12,24)
    box('a2fded',500,165,9,3)
    for j in range(4):box('1b2946',501,171+j*3,8,2)
    box('171b33',522,126,38,52);box('783546',523,128,35,47)
    box('171e35',526,135,29,5);box('e18a73',526,134,29,1)
    label('ffb687',540,156,11,'信')
    for x in [356,377,493,587]:
        pot(x,235+r(-4,5))
    for i in range(3):
        box('302337',380-i*9,222+i*6,101+i*18,7)
        box('a5695a',380-i*9,222+i*6,101+i*18,2)
    # Overhead lines, drain, tree and scattered leaves.
    for j in range(4):
        for x in range(640):
            y=int(18+j*6-.00075*(x-310)**2+.085*(x-300))
            box('111729',x,y,1,1 if j else 3)
    poly('10152a',596,246,610,111,577,54,556,42,574,40,613,81,626,13,638,19,623,115,621,248)
    for x,y in [(548,14),(589,37),(608,70),(628,104),(530,-10),(3,10),(76,-14)]:
        leaves(x,y,63,37,310)
    # Wet stone pavement and broken reflected signs on asphalt.
    fade('263453','10182e',0,236,640,124)
    for y in range(238,312,17):
        for x in range(-60+(y%2)*30,640,60):
            box(pick(['344061','36395b','283454','303b61']),x,y,59,16)
            box('465479',x,y,59,1)
    box('19243b',0,313,640,9);box('5d7394',0,313,640,2)
    for x in range(0,640,42):box('1c1f38',x,313,2,8)
    for i in range(3200):
        x,y=r(0,640),r(237,359)
        box(pick(['384471','202a48','434a6e','202943']),x,y,r(1,13),1)
    for x,w,color in [(21,18,'db6f65'),(68,24,'e99c49'),(146,33,'ce553f'),(226,16,'e9545a'),(276,12,'b36197'),(430,40,'faae6c'),(494,13,'6094ba'),(165,22,'eb6352')]:
        for _ in range(100):
            y=r(237,359)
            if y not in range(314,322):
                box(color,x+r(-w,w),y,r(2,11),1)
    glow(424,266,52,47,[89,40,18]);glow(131,224,124,56,[54,13,4])
    glow(279,254,39,65,[31,9,51]);glow(120,345,116,35,[58,11,10])
    for x in (10,28,47,592,633):leaves(x,356,49,26,180)
    finish('street')




def door_face(x,y,s):
    # Same panels, plaque and lock on the landing and in the close up.
    def panel(c,u,v,w,h):
        box(c,x+round(u*s),y+round(v*s),max(1,round(w*s)),max(1,round(h*s)))
    panel('17182a',-8,-7,84,121)
    panel('4e3442',-6,-5,80,119)
    panel('996353',-6,-5,80,2)
    panel('c98258',-6,-4,1,118)
    panel('231729',-2,-1,72,115)
    panel('743941',0,0,68,112)
    panel('82433b',2,2,64,108)
    for i in range(120):
        panel(pick(['773939','8b493d','703735','92483c']),r(1,66),r(3,96),.45,r(3,15))
    for u,v,w,h in [(6,6,56,30),(6,41,25,36),(36,41,25,36),(6,82,56,23)]:
        for pad,c in [(0,'a95b44'),(1,'492638'),(2,'693037'),(3,'994f3b'),(4,'783b38')]:
            panel(c,u+pad,v+pad,w-2*pad,h-2*pad)
        panel('ba7050',u+3,v+3,w-6,1)
        panel('4c2431',u+4,v+4,w-8,1)
        for i in range(21):
            panel(pick(['803f37','713733']),r(u+5,u+w-5),r(v+5,v+h-9),.35,4)
    panel('3b1c29',22,13,24,11)
    panel('c28651',22,12,24,10)
    panel('43283a',23,13,22,8)
    label('ffce83',x+34*s,y+17*s,round(7.25*s),'402')
    for u in (24,44):panel('e09d5f',u,16,.8,1)
    for radius,color in [(2,'3a1b29'),(1.6,'dc9155'),(.9,'1b172a')]:
        oval(color,x+34*s,y+31*s,round(radius*s),round(radius*s))
    for v in [13,56,95]:
        panel('301c2d',-.8,v,2,7)
        panel('a87453',-.8,v,.6,7)
    panel('342136',57,49,8,22)
    panel('986052',57,49,7,21)
    panel('673639',58,50,5,19)
    panel('30192c',47,54,15,3)
    panel('ce8c51',47,53,15,2)
    panel('ffe5a0',47,53,14,.5)
    for radius,color in [(3,'321f2c'),(2.6,'d99553'),(2,'8f563b'),(.95,'271927')]:
        oval(color,x+60*s,y+64*s,round(radius*s),round(radius*s))
    panel('ffb85d',1,112,66,1)
    panel('ffed9f',7,112,55,.55)


def landing():
    page()
    fade('403047','96715f',0,0,640,300)
    for i in range(180):
        box(pick(['594053','634855','674e57']),r(0,640),r(0,250),r(1,4),r(1,3))
    # Enamel lower wall following the slope of the stairs.
    for x in range(640):
        y=int(198-max(0,min(x-214,192))*10/16)
        box('25414e',x,y,1,305-y)
        box('171c30',x,y,1,4);box('537575',x,y+4,1,2)
        if x%28==0:box('1a3043',x,y+6,1,285-y)
    for i in range(110):
        x,y=r(34,624),r(210,300)
        box(pick(['304754','233c4c','345460']),x,y,r(1,6),2)
    # Steel framed stairwell windows overlooking the street.
    for x,y,w,h in [(38,27,92,141),(211,7,147,126),(573,0,76,122)]:
        box('201d35',x-7,y-7,w+14,h+14)
        box('3f4b72',x-4,y-4,w+8,h+8)
        city=Image.open(OUT/'city.png')
        im.paste(city.crop((120,y,120+w,y+h)),(x,y))
        for j in range(50):
            u,v=x+r(0,w-2),y+r(0,h-11)
            line(pick(['5778ac','96bad0','588aba']),u,v,u-1,v+r(1,10))
        for a in range(x,x+w,w//3):
            box('182341',a,y,4,h);box('5076a2',a+3,y,1,h)
        box('192746',x,y+h//3,w,6)
        box('6684a9',x,y+h//3,w,1)
        box('10192f',x-11,y+h+3,w+22,9)
        box('7086ae',x-11,y+h+3,w+22,2)
        glow(x+w//2,y+h//2,w*.9,h*.83,[0,22,57])
    pipe(162,-10,307);pipe(174,0,300)
    box('322639',130,103,29,32);box('24445f',132,105,25,27)
    label('f6ebbc',145,119,15,'3F')
    # Building notices and mailboxes
    box('181c2b',18,202,111,63)
    for i in range(4):
        for j in range(2):
            x,y=20+i*27,205+j*30
            box('77404b',x,y,25,27);box('ac6260',x,y,25,1)
            box('2f202f',x+2,y+6,21,4)
            box('bb8b72',x+6,y+14,9,5);box('e1af79',x+18,y+16,2,3)
    for x,y in [(133,168),(126,193),(180,111),(381,53)]:
        box('433444',x+2,y+2,21,31);box('bfaa95',x,y,21,31)
        for j in range(5):box('76616b',x+3,y+5+4*j,r(6,15),1)
        box('a58469',x+6,y-2,9,4)
    door_face(456,39,1.12)
    box('2c273c',416,76,31,31);box('264666',418,78,27,27)
    label('f6e0aa',431,92,16,'4F')
    for x,y in [(431,47),(147,71)]:
        box('281b29',x-10,y-7,21,18)
        oval('d2925f',x,y,11,7);oval('fff2ab',x,y,8,6)
        for u in [-6,0,6]:box('9b5e4a',x+u,y-7,1,14)
        glow(x,y,51,65,[118,70,13]);glow(x,y,19,16,[138,110,64])
    glow(487,160,72,66,[98,48,7])
    pot(558,171)
    # Steps meet the character's footpath 16px behind the front edge.
    fade('38394c','191c37',0,300,640,60)
    for y in range(304,360,15):
        box('515477',0,y,640,1)
        for x in range(y%2*50,640,100):box('202035',x,y,2,14)
    for i in range(12):
        x,y=214+i*16,291-i*10
        box('111528',x,y,16,360-y)
        box('283041',x,y,16,31)
        box('35344b',x,y,16,10)
        box('736372',x,y,16,2)
        box('3e455d',x,y+4,16,3)
        box('646780',x,y+9,16,1)
    box('101528',406,171,234,189)
    box('433a4b',406,171,234,22);box('84645e',406,171,234,2)
    box('362937',406,192,234,8)
    box('726170',406,192,234,2)
    box('ab5740',451,169,86,10)
    for x in (454,530):box('f4b36e',x,169,2,10)
    for y in (199,205):box('24223b',408,y,232,2)
    line('343045',424,209,424,247,638,247,w=5);line('181a2e',423,207,423,245,637,245,w=2)
    pipe(594,202,160)
    leaves(600,349,89,57,420);leaves(545,355,69,40,210)
    pot(56,310);pot(107,305)
    glow(298,230,127,169,[1,16,40]);glow(83,302,73,45,[0,12,34])
    finish('landing')
    page()
    for i in range(13):
        x,y=214+16*i,301-10*i
        box('13152b',x,y-40,4,54);box('52465a',x,y-40,1,50)
    for x in [214,406]:
        y=301 if x==214 else 181
        box('19172b',x-4,y-47,11,61);box('594054',x-3,y-46,3,57)
        oval('1a1428',x+1,y-47,7,6);oval('976554',x,y-50,4,2)
    for y,c,w in [(263,'101528',8),(261,'76454a',4),(259,'c58263',1),(297,'13162c',4)]:
        line(c,215,y,407,y-120,w=w)
    im.save(OUT/'railing.png',optimize=True)


def threshold():
    page()
    fade('3a3049','9e7360',0,0,640,305)
    box('2b4850',0,143,640,164)
    box('191d31',0,132,640,12);box('736172',0,133,640,2)
    for i in range(460):
        x,y=r(0,639),r(0,300)
        box(pick(['614c59','715663']) if y<133 else pick(['3c535c','253f4d']),x,y,r(1,6),r(1,3))
    pipe(96,0,300);pipe(81,0,303)
    box('162238',0,0,65,286);box('3a527a',0,0,54,271)
    for x in [0,30]:
        fade('5263a1','90e7fe',x,0,18,269)
        box('122039',x,142,24,17)
    for y in [48,160]:
        box('33243a',463,y,41,64);box('cda389',461,y-3,41,64)
        box('ab594b',468,y+7,27,4)
        for j in range(6):box('916768',467,y+17+j*5,r(14,27),2)
        box('e3b990',473,y-6,17,6)
    box('493141',182,145,21,37);box('987668',182,143,20,35)
    box('d4b18e',186,147,12,23);box('524050',186,166,12,4)
    box('ffc977',190,152,4,3)
    fade('3d3445','191932',0,300,640,60)
    for y in range(305,360,15):
        box('76606b',0,y,640,1)
        for x in range(0,640,77):box('1e1b2d',x+y%2*38,y,2,15)
    door_face(235,15,2.5)
    box('191526',212,300,218,9)
    box('b75c3f',236,311,165,27)
    box('633444',241,314,155,20)
    box('9f4e3f',243,315,151,18)
    for x in range(247,393,8):box('803137',x,316,2,16)
    poly('fff195',237,295,403,295,410,299,230,299)
    glow(316,301,108,13,[170,92,17]);glow(317,318,117,53,[66,33,0])
    glow(385,151,118,172,[65,30,1]);glow(316,48,135,104,[54,32,9])
    glow(139,159,115,197,[1,17,64])
    pot(500,307,2);pot(147,314,2)
    # Folded umbrella drying in a stand.
    for x in (560,579,600):
        line('231c32',x,214,x-3,186,x+3,179,x+10,181,x+12,192,w=6)
        poly('2f3150',x-7,208,x+9,199,x+4,300,x-3,300)
        line('606382',x-3,208,x,288,w=2)
    box('2a2035',540,246,77,72);box('513546',545,249,67,63)
    box('825353',536,243,86,9)
    finish('threshold')


if __name__ == '__main__':
    street()
    landing()
    threshold()
