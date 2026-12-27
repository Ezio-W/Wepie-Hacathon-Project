"""Reverse angle from building seven, on the third Friday. Run after paint_home."""
from PIL import Image
import paint_home as p
from paint_home import box, line, poly, oval, fade, glow, r, pick, OUT


def avenue():
    p.page()
    street = Image.open(OUT / 'street.png')
    # Dusk between the buildings, a lit-up lane and a row of shop windows.
    fade('3c4575', 'df99a2', 0, 0, 640, 184)
    for x in range(228, 454, 16):
        y = r(9, 86)
        box(pick(['414065','333e64','4a4f79']), x, y, 18, 175-y)
        box('767399', x, y, 2, 170-y)
        for j in range(y+4, 164, 7):
            for i in (4, 11):
                box(pick(['46517a','677dab','7987b4','f7c391']), x+i, j, 4, 3)
    glow(339, 105, 77, 97, [6, 28, 52])
    box('282540', 0, 0, 250, 176)
    p.im.paste(street.crop((0, 0, 245, 235)).resize((213, 204), Image.Resampling.NEAREST), (20, -29))
    for j in range(22):
        box('91223d' if j<17 else '761937', 21-j//3, 67+j, 211+j*2//3, 1)
    for j in range(11):
        line('b33846', 27+j*19, 67, 22+j*20, 83, w=2)
    for y in (83, 86):
        box('ffc374', 16, y, 222, 1)
    # A warm doorway at the counter, with a pair of curtains drawn at runtime.
    box('491c31', 96, 88, 61, 87)
    fade('ffbd6c','cb5735',100,89,54,85)
    for j in range(3):
        box('ffc173', 99, 155+j*7, 56, 2)
    p.pipe(237,0,180)
    p.pot(254,177)
    glow(117, 132, 92, 91, [52,13,0])
    # The next block recedes towards the alley.
    for side in [-1, 1]:
        x = 336 if side<0 else 355
        poly('222442', x,92, x+side*89,0, x+side*89,177, x,143)
        for j in range(7):
            u=x+side*(7+12*j)
            for k in range(4):
                y=102-10*j+k*(9+4*j)
                box(pick(['323862','455483','987084','6776a0']),u,y,6,5+j)
            box('181935',u,129+j*2,3,14+j*3)
    for j in range(18):
        box(pick(['ffcc71','b65269','ffa677']), r(306,379), r(122,152), r(1,5), 2)
    for i in range(4):
        line('191c39',236,6+i*8,311,32+i*9,367,34+i*9,477,7+i*5)
    box('1b1934',428,0,212,178)
    p.brick(428,0,212,151,['2f3453','343654','343a5d'],17,8)
    for x in range(442,639,53):
        box('141932',x-3,1,49,68)
        fade('a6767a','684665',x,4,43,61)
        for y in range(7,67,4):
            box('e6a083',x,y,43,1)
        box('21223a',x+21,4,3,62)
        box('20203c',x-3,44,50,4)
        for j in range(8):
            box('20203c',x+j*6,47,2,19)
    for x in range(439,640,40):
        box('151935',x-3,79,40,91)
        fade('677499','293054',x,82,34,80)
        box('ffda9d',x+2,85,30,2)
        for j in range(5):
            box('8890ab',x+2,r(90,160),r(6,24),1)
    p.pipe(429,0,175)
    # Raised pavement on both banks. Long strips of reflected ink on asphalt.
    fade('31375d','171a38',0,175,640,185)
    for y in range(181,306):
        for j in range(11):
            x=r(0,639)
            w=r(2,34)
            col=pick(['363961','343a60','1a2144','33365b','292e50'])
            if x<219 and r(0,3)==0:
                col=pick(['64314b','974254','b56152','e87a5d'])
            if 307<x<379 and r(0,3)==0:
                col=pick(['6b78ac','856c98','515084'])
            box(col,x,y,w,1)
    poly('4a4963',248,176,328,142,361,142,438,176)
    for y in range(145,176,3):
        box('ad7a82',328-(y-142)*2,y,r(18,42),1)
    for y in (175,298):
        fade('575571','383b59',0,y,640,20 if y==175 else 62)
        for j in range(4):
            if y==175 and j: break
            box('232940',0,y+j*15,640,1)
            for x in range(-20+j%2*21,640,42):
                line('292842',x,y+j*15,x-3,y+j*15+15)
        for _ in range(190):
            box(pick(['8b7783','686686','414965','514867']),r(0,638),y+r(0,17 if y==175 else 60),r(1,13),1)
    for y in (194,296):
        box('8884a0',0,y,640,2)
        box('191a3a',0,y+2,640,2)
    for x in range(0,640,84):
        if x<246 or x>408:
            box('c48868',x,246,49,3)
    for j in range(8):
        y=202+j*9+j*j//2
        l=293-j*2
        w=105+j*8
        h=5+j//2
        poly('9999af',l,y,l+w,y,l+w+3,y+h,l-1,y+h)
        for i in range(26):
            box(pick(['8386a4','434b70','b5a7b0']),r(l,l+w-4),r(y,y+h),r(1,5),1)
    for x in [45,569]:
        p.pot(x,186)
    for x in (14,582):
        line('151a31',x+5,191,x,100,x-17,42,w=13)
        line('33324b',x+1,190,x-2,100,x-19,42,w=3)
        for j in range(6):
            line('151a31',x,114-j*9,x+r(-76,16 if x==14 else 67),r(9,58),w=5)
        for j in range(24):
            p.leaves(x+r(-87,12 if x==14 else 76),r(-13,14 if x==14 else 48),28,22)
    for x in [276,465]:
        box('0c1634',x-4,0,8,186)
        box('5b6586',x-2,0,2,185)
        box('323653',x-7,163,14,23)
        box('24223d',x-28,17,57,12)
        box('ffe4b8',x-25,25,50,4)
        glow(x,29,52,30,[74,43,14])
    glow(127,203,113,90,[47,8,4])
    glow(346,183,58,121,[12,20,35])
    glow(485,291,85,112,[28,14,28])
    p.finish('crossing')


if __name__=='__main__':
    avenue()
