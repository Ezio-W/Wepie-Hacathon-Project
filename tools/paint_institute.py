"""Morning exterior, with the same 640 x 360 stage and art tools as the rain street."""
import paint_home as p
from paint_home import box, line, poly, oval, label, fade, glow, pick, r


def crown(x,y,w,h,light):
    for _ in range(160):
        u,v = r(-w,w),r(-h,h)
        if (u/w)**2+(v/h)**2>1: continue
        color=pick(light if u+v<0 else ['495854','4c625e','596a56','766d46'])
        oval(color,x+u,y+v,r(4,11),r(3,8))
        box(pick(['dda552','ffc66c','c38645']),x+u-3,y+v-4,r(1,4),2)


def exterior():
    p.page()
    fade('779ab5','ffe1b9',0,0,640,212)
    # Across the river: staggered towers in the morning haze.
    for j,palette in enumerate([['aab4c2','acb7c3','b7c3c9'],['778da3','8997aa','8b9aaf']]):
        x=-10
        while x<365:
            w=r(16,53); y=r(38+66*j,119+37*j)
            box(pick(palette),x,y,w,221-y)
            box('e0c4ac' if j else 'e6d4c1',x,y,6,216-y)
            box(pick(palette),x+7,y-6,w//2,6)
            for v in range(y+4,214,7):
                for u in range(x+9,x+w-3,6):
                    box(pick(['9ea8b1','c0bcbc','fcd6ab','a9b1bf']),u,v,3,4)
            x+=w+2
    for x in [26,99,176,256]:
        box('5c656f',x,150,4,70);box('c8aa83',x,151,1,69)
    for y in [154,163,193]:
        box('45566a',0,y,338,4);box('dac7ab',0,y,338,1)
    for x in range(5,340,43):
        crown(x,r(157,190),34,31,['967447','bd8749','e1a654'])
    # Paved foreground, wet seams and long tree shadows.
    fade('a69a95','dfb497',0,212,640,148)
    for j,y in enumerate([213,222,234,250,271,298,333]):
        box('7c747a',0,y,640,1)
        box('ecc7a4',0,y+1,640,1)
        for x in range(-60+j%2*41,650,57+j*9):
            line('857b7c',x,y,x+(x-320)//14,y+8+j*4)
    for j in range(33):
        x,y=r(-60,600),r(226,352)
        box('efd1a8',x,y,r(1,33),1)
    for x in [17,79,266,307]:
        poly('8a8082',x,217,x+13,217,x+193,360,x+146,360)
    # Limestone fins, recessed glazed foyer, reflected buildings.
    box('424e63',285,0,355,221)
    for x in [285,330,576,621]:
        fade('d7c3aa','998a85',x,0,42,220)
        box('ffe2b4',x,0,4,214);box('716c72',x+35,0,7,214)
        for y in range(18,213,38):
            box('877e80',x,y,42,1);box('e7ccb1',x,y+1,34,1)
    fade('7ca1af','343d59',376,0,196,215)
    for x in range(378,570,7):
        y=r(80,130)
        box(pick(['546880','556d81','486377']),x,y,6,203-y)
        for v in range(y+3,194,8):box('8d97a1',x+1,v,3,3)
    for x,w in [(383,17),(434,4),(457,27),(525,9)]:
        poly('8096a2',x,0,x+w,0,x+w-50,201,x-50,201)
    for x in [373,402,474,546,570]:
        box('2e374a',x,0,6,219);box('98a5a6',x,0,1,217)
    for y in [27,78,193,211]:
        box('293547',374,y,200,6);box('91a1a4',375,y,198,1)
    # Geometric cross, deep canopy and bronze lettering.
    box('27384c',325,30,315,41);box('556675',329,32,311,29)
    box('dfc696',325,30,315,2);box('b59f84',330,60,310,2)
    box('528c89',344,36,22,20);box('fff0c8',348,44,14,4);box('fff0c8',353,39,4,14)
    label('273344',461,49,18,'Sigmund研究所')
    label('fff2ca',460,48,18,'Sigmund研究所')
    for x in range(342,626,52):box('fff0c8',x,68,19,2)
    for j in range(3):
        x,y=294-j*9,213+j*7
        box('62606a',x,y,640-x,7);box('dec1a6',x,y,640-x,3)
    for x in [375,555]:
        box('b39275',x,185,22,28);box('ddba8e',x,185,8,27)
        box('474254',x-2,182,26,4)
        crown(x+10,169,12,16,['8b9b67','acb16d','c1b268'])
    # Raised planter. Low cap at y=228 doubles as a seat.
    box('574553',0,217,269,48)
    p.brick(0,219,268,45,['a46550','a86c52','925a47','915d50'],22,9)
    for x in range(7,266,32):
        crown(x,204,24,13,['a7a64c','bd9d47','cf8843'])
    for j in range(91):
        x,y=r(1,262),r(191,217)
        box('486150',x,y,1,219-y);box(pick(['f5dfa5','f9c35b','f4a15b','ef8a61']),x-2,y-1,5,3)
        box('fff2b5',x-1,y-2,2,2)
    box('533f44',0,222,277,12);box('c08f71',0,219,276,11)
    box('f9d4a1',0,219,276,4);box('99715f',0,228,276,2)
    for x in range(8,274,53):box('866355',x,219,1,10)
    for _ in range(27):box('815038',r(185,245),r(219,222),r(1,3),1)
    # Broad ginkgo branches framing the gap of sky.
    line('493740',17,219,49,94,36,0,w=26)
    line('87604a',9,210,38,93,28,0,w=6)
    for x,y in [(134,40),(209,9),(112,100),(11,74),(63,0)]:
        line('4c4143',42,137,79,73,x,y,w=7)
        crown(x,y,70,31,['c18242','dfa040','eeb13e','df9039'])
    for _ in range(90):
        x,y=r(0,615),r(269,358)
        box(pick(['a77248','fac161','f0a043','c69345']),x,y,r(2,5),2)
        box('fede8c',x+1,y,2,1)
    for x in range(-15,641,61):
        crown(x,r(352,380),51,19,['73584a','925e42','b36d42'])
    glow(180,55,154,160,[56,39,10])
    glow(305,191,150,156,[27,20,11])
    p.finish('institute')


if __name__=='__main__':
    exterior()
