"""Paint the two dawn interiors. Same Pillow/numpy setup as paint_home.py."""
import paint_home as p
from paint_home import box, line, oval, poly, label, fade, glow, pick, r


def skyline(left, right, sun):
    w = right-left
    fade('5281b2', 'c8dded', left, 0, w, 68)
    fade('c8dded', 'ffd8b6', left, 68, w, 40)
    fade('ffd8b6', 'aec9e0', left, 108, w, 69)
    for _ in range(44):
        x,y=r(left,right-55),r(5,84)
        box(pick(['ffdfc9','c5d9ed','e3e4e7']), x,y,r(5,54),1)
    for x,y in [(198,52),(332,63),(414,37),(132,79),(252,68)]:
        for j in range(15):
            box('f4e1dc',x+r(-32,18),y+r(0,4),r(9,28),1)
        box('fff0e0',x-35,y+5,57,1)
    oval('fff9ce',sun,87,13,13)
    for layer,(wall,side,light) in enumerate([
        ('b5b7ca','a8b4cd','e6cfc4'),('90a4bf','768fae','dcbfb8'),('5a779c','45618a','a9b7cc')
    ]):
        x=left
        while x<right:
            w=r(8,19)+layer*6
            y=r(71,117)+layer*22
            box(wall,x,y,w,180-y)
            box(side,x,y,w//3,180-y)
            box(wall,x+4,y-4,w-7,5)
            box(light,x+w-2,y,2,165-y)
            if r(0,2)==1:
                line(side,x+6,y,x+6,y-r(6,18))
            for v in range(y+5,171,5):
                for u in range(x+w//3+2,x+w-2,4):
                    if r(0,3):
                        box(pick([side,side,light,'ffe3b9']),u,v,2,2)
            x+=w+r(-4,3)
    for x,y in [(193,82),(402,64)]:
        box('7088a7',x,y,25,93)
        box('5b7191',x,y,8,89)
        for v in range(y+2,157,5):
            box('94abc4',x+9,v,15,2)
        box('f5d4bf',x+23,y,2,89)
        box('778ca8',x+4,y-5,16,5)
        box('566c90',x+11,y-23,1,19)
        box('ff9977',x+11,y-23,2,2)
    for x in range(left,right,73):
        box('435f7d',x,145,7,34)
        line('435f7d',x+3,158,x+17,145,w=3)
    box('405878',left,142,right-left,6)
    box('aac9d6',left,142,right-left,2)
    for x in range(left,right,9):box('f6cdaa',x,145,2,1)
    glow(sun,89,94,58,[61,35,12])
    glow(sun,88,29,29,[63,44,11])


def shell(meeting):
    p.page()
    left,right=(72,568) if meeting else (140,489)
    sun=259 if meeting else 344
    skyline(left,right,sun)
    for x,w in [(0,left),(right,640-right)]:
        fade('4d6886','9aaec0',x,0,w,212)
        for u in range(x+15,x+w,46):
            box('405875',u,0,1,209)
            box('abbec9',u+1,0,1,208)
        box('4b6280',x,157,w,49)
        box('7d97ae',x,158,w,3)
        box('30455d',x,202,w,10)
    for x in [left-6,right-5]:
        box('223453',x,0,12,194);box('5e819d',x+1,0,5,193)
        box('aac5d2',x+3,0,2,193)
    for x in range(left+79,right-20,86):
        box('3b5471',x,0,5,175)
        box('aecbd2',x+4,0,2,175)
    box('1e314b',left,169,right-left,43)
    box('e6eef1',left-5,169,right-left+10,4)
    box('668aa1',left-4,173,right-left+8,8)
    box('a4bac8',left,181,right-left,21)
    for x in range(left+12,right-8,6):
        box('45637e',x,187,3,8)
    # Rolled blinds and pull chain.
    for j in range(4):
        box('334a6b',left,4+j*7,right-left,4)
        box('9caec0',left,5+j*7,right-left,2)
    for y in range(14,85,3):box('374459',right-19,y,2,2)
    oval('396080',right-18,87,2,3)
    box('162946',0,0,640,10)
    box('293d58',0,10,640,4)
    # Long, angled patches of daylight on the polished floor.
    fade('7596ae','334362',0,211,640,149)
    for i in range(5 if not meeting else 6):
        x=left+9+i*86
        if x+25>=right:break
        end=min(right-8,x+76)
        poly('acc5d4',x,212,end,212,end-102,359,x-102,359)
        poly('cdd7d9',x,213,end,213,end-23,247,x-23,247)
        line('bdd5dc',x,212,x-100,359,w=2)
    for y in (219,239,264,296,335):
        box('546f87',0,y,640,1)
        box('91abba',0,y+1,640,1)
    for x in range(5,640,77):box('607994',x,212,1,148)
    for _ in range(125):
        x,y=r(46,580),r(215,346)
        box(pick(['758fa2','91aebf']),x,y,r(3,20),1)
    glow(sun-45,230,150,94,[30,19,7])
    glow(317,120,243,135,[14,25,31])
    if not meeting:
        label('dae7e7',92,69,29,'04')
        label('bad9e0',91,95,10,'观察室')


def seat(x,y):
    # Y is the seated character's foot contact.
    poly('586f85',x-33,y,x+26,y,x+7,y+20,x-52,y+20)
    for u in [x-21,x+17]:
        box('243954',u,y-32,5,33)
        box('a0bdce',u+1,y-31,2,29)
        box('35465b',u-3,y,10,2)
    box('253e58',x-26,y-72,52,47)
    box('496981',x-24,y-71,48,45)
    box('85aeba',x-22,y-70,44,38)
    box('c3e0e1',x-21,y-70,42,2)
    box('668d9c',x-21,y-47,42,15)
    box('577689',x-22,y-34,44,4)
    box('28435d',x-28,y-28,56,11)
    box('426477',x-26,y-27,52,8)
    box('92c0c6',x-24,y-30,48,6)
    box('def2e7',x-23,y-25,46,1)
    for u in [x-29,x+23]:
        box('26374b',u,y-42,6,22);box('849fb3',u+1,y-42,3,21)
        box('36516b',u-1,y-45,9,6);box('d5e5ea',u,y-45,7,2)


def terminal():
    # A wall-mounted voice terminal with a separate instrument trolley.
    box('22334a',39,113,104,73)
    box('95aeba',41,114,100,68)
    box('496179',44,117,94,60)
    box('172a44',47,120,88,54)
    label('b9edf4',90,132,10,'值班医生  许')
    for u in range(57,128,4):
        box('355f77',u,145,1,19)
    for x in [62,104]:
        line('2b4058',x,185,x,201,x+13,201,x+13,216,w=3)
    box('30465c',36,210,109,13)
    box('c8d7da',35,210,110,4)
    for u in (42,127):
        box('273b58',u,222,6,29);oval('23334e',u+2,252,5,4)
        box('9ab8c5',u+1,222,2,26)
    box('445e76',43,227,88,8)
    box('ccd6de',60,191,66,19);box('617a91',61,196,63,12)
    box('294662',71,199,34,6)
    for i in range(4):box('80e7eb',74+i*5,201,2,2)
    oval('314960',117,202,4,4)
    oval('d7e3e7',117,201,3,3)
    glow(90,155,62,60,[0,27,39])


def desk(x,y):
    poly('5b7287',x,y,x+125,y,x+102,y+20,x-18,y+20)
    for u in (x+4,x+115):
        box('314660',u,y-43,8,44);box('d9e4e3',u+1,y-43,3,42)
        box('344862',u-3,y,14,3)
    box('4c637d',x+8,y-42,110,24);box('344b63',x+8,y-42,110,7)
    box('1e3049',x,y-52,127,12)
    box('718fa9',x+2,y-48,123,6)
    poly('d3e0e4',x,y-51,x+6,y-66,x+121,y-66,x+127,y-51)
    box('fffbef',x,y-52,127,3)
    box('8295a1',x+9,y-64,33,8)
    for i in range(3):
        box('4c7993',x+10+i,y-65-i*3,30,3)
        box('d7edee',x+10+i,y-65-i*3,28,2)
    for u in [x+98,x+108]:
        box('73859b',u,y-73,8,14);box('f2e8d6',u+1,y-72,5,12)
        box('fffbdf',u,y-73,8,2)
    # Open buff-coloured folder, metal clip, and a single blue pen.
    box('976655',x+47,y-63,38,13)
    box('e99e54',x+48,y-65,36,13)
    box('f9c069',x+48,y-67,17,3)
    box('fffcee',x+51,y-64,29,11)
    for i in range(3):box('92a4af',x+54,y-62+i*3,19-i*3,1)
    box('47627a',x+61,y-65,9,3)
    line('2a507c',x+83,y-64,x+90,y-53,w=2)


def sliding_door():
    box('1c2f4a',509,40,105,177)
    box('55708d',512,43,99,171)
    box('2f435d',516,47,91,165)
    for x in [519,563]:
        fade('d8e2e7','7992a9',x,50,41,160)
        box('b9cfd8',x+2,53,2,155)
        box('3e5973',x+5,92,31,41)
        fade('5c7f99','b7cbd0',x+7,94,27,35)
        for j in range(4):box('97b5c4',x+7,101+j*6,27,2)
        box('446883',x,160,41,6)
    box('263850',529,61,65,21)
    label('def7f8',561,72,11,'会 面 室')
    for x in [551,567]:
        box('344763',x,137,5,18)
        box('c4d7e0',x+1,138,2,14)
    box('2b4457',494,132,12,22);box('91acba',496,135,8,15)
    box('293952',521,31,81,6)
    box('b6cbd2',509,213,105,4)


def foliage(x,y,s=1):
    for i in range(32):
        u=x+r(-20,20)*s
        v=y-r(23,62)*s
        line('193b50',x,y-16*s,u,v,w=s)
        a,b=u+r(-11,11)*s,v-r(3,13)*s
        poly(pick(['27465c','335c70','366576','3c7280']),u,v,a-6*s,b+4*s,a,b,a+6*s,b+4*s)
        line('69938c',u,v,a,b)
    poly('5f7d95',x-14*s,y-21*s,x+14*s,y-21*s,x+10*s,y,x-10*s,y)
    poly('bdd3da',x-12*s,y-21*s,x+5*s,y-21*s,x+3*s,y,x-9*s,y)
    box('e8eeea',x-14*s,y-21*s,28*s,3*s)


def curtain(x,w,base):
    for i in range(0,w,13):
        u=x+i
        h=base+r(-4,4)
        fade('496f8c','2b4464',u,0,13,h)
        box('82a3b6',u+1,0,4,h)
        box('56758c',u+5,0,3,h)
        box('26435e',u+11,0,2,h)
        box('a3bac4',u,h-9,10,1)


def ward():
    shell(False)
    terminal()
    seat(240,244);seat(312,244)
    desk(362,239)
    sliding_door()
    curtain(0,27,282);curtain(623,17,277)
    foliage(25,320,2);foliage(613,343,2)
    p.finish('ward')


def meeting():
    shell(True)
    curtain(0,105,235);curtain(546,95,236)
    foliage(133,226);foliage(498,220)
    # Bare backgrounds for the two moving chairs. The floor stripes differ.
    left=p.im.crop((191,174,275,269))
    bare=p.im.crop((302,174,385,269))
    seat(355,247)
    seat(244,247)
    desk(380,288)
    box('5a7087',412,191,10,32)
    box('b9d6da',413,192,5,29)
    for x,y in [(408,180),(421,178),(430,190)]:
        line('44655e',416,202,x,y,w=2)
        for dx,dy in [(-3,0),(3,0),(0,-3),(0,3)]:
            oval('fffbe7',x+dx,y+dy,3,3)
        oval('efa553',x,y,2,2)
    foliage(58,336,2);foliage(577,343,2)
    p.finish('meeting')
    p.page(168,192)
    p.im.paste(left,(0,96))
    p.im.paste(bare,(0,0))
    seat(137,73)
    # A rust-coloured wool coat over the chair, then across her knees.
    # Keep the props on this atlas so the meeting needs no extra load.
    def stitch(x,y,rows):
        palette={'o':'482b3c','s':'713746','m':'a44c50','l':'ca685c',
                 'h':'ec9972','b':'f6c58b','p':'f8bf92','f':'ffe0b3'}
        for j,row in enumerate(rows):
            for i,v in enumerate(row):
                if v!='.':box(palette[v],x+2*i,y+2*j,2,2)
    stitch(84,96,[
        '.....oooooo.......',
        '....ohllllhooo....',
        '..oollosssollloo..',
        '.ohhllhmsmhlmlmmo.',
        '.olmlmlhshlmslhlo.',
        'olmlmmlmhlmmssmllo',
        'olmssmmlmlmmmsomlo',
        'omssmlmlbsmmmsomlo',
        'omsolmmlmsmmlsommo',
        'omsolmmlmsmmlsommo',
        'omsomlmlbsmmmsosmo',
        'ossohlmlmslmmsosso',
        'omsohlmlmslmmsolmo',
        'oooohmmlbslmmsooo.',
        '...olmlmmsmlmso...',
        '...olmlmmsmlmso...',
        '...omsmmssmlsso...',
        '..olmlmmssmmlso...',
        '..osssssossssso...',
        '...ooooo.ooooo....'])
    stitch(120,96,[
        '....ff..........ff....',
        '...pfpp..oolhho.ppp...',
        '..ohhllhhmlmlmlhlhlo..',
        '.olmmlmmslmmlsmlmmllo.',
        '.omsssssmssmslommsmmo.',
        '.osmlhllmmlsslosssmso.',
        'olhmmmlhllmlsloommsooo',
        'olmsssmmsmmsmsooosssso',
        '.oooooooossslo...oooo.',
        '.........olbmo........',
        '.........osso.........',
        '.........ooo..........'])
    p.im.save(p.OUT/'chair.png')


if __name__=='__main__':
    ward()
    meeting()
