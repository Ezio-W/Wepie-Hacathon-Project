"""The corner in 2104. Paint over the old shop, preserving No. 7 and the road."""
from PIL import Image
import paint_home as p
from paint_home import box, line, fade, label, glow, brick, pick, r, oval, OUT

def shelf(x, width):
    for y in range(155, 218, 17):
        box('293751', x, y, width, 4)
        box('e2dfab', x, y, width, 1)
        u=x+2
        while u<x+width-4:
            h=r(7,13)
            w=r(3,6)
            box(pick(['ac5361','397d7e','e6ad68','734559','5c6792']),u,y-h,w,h)
            box('ffe5b0',u,y-h+2,w-1,2)
            box('fffec1',u+1,y-h-1,w-2,1)
            u+=w+r(1,3)

def corner():
    p.page()
    box('151b32',0,64,246,172)
    brick(0,64,246,169,['343451','3a3a55','41415b'],17,7)
    box('11162c',9,84,231,151)
    fade('86998f','354865',16,123,217,105)
    for x,w in [(17,72),(156,76)]:
        shelf(x,w)
        box('b4c6ac',x,127,w,2)
        box('303b52',x,214,w,13)
        for i in range(4):
            box('465967',x+1+18*i,216,15,8)
        for u in (x,x+37,x+w-1):
            box('1e2a43',u,120,3,107)
            box('8da699',u+1,122,1,104)
        for u in (x+9,x+16,x+49):
            line('aed4c545',u,172,u+16,131,w=3)
    # Cutaway aisle; the near glass leaf slides across the left window.
    box('1e263c',90,122,66,112)
    fade('687d79','3e3a50',94,125,58,103)
    box('dfe8bf',97,133,52,3)
    box('40515c',105,152,46,51)
    shelf(108,41)
    box('584859',94,205,58,22)
    for y in (207,213,221):box('bca280',94,y,58,1)
    box('14142a',91,229,66,6)
    box('8c9393',92,229,64,2)
    box('1c2138',5,73,239,49)
    fade('316065','1e414d',9,76,231,43)
    box('92e4bf',9,77,231,3)
    box('6cb7a2',9,113,231,3)
    box('ffa967',9,117,231,2)
    for x in (24,198):
        for i in range(3):
            box('8aced1',x+i*6,96-i*3,4,4+i*3)
    for i,ch in enumerate('便利店'):
        label('132236',93+31*i,101,23,ch)
        label('fff8c4',92+31*i,99,23,ch)
    box('182432',6,120,237,6)
    box('93c8b3',8,121,233,1)
    for x in (42,115,189):
        box('ffedbe',x,125,22,2)
        glow(x+11,127,40,11,[48,56,31])
    glow(122,108,151,111,[14,34,37])
    # A narrow, closed bakery and its occupied upstairs flat.
    box('15182e',247,0,98,236)
    brick(249,0,95,232,['38304b','392d44','44304a'],14,7)
    box('19162c',259,9,74,62)
    fade('f4b760','9b453e',263,12,66,54)
    for x in (264,321):
        for i in range(5):box('b95e50',x+i*2,12,1,44-i*3)
    box('553343',295,12,3,53)
    box('241b32',254,67,84,7)
    box('da7851',255,67,82,2)
    for x,h in [(273,12),(281,17),(288,10)]:
        box('305544',x,58-h,2,h)
        box('508055',x-3,52,4,2)
        box('913436',x-2,56-h,6,5)
        box('f36644',x-1,55-h,4,6)
        box('ffca58',x,57-h,2,2)
    box('612837',269,58,25,9)
    box('cc5136',268,57,27,3)
    glow(290,41,44,45,[60,41,15])
    box('18162b',254,108,84,126)
    fade('693744','271c35',258,113,76,116)
    for y in range(146,227,5):box('211932',259,y,74,2)
    box('f9be7c',256,111,79,24)
    box('b56343',256,134,79,2)
    label('703540',296,124,15,'面包店')
    for i in range(9):
        box('5c2a3c' if i%2 else 'aa5443',254+9*i,136,9,9)
        box('301a2b',254+9*i,145,9,2)
    glow(294,127,45,25,[42,18,6])
    for i in range(1120):
        x,y=r(1,335),r(238,359)
        if x<248:
            col=pick(['223451','216064','41778a','42606d','355868'])
            if x<94 and i%4==1:col='85bda6'
        else:col=pick(['493147','c67558','64415a'])
        box(col,x,y,r(1,15),1)
    p.finish('laterStreet')
    overlay=Image.open(OUT/'laterStreet.png')
    street=Image.open(OUT/'street.png').convert('RGBA')
    # Cool off the old red restaurant reflection before laying down new light.
    road=street.crop((0,236,248,360))
    street.paste(Image.blend(road,Image.new('RGBA',road.size,'#1c2845'),.59),(0,236))
    street.alpha_composite(overlay)
    street.save(OUT/'laterStreet.png',optimize=True)

if __name__=='__main__':
    corner()
