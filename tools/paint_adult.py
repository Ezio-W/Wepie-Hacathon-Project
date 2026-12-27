"""Six-year-old marmalade, profile frames. Same ink scale, bib and cream tail tip."""
from paint_cast import Tile, FUR, CAT_FACE, FRONT_FUR, pack


def adult(row, frame):
    tile = Tile(FUR, 40)
    ink = tile.ink
    if frame in (31, 32):
        # A tucked paw under the cheek and a tail wrapped around the nose.
        # Only the flank rises on the inhale, never the chin or the paws.
        ink(-14, 22-(frame-31), """
.....bbcbccbcccbb
...bcccdbddbddddcbb
..bcddcdbdddccddddcb
.bccddcddddddcdddbbc
.bcddcddddddbddddccdc
bccddbccdddddccddddcdi
bcbccdbdddddiiijjjjkkj
bcdccddcddghhijjjjkkkj
bccdbddddcghhijijjkkjji
bbccbdccccghhijjikkjjii
.bcccbddccghhiiiiiiihh
..bcccccccgghhhhhh
""")
        ink(1, 32, 'hijjjj.hijjjj\nhjjkkjhijjkkj\n.iiiih..ihhh')
        ink(3, 23, CAT_FACE)
        ink(6, 29, 'jjjjjjjj\nlljkjjll')
        ink(-14, 28, """
bccdb
bcccdcc
.bccddcc
..bccddddcc
...bccddccddcbccjjji
.....bccdbdddcccjjkkj
.......bbbbbbccjjjji
""")
        return tile.finish(bool(row))
    low = frame >= 19
    if low:
        frame -= 21 if frame >= 33 else 19
    if frame >= 16:
        # Flopped across her knees. Face toward the camera; the pale
        # tip curls back along the hem rather than trailing off the lap.
        ink(-14, 21, """
.....bbcbccbcccbb
...bcccdbddbddddcbb
..bcddcdbdddccddddcb
.bccddcddddddcdddbbc
.bcddcddddddbddddccdc
bccddbccdddddccddddcdi
bcbccdbdddddiiijjjjkkj
bcdccddcddghhijjjjkkkj
bccdbddddcghhijijjkkjji
bbccbdccccghhijjikkjjii
.bcccbddccghhiiiiiiihh
..bcccccccgghhhhhh
""")
        ink(-16, 25, """
.bc
bcdb
bccb
bccdb
.bcdddbb
..bccddddcbccjjji
...bccdbddcccjjkkj
.....bbbbbbccjjjji
""")
        ink(1, 29, 'jjjjj.hijjjj\nhjjkkjhijjkkj\n.iiiih..ihhh')
        y = 16 if frame == 18 else 18
        ink(3, y, FRONT_FUR)
        if frame != 16:
            ink(4, y+6, 'jjjjjjjjj\nllljkjlll')
        if frame == 18:
            ink(5, y+8, 'jkjokkj\n.illli\n.illli\n.ilnli\n.innni\n..hih')
        return tile.finish(bool(row))
    if frame >= 14:
        # Sitting on the bottle cap: curled tail, tucked hindquarters.
        ink(-16, 19, """
.......bccdbccddddi
.....bcccdbddbddddijj
....bcdbdcdddccdddijjj
...bcddcdddccddddijjjj
..bccddcdddddddijjjjjj
..bccddbccdddddijjkkjj
..bcbccdbdddddiiijjkjj
.bccddcddddddghijijjij
.bcdccdddcddghhijijjij
.bcccdbddddcghhijijjij
.bccccbdddccghhijijjij
..bcccbddcccghhijijjij
...bcccccccgghiijijjij
....bbcccgghhhijjijjij
......aghhihhijjkjjkkkj
.............hiiihhiiii
""")
        ink(-18, 28, """
.bc
bcdb
.bcdbbc
..bccdbbbbbcccjjji
....bccdcdccccjjkkj
......bbbbbbccjjjji
""")
        ink(-3, 10, CAT_FACE)
        if frame == 15:
            ink(0, 16, 'jjjjjjjj\nlljkjjll')
        return tile.finish(bool(row))
    if frame >= 12:
        # Lean against the paper sack. The hind feet stay on the rug;
        # the near paw hooks over the edge, the nose dips behind it.
        if low:
            ink(-19, 22, '.....bccdb\n....bcdb\n...bcdb\n...bcdb\n..bccb\n..bcb\n..bdb\n..bcb\n..ij\n.jkk\njkki\n.ii')
        else:
            ink(-18, 10, '.jjj\njkkhi\nii.gg\n..cd\n..bc\n..dc\n..bcd\n..bc\n..bc\n..bc\n..bcd\n...bcc\n....bcc\n.....bcc')
        ink(-8, 26, 'ggi\nghi\nghi\nhii\nhii\nhii\nhji\nhiji\nhiii')
        ink(-12, 11, """
..............bccddbc
...........bccddbcdddc
........bccddbddddbdcd
.....bccdddbcdddddbcdi
...bccdbddbcdccdddcdijj
.bcccdbdddcdddddddddijj
bcddcdbddddccccdbddijkkj
bccddbdddddcbdddbdijkkj
bcbccddddddcdddddijjjj
bcdccddiiiiijjjjjjjkkj
bciihhijijjjjjhhhhhhi
.bghhijjjjjjjjhhh
.bghiihhjiiihh
.ccddiihhhhg
.ccddiighhg
.bccddiiih
.bccdiihh
.bcddijj
.bcddi
.bcdi
.bcdi
.bdi
.hij
.hij
.jkkj
.hiii
""")
        ink(6, 6 if frame == 12 else 8, CAT_FACE)
        ink(9, 12 if frame == 12 else 14, 'jjjjjjjj\nlljkjjll')
        ink(4, 17, 'jjjjjjjjjj\njjkjjjjkkkj\nijkjjjhijjj\nihhh...hhi')
        return tile.finish(bool(row))
    # walk, wait, blink, look up, eat, knead, call, glance back, tail flick
    step = [-2, 0, 2, 0][frame] if frame < 4 else 0
    bob = 1 if step else 0
    reach = 3 if frame == 8 else 0
    eat = frame in (6, 7)
    lift = 2 if frame == 4 else 0
    if low:
        ink(-19, 21-bob, """
......bcdb
.....bcdb
....bcdb
...bcdc
..bccb
..bdb
..bcb
..bdb
..bcb
""")
        ink(-19, 28-bob, 'jjbc\nkjji\n.ii' if frame == 11 else '..cc\n..ij\n.jkk\njkki\n.ii')
    else:
        for j in range(3):
            x = -10-j*2
            ink(x, 24-j*2-bob, 'bc\nbdc\n.bdc\n..bc')
        if frame == 11:
            ink(-18, 14-bob, '.jj\njkkj\nid.c\n.ccb\n.bcc\n..cc\n..bc\n..bc\n..bc')
        else:
            ink(-18, 11-bob, '.jjj\njkkhi\nii.gg\n..cd\n..bc\n..dc\n..bcd\n..bc\n..bc\n..bc\n..bc')
    # Longer legs; rear pair lag a half stride behind the forepaws.
    for x in (-7+step, 5-step):
        ink(x-2, 26-bob, 'ggi\nghi\nghi\nhii\nhii\nhii\nhji\nhii\nhiji')
    ink(-12, 19-bob, """
...bccbddcbcccccb
.bcccdbbdddccdbddbc
bcddcdbddddccccdbddc
bccddbdddddcbdddbdddc
ccbcddcddddcdddddcdijj
bcdbccddddddiiiiijjjjj
bcdccddiiiiijjjjjjkkjj
bciihhijijjjjjjjjjjkkj
.bghhijjjjjjjjjjjjjjkj
.bghiihhjiiiiiihhhijjj
..aghhggggggggghhgihhi
""")
    ink(-11-step, 26, 'ccddi\nbcddi\nbcdi\nbcdi\n.bdi\n.hij\n.hij\n.jkkj\n.hiii')
    ink(5+step, 26-reach, 'jjjj\njjkj\njkkj\nijkj\nijkj\n.hij\n.hij\n.jkkj\n.hiii')
    if reach:
        ink(7, 29, 'ijjjjj\nhhijkkj\n..hiiii')
    if eat:
        ink(7, 22, 'cdddij\nccdjji\n.dijjji\n.iijjjji\n..ijjjji')
    x = -1 if frame == 10 else 4
    y = 22+(frame-6)*2 if eat else 14-bob-lift
    ink(x, y, CAT_FACE if frame != 4 else FRONT_FUR, frame == 10)
    if frame == 5 or eat:
        ink(x+3, y+6, 'jjjjjjjj\nlljkjjll')
    if frame == 9:
        ink(x+6, y+9, 'llm\n.lo')
    return tile.finish(bool(row))


if __name__ == '__main__':
    pack('adult.png', 2, 35, 40, adult)
