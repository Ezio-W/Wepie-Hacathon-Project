"""402, looking out from the apartment. Reuse the exterior panel joinery."""
from PIL import Image
from paint_cast import CAST, Tile, person, ramp, head, SHIRTS, SHOE, PANT, FOLDED, pack
import paint_home as p
from paint_home import box, oval, poly, line, r, pick, glow, fade


def towel(x,y,white):
    base,lit,mid,trim=('bdaeb3','fff7dd','eaded0','a0776e') if white else ('365172','80b1c4','5688a2','badde2')
    poly('492538',x-3,y,x+31,y,x+31,y+49,x+16,y+48,x+14,y+53,x-3,y+50)
    box(base,x,y-3,30,51);box(mid,x+2,y-3,23,49)
    box(lit,x+4,y-2,13,48);box(lit,x-3,y-3,28,5)
    box(base,x+10,y+2,2,39);box(mid,x+9,y,1,33)
    for j in [35,38]:box(trim,x,y+j,29,1)
    for j in range(0,29,3):box(mid,x+j,y+45,2,r(3,6))


def slippers():
    # A pair of open-back house slippers, toes toward the apartment.
    for x,y in ((123,293),(158,296)):
        oval('542d37',x,y+7,19,8)
        poly('3f2936',(x-13,y-12),(x+6,y-15),(x+13,y-7),
             (x+15,y+8),(x+11,y+14),(x-8,y+15),(x-15,y+9))
        poly('ad8063',(x-11,y-12),(x+6,y-13),(x+11,y-6),
             (x+13,y+7),(x+9,y+12),(x-8,y+13),(x-13,y+8))
        poly('d0a17a',(x-8,y-11),(x+5,y-12),(x+9,y-5),(x-10,y-3))
        poly('456271',(x-12,y-3),(x-7,y-6),(x+5,y-7),(x+11,y-4),
             (x+13,y+4),(x+9,y+8),(x-8,y+9),(x-13,y+5))
        poly('6b9197',(x-11,y-2),(x-6,y-5),(x+5,y-6),(x+10,y-3),
             (x+11,y+2),(x-10,y+4))
        line('9bb4ac',(x-9,y-1),(x-5,y-3),(x+7,y-4))


def inside(wall=False):
    p.page()
    fade('492537','b36c4e',0,0,640,268)
    for i in range(200):
        x,y=r(0,639),r(0,260)
        box(pick(['763645','944546','b8835e']),x,y,r(1,3),2)
    for x in range(0,640,38):
        box('402238',x,0,1,270);box('a56550',x+1,0,1,270)
    box('381f32',0,263,640,23);box('b36a4d',0,265,640,2)
    fade('a25741','542b38',0,286,640,74)
    for y in range(288,360,14):
        box('4a2731',0,y,640,2);box('b36a4a',0,y+2,640,1)
        for x in range((y//14%2)*60,640,120):box('4e2938',x,y,2,14)
    for i in range(180):
        box(pick(['9e523d','74353a']),r(0,640),r(289,359),r(3,31),1)
    if not wall:
        # The door lives on the same hinges. Seen from here the handle is on
        # the left. A small brass chain replaces the number plaque.
        p.door_face(235,15,2.5)
        panel=p.im.crop((214,0,427,302)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        p.im.paste(panel,(213,0))
        box('7d4038',283,42,74,37)
        for i in range(50):
            box(pick(['823f36','713733']),r(284,351),r(43,70),1,8)
        for x in (221,248):
            box('3f2234',x,85,10,15);box('d8884c',x+1,86,7,11)
            box('f8ca78',x+3,88,2,4)
        for i in range(12):
            u,v=247-2*i,93+i*2
            oval('3a2030',u,v,3,2);box('efae62',u-1,v-1,3,1)
    # Bare floorboards: the moving drops are drawn at runtime.
    # Towels are separate sprites so lifting one exposes the wood underneath.
    box('3c2132',407,178,174,129);box('8a4034',412,183,164,114)
    for x in (416,496):
        box('472735',x,190,77,97);box('ae6040',x+3,191,71,92)
        for j in range(9):
            box('703635',x+7,200+j*9,62,4)
            box('d77b43',x+7,200+j*9,62,1)
    box('462233',399,169,188,17);box('dc8750',398,167,188,10)
    box('ffb863',399,167,188,3)

    p.pot(526,169,1)
    slippers()
    p.pot(57,331,2)
    glow(412,138,164,150,[99,52,11]);glow(254,156,99,126,[42,18,5])
    glow(300,295,117,24,[51,22,12]);glow(119,190,91,209,[7,11,39])
    p.finish('entryWall' if wall else 'inside')


# The loose ends have the same two selvedge stripes as the white hand towel.
CLOTH = ramp('GHIKLMN', '593342 957178 c7adab e1cdba f6e4cb fff5da c4836b')
END = """
.GILMKG
.GLMMIG
.GMLMIG
.GMLLKG
.GMLLKG
.GKLMLG
.GNKNHG
.GLLMKG
.GNKNHG
.GLLMIG
.GIKKHG
..GGGG
"""


def lin_after_shower(i):
    # 0–7: stepping aside; 8–11: waiting, blinking and smiling;
    # 12: asking, 13–14: drying a lock, 15: reaching without the towel.
    side = i < 8 or i in (12, 15)
    pose = 17 if i == 12 else 8 if i == 15 else 10 if i in (13, 14) else i
    base = person(1, 3 if side else 2, pose, hairpin=False)
    tile = Tile({**CAST[1], **CLOTH}, 64)
    ink = tile.ink
    bob = int(i in (2, 6, 9))
    if i in (12, 15):
        # A few flecks at the hairline, rather than a solid cap of soap.
        ink(-7, 16, '..MM...M\n.MffM.MMfM\n..KK...K')
        ink(4, 18, '.MM\nMfK')
        ink(-8, 23, 'M\n.K')
    elif i in (13, 14):
        y = 20 + (i-13)*2
        ink(-13, y, """
....GGG
..GGLLMG
.GKLMMMLG
GLMLMMLKG
GMLLMLLIG
GLKLMMLIG
GILMMMLIG
.GLLMMLKG
.GLMLMLKG
.GMLKLMLG
.GLLKLLKG
.GIKLLLHG
.GNKNKNNG
.GKLLILHG
.GNKNKNNG
.GIKLKLHG
..GGGGGG
""")
        # The loose end falls behind her raised elbow.
        ink(-10, 34, """
GKLMLKG
GKLMLKG
GILMLKG
GILMLKG
GKLMMLG
GKLMMLG
GKLMMLG
GKLMLKG
GKLMLKG
GNKNKNG
GLLMLKG
GNKNKNG
GIKKIKG
.GGGGG
""")
        ink(-13, y+7, """
...bcddc
..cdeeee
..cddedc
.akbccca
.kmnnmka
.klnnmkA
..kmmmlA
..jlllmA
...jklmA
...AjklA
....AjkA
""")
    elif side:
        ink(-7, 32+bob, '.GG...GG\nGKLKGGIMG\n.GMLLLMMG\n..GIKLLIG')
        ink(0, 35+bob, END)
    else:
        ink(-9, 32+bob, """
.GGGG........GGGG
GIKLLGG....GGLLKIG
GKLMMLKGGGGKLMMLKG
GLMMLLLIKKILLMLLKG
GKLLKIGGGGGGIKLLKG
""")
        ink(-8, 36+bob, END)
        ink(1, 34+bob, END, flip=True)
    base.alpha_composite(tile.im)
    return base


def window_seat(row, frame):
    # Side profile. Seat at row 48, heels at 60; feet extend past the
    # folding chair rather than hanging through the middle of the canvas.
    tile = Tile(CAST[0], 64)
    ink = tile.ink
    shin = '\n'.join(PANT.strip().splitlines()[-9:])
    ink(15, 47, shin)
    ink(15, 55, SHOE[0][0])
    ink(-6, 32, SHIRTS[0][0])
    ink(10, 49, shin)
    ink(10, 57, SHOE[0][0])
    ink(-5, 41, """
....pppppqqqqqqqqqqqqqqpp
..pqqrrrrrrrrrrrsssssrqqp
.pqqrsssssssssssstttsrqqp
pqrrsssssssssssssrsssrqqp
pqrssrrrrrrrrrrrrrrssrqqp
pqrrrrrrrrrrrrrrqqrssrppp
.pqqqqqqqqqqqqpqrrssrq
..pppppppppppp.pqrrsrq
...............pqrrsrq
...............pqqrrrq
""")
    ink(-6, 34, FOLDED[0])
    head(tile, 0, 0, 'blink' if frame else 'normal', 1, 14)
    return tile.finish()


def props():
    sheet = Image.new('RGBA', (18*64, 64))
    for i in range(16):
        sheet.paste(lin_after_shower(i), (i*64, 0))
    for i in range(2):
        p.page(64, 64)
        towel(3, 3, not i)
        sheet.paste(p.im, ((16+i)*64, 0))
    sheet.save(p.OUT/'foyer.png', optimize=True)


if __name__=='__main__':
    inside()
    props()
    p.rng.seed(614)
    inside(True)
    pack("seated.png", 1, 2, 64, window_seat)
