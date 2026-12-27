"""Original pixel drawings for Friday, Rain. Run with Python + Pillow.

Coordinates are in ink pixels, not canvas units. All actors share a baseline;
layers are registered to the collar so heads can turn without moving the feet.
"""
from pathlib import Path
from PIL import Image, ImageColor, ImageChops

OUT = Path(__file__).resolve().parents[1] / 'web' / 'rain'


def ramp(keys, hexes):
    colors = hexes.split()
    assert len(keys) == len(colors)
    return {k: ImageColor.getrgb('#'+v)+(255,) for k, v in zip(keys, colors)}


COMMON = {
    **ramp('Xabcdef', '241a2d 87404a be6258 e89673 f7b78e ffd9ab fff0c9'),
    **ramp('YZ+*', '45243a 925043 f78271 fffce1'),
    **ramp('ijklmn', '634051 9d6057 c88b68 e9b778 ffdb91 fff2c2'),
    **ramp('pqrstu', '201e34 2d2b45 3b3c59 50546d 6c7084 9395a0'),
}
CAST = [
    {**COMMON,
     **ramp('01234567', '161728 222238 2e2e47 403e58 50506c 696480 8e8192 c99e8b'),
     **ramp('ABCDEF', '1b243b 243650 31506a 426c85 6795a3 a8c2bc')},
    {**COMMON,
     **ramp('01234567', '351c2b 502334 702f38 903e3d ac5245 cc6b4a e98b59 ffc380'),
     **ramp('ABCDEF', '642b39 9e4637 ca6b38 ea953e ffc659 ffe59b'),
     **ramp('pqrstu', '331f35 4d2438 6e3041 924347 b4574a d27b56')}
]


class Tile:
    def __init__(self, palette, size):
        self.im = Image.new('RGBA', (size, size))
        self.origin = size//2
        self.pal = palette

    def ink(self, x, y, rows, flip=False):
        for dy, row in enumerate(rows.strip().splitlines()):
            for dx, key in enumerate(row[::-1] if flip else row):
                if key not in '. ':
                    self.im.putpixel((self.origin+x+dx, y+dy), self.pal[key])

    def finish(self, flip=False):
        mask = self.im.getchannel('A')
        edge = Image.new('RGBA', self.im.size, self.pal['X'])
        # Only four neighbours: keep single-pixel diagonals and tips sharp.
        edge_mask = mask
        for dx, dy in ((0,-1),(-1,0),(0,1),(1,0)):
            edge_mask = ImageChops.lighter(edge_mask, ImageChops.offset(mask,dx,dy))
        edge.putalpha(edge_mask)
        edge.alpha_composite(self.im)
        return edge.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else edge


# Each fringe is a separate drawing, over the expression and under the clip.
HAIR = [
    ("""
...........01
......012331..01
....12334332221
...23444322343221
..2455432223454321
.245663232223465421
.344433212322233632
23432232112223222321
.3222342111222321221
.22334211012211112221
122341110.110.011221
.1232110..10....0121
.122110..00......011
.11210...0.........0
..121.......
..110......
..01.......
...0
""", """
........11...0
.....012332221
...1234443343211
..234554323445432
.24554332223455432
.356633232112346632
23433223321122323321
.3221232321112332321
132223321221011232211
.222332112110.112221
.12332111110...11211
.1221100110.....0111
.11110..00.......010
.010..............1
..0...............0
..0
""", """
..........10
......012331..01
....12334433221
...23445433343221
..2455543233444321
.245653232223455432
.345432232322344432
23443223322322333221
.3232232221232222321
13221222112212221221
.2211221221211221111
.121211211212111121
.112112111121111210
..11121011110111210
..0111010111010111
...011001011011010
....01..001100..0
.........00
"""),
    ("""
........1233321
.....123445554321
...123455554445432
..23445544333455432
..345654433223445543
.3456543322223344553
.45676543321223455543
.45544333321122334332
.34333223311012233322
233222333210..1123322
.3222343210....011222
.322343210.......0112
.3234210..........010
.223210............0
.22310
.13210
.12320
.11220
..11210
...0111
.....01
""", """
.......12333321
.....234455554332
...234455444455432
..23455443333455432
.234654332223445543
.3456543322233445543
.4567654332123456653
.4554433322112334543
.3433323321101223332
233222332210..1223322
.3222332210....122322
.322332210......12232
.3233210.........1232
.2210.............122
.210..............122
.120..............122
.1220.............121
.1120.............121
..11220..........1220
...01210........1210
.....011........10
""", """
.......12333321
.....234455554332
...234455444455432
..23455443333455432
.234654332223445543
.3456543322233445543
.4567654333233456653
.4554433343332334543
.3433323343233233332
233222333322332233322
.32223343322333222322
.32233433221343332232
.32334332211234432232
.22333223211123332222
.22332223311223332222
.13322123221223222221
.12322123221223221221
.11221122322232121221
..122111232223212211
..012111232223212210
""")
]

LOCKS = """
.212232221122212221
.321232221122212221
.321232211122212231
.321232211122212231
.321232111122212232
32112321111222122232
32112321111222212232
32122322111222212221
21223322211223221221
21223223211223322121
11223222111222322111
.112221211112222111
.011211111011211110
..01011110.0110100
....0.00....00
"""
PIN = """
.n..m
mnmln
.lEn.
nmClm
.m..n
"""
PROFILE = """
...abbcddddddccba
..abccdddddddddcb
..bcdddeeeeeeeedc
..cddeeeefffeeeed
..cddeeeefffeeeed
.bbcdeeeefffeeeed
cddcdeeeeffffeeee
dcbdddeeefffeeeee
cbbcddeeeeeeeeeed
.bcdddeeeeeeeeedd
...bcddeeeeeeedd
....abcdddeeedd
......abcccccb
"""
FRONT = """
..abccddddddddccba
..bcdddddeeeddddcb
..cdddeeeeffeeeddc
..dddeeeeffffeeedd
..dddeeeeffffeeedd
..ddeeeeefffeeeeed
.bcddeeeeffffeeedcb
.bcddeeeeeffeeeedcb
..cddeeeeeeeeeeddc
...cddeeeeeeeeedd
....cddeeeeeeedd
.....bcdddeeecb
.......abccba
"""


def head(tile, lin, view, expression, x, y, *, hairpin=True):
    ink = tile.ink
    if view != 2:
        side = view == 0
        ink(x-8 if side else x-10, y+7, PROFILE if side else FRONT)
        for eye in ([x+3] if side else [x-5, x+3]):
            ink(eye-1, y+11, 'bbb')
            if expression == 'blink':
                ink(eye-1, y+14, 'YYYY')
            elif expression == 'smile':
                ink(eye-1, y+13, '.YY.\nY..Y')
            else:
                ink(eye-1, y+12, 'YXXX\nfYXf\nfYZf\nfZkf' if lin else '.XXY\nfYXf\nf2Yf\nf45f')
            ink(eye-1, y+16, '++d' if lin or expression == 'smile' else 'dd')
        ink(x+(5 if side else -1), y+17, 'ab' if expression == 'smile' else 'b' if side else 'bc')
        if side:
            ink(x+8,y+14,'e')
    ink(x-10, y, HAIR[lin][view])
    if lin and hairpin:
        if view == 2:
            ink(x-2, y+12, PIN)
        else:
            ink(x-9, y+7, PIN)
    elif not lin and view == 0:
        ink(x-8, y+12, '11110\n12110\n1210\n110\n010\n.0')


# A slate-blue overshirt with a white tee, and a honey fisherman knit.
SHIRTS = [
    ("""
...ABabcdca
..ADCAbcdmk
.BDEEDBmnmlA
.CEDCDAnnnmB
.DDCCDBmnnmBA
.DDCCDBmnnmCA
.CCCBDAnnnmCA
.CCBCDBmnnmBA
.BCCCDBmnnmBA
.BBCCDBmnnlBA
.BCCBDBmmnkBA
.BCCCDAlmmlCA
.BBBCDBmmlkCA
.BCCCDBlllkBA
.BCBCDBnnmmBA
.BCCBBAijkiAA
.ABBBBA
""", """
....AabccbaA
..BDCAcddcACDB
.BDEEDBmmlBDEED
.DDCCDBnnmBDCDD
.CDCDBAnnnABCDC
.CCBDBmnnnmBDBC
.BCCDAnnnnmADCB
.BBCDBmnnnmBDCB
.BCCDBmnnnmBDCB
.BCCDBlmnnmBDCB
.CBCDBmnnmlBDCC
.CCCDBlmmlmBDCC
.BBCDBlmmlmBDCB
.BCCDBklllkBDCB
.CCCDBmmmmmBDCC
.BBBBAijkkiABBB
.ABBA......ABBA
""", """
....ABCCCCBA
..BCDEEEEEDDCB
.BEDDDDDDDDDDEB
.DCEEEDDDDDDECD
.CBCCCCCDCCCCBC
.CCCCDDDDDCCCDC
.BCCDCDDDCDCCCB
.BBCCDCDDDCDCCB
.BCCCDCCDCCDCBB
.BCCCDCCDCDCCBB
.CBCBCCCCCCCBCC
.CCCCCCBCBBCCCC
.BBCBCCCCCBCBCB
.BCCCCCCBCCCCCB
.CCBDCCCCCDCBCB
.BCCCCBBCBCCBCB
.ABBBBBBBBBBBBA
"""),
    ("""
...jkabccba
..jlnlmmlmj
.jmnnnnnnnmk
.kmmlmlmlmlk
.klnnnnnnnnm
.jlmnnnnnnnm
.jkmnnnnnnml
.jkmmnnnnnml
.jklmnnnnnmk
.jkklmmmnmlk
.jkllkkllklj
.jkmllllmlmk
.ikllklklklj
.jkmmmmmmmlj
""", """
.....abccba
...jlmlmmlmlj
..kmnnnnnnnnmk
..klmlmlmlmlmk
..kmnnnnnnnnml
..kmmnnnnnnnmk
..jlmnnnnnnmlj
..jkmnnnnnnmkj
..jklmnnnnmlkj
..jklmmmnmmlkj
..jklkkllkklkj
..jkmlmmmlmlkj
..ikllklklklkj
..jkmmmmmmmmlj
""", """
.....abccba
...jlmlmmlmlj
..kmnnnnnnnnmk
..klmlmlmlmlmk
..kmnnnnnnnnml
..kmmnnnnnnnmk
..jlmnnnnnnmlj
..jkmnnnnnnmkj
..jklmnnnnmlkj
..jklmmmnmmlkj
..jklkkllkklkj
..jkmlmmmlmlkj
..ikllklklklkj
..jkmmmmmmmmlj
""")
]

SKIRT = """
..pqqqrrqrrqqp
..qrssstsrssrq
..qrstrstrstrq
.qrsstrsstsstrq
.qrstsrstsrstrq
.qrsssrstsrssrq
qrsrsrrsssrssrrq
prrrqrrrsrrqrrrp
.ppqqpqqqpqqqpp
"""

# Sleeves swing around the shoulder, independently of feet.
SLEEVES = ["""
.BCCB
.CEEDB
.DDEDC
.CDDDC
.BDDDC
.BCDCB
.BBCCB
.CDDDC
.BBBCA
.DEEDB
.BCCCC
.acddc
.acded
.bcded
..bcb
""", """
.klml
.lnnmk
.mnnml
.mnnml
.lmnmk
.klmml
.kllkm
.lmnnl
.klmlk
.jklmk
.BCDDC
.BCDDC
.jcddc
..abc
"""]


# Each shin has a planted and a lifted position. The nearer leg overlaps
# the far leg on the passing step instead of switching their depth order.
PANT = """
.qrrrq
qrsstr
qrsssr
qrsssr
qrsssr
qrssrq
.qsrrq
.qrsrq
.qrrsq
.qsssr
.qrsrq
.qrrrq
.qrrsq
.prrrq
.pqqqp
"""
TIGHTS = """
.iiiii
.iiiii
.iiiii
.iiiii
.iiiii
.iiiii
.iiiiY
.YiiiY
.YiiiY
.YiiiY
.YiiiY
.YiiiY
.YiiiY
.jlllj
.jmmmj
"""
SHOE = [
    ('pqrssrp\npqrsstsr\nppqqqrrr\n.ppppppp', 'pqrrqp\nqrsssr\nqrrrsr\nppqqqp'),
    ('jklml\njmmnnml\njlmmnnnl\n.ijklllj', 'jlllk\nkmnnm\nkmnnm\njkllj')
]

# Seated silhouettes: one knee up, or legs folded to one side.
LAP = ["""
..............pqrrqp
............pqrsstsrq
...........pqrssrrrsrp
..........pqrssrpqrrsq
.........pqrsrrp.qrrsrp
........pqrsrrp..pqrsrq
...pqqqqrrsrrp....qrrsrp
.qrrssrrrsrrp.....pqrrrq
prsstssrrsrq......pqqqqp
prrrssstrrq.......pqrsssr
.pqrrsssstrrq.....prstttsrp
..ppqqrrssrrsrqqrp.ppqqrrrp
......ppqqqqqqrrqp
""", """
................pqqqp
.............pqrssstrq
...........pqrssttutsrq
.....pqqqqqrssttsrrstrrq
...pqrsssrssttsrrqrstssq
..pqrssrrrstssrqqpqrssrp
..qrssrrqqrrsrqqpqqrssq
.pqrstrrqprrrqqpYqrssrp
pqrssstrrqqqqpYYiYpqrp
pqrrssstrrqqpYijlkjpp
.ppqqrrrrqqpYikmnnmlj
....ppqqqp..jklmnnnnl
.............ijkllllj
"""]
FOLDED = ["""
.BCDC
.CDEDC
.CDEDCA
.CDDDCB
.BCDDDC
.BCDDCCB
.BCDDDCCBBA
.BCDDDDDDEEAcddc
.ABCDDDDEEFAdeddb
..ABBCCCDDEAcddcb
....AABBBBA..bab
""", """
.kmmk
.lnnmk
.lnnnl
.kmnnm
.klmnmk
.jkmnmlk
.jklmnnmlkj
.jklmmnnmmlCCBcd
.iklmmnnnnmDECddc
..ijkllmmmkDCBccb
.....ijjji...abb
"""]
REACH = ["""
.BCDB
.CDEDCA
.CDEDDCCBA....ac
.BCDDDDDDDEEAcdedb
.ABCCCCCDDEFAdeedc
..AABBBCDDEEAcddcb
......AAABBA..bbb
""", """
.klml
.lnnmlk
.lmnnnnmkj....ac
.kmnnnnnnmlDCBcdeb
.jklmmmnnnmEDCdddc
..ijkllmmmlDCBccc
.....iijjji...bb
"""]


# A different seat height and silhouette from sitting on the rug. Keep the
# shoulders still while turning towards the other person and leaning in.
def sofa_pose(lin, frame):
    tile = Tile(CAST[lin], 64)
    ink = tile.ink
    leaning = frame >= 22
    if lin:
        ink(-10, 31, LOCKS)
    ink(-8, 36, SHIRTS[lin][1])
    for right in (False, True):
        ink(4 if right else -10, 38, SLEEVES[lin], right)
        ink(1 if right else -7, 50, """
.pqqqp
qrsssrq
qrsttsr
qrsssrq
qrrsrq
.qrssq
.prrrq
.pqrrp
.pqqqp
""" if not lin else """
.prrrq
qrstrrq
qrsssrq
qrrrrrq
.piiiY
.YiiiY
.YiiiY
.jlllj
.jmmmj
""")
        ink(1 if right else -7, 58, SHOE[lin][1])
    if lin:
        ink(-8, 48, SKIRT)
    ink(-9, 46, """
klmlk........klmlk
jlmmmlk....klmmmlj
.jlllmCDccDCmlllj
..jjjkCDddDCkjjj
......bcddcb
""" if lin else """
BCDDB........BDDCB
BCCDDBC....CBDDCCB
.BCDDDEEcEEEDDDCB
..ABBBCcddcCBBBA
......bcddcb
""")
    if leaning and lin:
        # Rotate the whole head around the collar. A row shear leans the
        # hair, but leaves the eyes on the same horizontal line.
        layer = Tile(CAST[lin], 64)
        head(layer, lin, 1, 'blink' if frame == 23 else 'normal', 2, 21)
        tile.im.alpha_composite(layer.im.rotate(
            -10, resample=Image.Resampling.NEAREST, center=(34, 39)))
    else:
        head(tile, lin, 1 if leaning else 0,
             'blink' if frame in (21,23) else 'normal', int(leaning), 18+lin+int(leaning))
    return tile.finish(lin)


def person(lin, heading, frame, *, hairpin=True):
    holding = frame >= 26
    raised = frame == 38
    if holding:
        if raised and (not lin or heading != 1):
            return Image.new('RGBA', (64,64))
        frame = 11 if raised else frame - 26
    if 20 <= frame <= 23:
        return sofa_pose(lin, frame)
    tea = frame in (24,25)
    if tea:
        frame = 14 if frame == 25 else 13
    tile = Tile(CAST[lin], 64)
    ink = tile.ink
    sit = frame in (12,13,14,15,18,19)
    reach = frame in (16,17,18,19)
    view = 0 if sit or heading in (1,3) else 1 if heading == 2 else 2
    expr = 'blink' if frame in (10,14,19) else 'smile' if frame in (11,15) else 'normal'
    stride = (0,1,2,1,0,-1,-2,-1)[frame] if frame < 8 else 0
    bob = int(abs(stride) == 2 or frame in (9,12))
    top = (24 if sit else 13+lin) + bob
    torso = top + 18
    lean = int(sit) + int(reach)
    if lin and view != 2:
        ink(-11+lean, top+12, LOCKS)
    if sit:
        if lin:
            ink(-12, 54, '...pqqqqq\n..pqrsssrq\n.jqrssrrq\nlmmqrssrq\nknnlqrssr\njmnlqqqqp\n.jlkjppp')
        else:
            ink(-3, 54, 'ppppppppppppp\npqqqqqrrrrrrp\npqrrrrrrqp\nqrsstttrrq\nqqrrssstsr\npqqqrrrrrq\npppppqqqqp')
    else:
        for side in (1,-1):
            swing = stride*side
            lifting = (1,1,0,-1,-1,-1,0,1)[frame] if frame < 8 else 0
            lift = (3-abs(swing)) if side == lifting else 0
            x = -3 if view == 0 else (0 if side == 1 else -6)
            shin = TIGHTS if lin else PANT
            for i, row in enumerate(shin.strip().splitlines()):
                dx = 0
                if view == 0:
                    dx = round(swing*i/5.5) if frame < 8 else side
                    if lift:
                        dx += round(lift*(1-abs(6-i)/4))
                if view == 0 and side == 1:
                    row = row.translate(str.maketrans('rst','qrs'))
                ink(x+dx, 43+i-lift, row)
            ink(x+dx, 58-lift, SHOE[lin][int(view != 0)])
        if lin:
            ink(-8, 44+bob, SKIRT)
        if not view:
            ink(1-stride, torso+2, SLEEVES[lin])
    ink(-6 if not view else -8, torso, SHIRTS[lin][view])
    if sit:
        ink(-7, 49, LAP[lin])
        if not lin:
            ink(8, 58, 'ppqqqp\npqrrssrp\nprsssttr\n.ppqqqqp')
        if reach:
            ink(-4, torso+2, REACH[lin])
        elif not tea:
            ink(-6, torso+2, FOLDED[lin])
    elif not view:
        if holding and lin:
            ink(-6, torso+2, """
.klml..........acb
.lmnnl........cdddc
.lmnnk.......Bcdec
.klmnl......CDBcb
.klmnnlk..kmDCB
.jklmmnnnnnmCB
..jkklmmmmmlk
...ijjkkkkkj
""" if not raised else """
.klml.......mmDBcb
.lmnnl.....lmnCB
.lmnnk....lmmmk
.klmnl...kllml
.klmnnlklmmlk
.jklmmnnmmlk
..jkklmmlkj
...ijjkkj
""")
            if raised:
                ink(8, torso-1, '.acb\ncdddc\n.cdec')
        elif holding:
            ink(-6, torso+2, """
.BCDC
.CDEDC
.CDEDCB........acb
.CDDDCB......acdedc
.BCDDDCA....EECdec
.BCDDDDCCBCEEECbc
.ABCDDDDDDDDEC
..ABCCCCCDDBA
...AABBBBBBA
""")
        elif reach:
            ink(-4, torso+(3 if frame==16 else 1), REACH[lin])
        else:
            for i, row in enumerate(SLEEVES[lin].strip().splitlines()):
                ink(-6+round(stride*i/10), torso+2+i, row+'A' if i<10 else row)
    else:
        for side in (-1,1):
            if holding and side == (-1 if lin else 1):
                # The far arm stays bent at the umbrella shaft through the stride.
                ink(-13 if lin else 5, torso+2, ("""
.klml...
.lmnml..
.lmnmabc
.klnBced
.jkmBcdd
..klDCba
..jklk..
...ij...
""" if lin else """
.BCDB
.CDEDC
.CDEDabc
.BCDEced
.BCCEddd
..BCDcbc
..ABCCB
...ABB
"""), lin)
                continue
            ink(-10 if side==-1 else 4, torso+2+min(0,stride*side), SLEEVES[lin], side==1)
    if lin and view == 2:
        ink(-10, top+12, LOCKS)
    head(tile, lin, view, expr, lean, top, hairpin=hairpin)
    if tea:
        ink(-5, 42, """
...........XFFFFFX
..klmlk....XDCBBCXX
..knnnl...aXdDBBCFX
..kmnnmk..cdedDBBCX
..klmnnmlDCcdcXXX
..jklmnnmEDCA
...jklmnlCBA
....ijklkjA
""")
    return tile.finish(heading == 1)


def posture(lin, frame):
    """Side step, knees bend, weight shifts back. Reverse to stand up."""
    tile = Tile(CAST[lin], 64)
    ink = tile.ink
    rug = frame >= 4
    i = frame % 4
    top = ((14, 17, 20, 23) if rug else (14, 16, 18, 19))[i] + lin
    lean = (1, 3, 3, 2)[i]
    facing = not rug and i >= 2
    hip = top + 29
    if lin:
        ink(lean-11, top+12, LOCKS)
    # Keep the soles planted while the knees move out in front of the hips.
    for side in (-1, 1):
        foot = side * (4 if facing else 2) + (i if rug else 0)
        knee = foot + ((1, 4, 6, 7) if rug else (1, 3, 1, 0))[i]
        for y in range(hip, 59):
            bend = 1 - abs(2*(y-hip)/(59-hip)-1)
            x = round(foot+(knee-foot)*bend)
            ink(x-3, y, ('YiiiiY' if y > 51 else 'YjjiiY') if lin
                else 'pqrssrq' if side > 0 else 'pqqrrqp')
        ink(foot-3, 58, SHOE[lin][int(facing)])
    if lin:
        ink(-8, hip-1, SKIRT)
    ink(lean-(8 if facing else 6), top+18, SHIRTS[lin][int(facing)])
    for side in ((-1, 1) if facing else (0,)):
        for j, row in enumerate(SLEEVES[lin].strip().splitlines()):
            reach = round(j * (i+1) / 12)
            x = lean+side*(7-reach)-3 if facing else lean-6+reach
            ink(x, top+20+j, row, side == 1)
    head(tile, lin, 0, 'blink' if i == 2 else 'normal', lean, top)
    return tile.finish()


def pack(name, rows, columns, size, draw):
    sheet = Image.new('RGBA', (size*columns, size*rows))
    for row in range(rows):
        for frame in range(columns):
            tile = draw(row,frame)
            sheet.paste(tile,(frame*size,row*size))
    sheet.save(OUT / name, optimize=True)


# The kitten is drawn at the same resolution, including the tip of the tail.
FUR = ramp('Xabcdghijklmno+*', '39202e 884039 b35431 e77d36 ffa744 cc814c e9ae71 f7c896 ffe3ad fff4cf 5b2d34 a94643 f68272 ffa084 372033 ffffff')
CAT_FACE = """
b.........b
cd.......dc
cnddbcbddnc
cicdbcbddic
ccdddjddddc
bccdjjjdddj
bic++jjjj++
.hj+lkkjk+l
.ijkjkokjkj
..hijjkkji
....ihhi
"""
CAT_BODY = """
..bccbcdcccb
.bdcdbddbdddcb
ccdbdddcdddcdd
bcbccdcdddiijj
bccdbdiiiijjkj
.bcihjjjjjjjjj
.bghiijjiijjih
..aghhhgggghg
"""
TAILS = ["""
.jj
icdc
c..b
cb
bc
.bc
..bc
...bc
""","""
.jj
icdb
c..bc
cb
.cb
..bb
...bc
""","""
jj
idc
.dc
.bc
..cb
...bc
"""]
CURLED = """
..b.......b
..cd.....dc
..cndbcbddc..bccbccc
..cicbcbddcbdcdcbdddc
..bcdjjddccdcdbdcddbdc
..hijjjjjjcccbdddcbdcc
..iljjjlijjbcccbcdccbc
..ikllkjlljibcccccbbcb
...jkkojjjkjiihhhcccb
...hijjjkjjjjjjjjibbb
.jkkjhhihhijjjjjhhbc
.hhiicddcdbdcdcccbc
.....jjddcbdcccbba
......ihhhhggga
"""
FRONT_FUR = """
c.........c
cdb.....bdc
cnddcbcddnc
cicdbcbcdic
ccdddjdddcc
bcddjjjddcb
hi++jjj++ih
ij+lkkkl+ji
ijkjkokjkjj
.hijjkjjih
..ghijjhg
"""


def kitten(row, frame):
    tile = Tile(FUR, 32)
    ink = tile.ink
    step = (-1,0,1)[frame] if frame < 3 else 0
    if row in (0,3):
        if frame == 3:
            ink(-12, 11, CURLED)
        else:
            lift = int(step != 0)
            tail = 0 if frame == 4 else 2 if frame == 5 else 1
            ink(-12, 14+tail-lift, TAILS[tail])
            ink(-5+step, 22-lift, 'ggi\nggi\nghh\nhii')
            ink(2-step, 22-lift, 'iii\nhhi\nghi\nhij')
            ink(-8, 16-lift, CAT_BODY)
            ink(-7-step, 21, 'ccdi\nbcdi\n.bdi\n.hij\n.jkkj\n.iii')
            ink(3, 19-lift, 'ijkjj\nijkjj\nijjj')
            ink(4+step, 21, 'jjj\njkj\nijj\nhij\njkkj\nhii')
            ink(1, 10-lift, CAT_FACE)
            if frame == 6:
                ink(4, 16, 'jjjjjjjj\nlljkjjll')
            if frame == 7:
                ink(7, 19, 'lm\nlo')
    else:
        rear = row == 1
        for side in [-1,1]:
            ink(side*3-2, 21+min(0,side*step*2), 'bcci\nbcdi\n.hji\n.jki\n.jkk\n.hih')
        ink(-5, 10, """
..bcccb
.bccddcb
bcdbdbdcb
ccdbdbddc
ccdcdcdbc
bcbdcddbc
bcbdccbci
bcdcbbcih
bcddcciih
.hhiijji
..ghhhh
""")
        if rear:
            ink(-5, 5, 'b.........b\ncc.......cc\ncdccbbbbbcc\nccdbdcdbdcc\nccdbdcdbdcc\nbccddddcccb\nbccddddcccb\n.bccdddccb\n..bbcccbb')
            ink(-1, 10, TAILS[1])
            ink(2, 16, 'bb\ncb\ncb\nbb')
        else:
            ink(-2, 5, TAILS[1])
            ink(-5, 15+(0,1,3,4)[frame] if row == 4 else 13+abs(step), FRONT_FUR)
    return tile.finish((row == 3) != (frame == 3 and row in (0,3)))


if __name__ == '__main__':
    pack('posture.png', 2, 8, 64, posture)
    pack('friday.png', 8, 39, 64, lambda row, frame: person(row//4, row%4, frame))
    pack('marmalade.png', 5, 8, 32, lambda row,f: kitten(row, f if row in (0,3) or f<4 else 1))
