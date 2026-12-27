"""Second Friday: a shuttered storefront patch and a fall coat for the walker.
Run after paint_home.py and paint_cast.py. Neither source atlas is modified.
"""
from PIL import Image
import paint_home as p
from paint_home import box, line, fade, r, pick, OUT


def shutter():
    p.page(252, 236)
    # Faded painted tiles where the long sign used to hang.
    box('181c38', 0, 62, 251, 174)
    p.brick(0, 62, 251, 172, ['323857','373e5c','383958'], 19, 8)
    box('4b4b69', 5, 66, 236, 42)
    p.brick(6, 67, 234, 40, ['636582','60657f','5b6079','60627b'], 19, 8)
    for x in (10, 113, 232):
        for y in (70, 101):
            box('a19a9d', x, y+1, 3, 3)
            box('342f4b', x, y, 3, 3)
            line('584660', x+1, y+3, x+1, y+r(5, 11))
    for _ in range(140):
        box(pick(['777389','504f70']), r(7, 233), r(68, 105), r(1, 4), 1)
    for x in (13, 231):
        box('242842', x, 107, 4, 7)
        box('6e6a89', x, 111, 6, 2)
    # A rolled steel shutter, its bottom rail and padlock.
    box('14152c', 9, 114, 230, 122)
    fade('464561','23273d', 13, 115, 222, 12)
    box('817289', 13, 115, 222, 1)
    fade('323859','535878', 18, 131, 211, 95)
    for y in range(133, 228, 6):
        box('272941', 18, y, 212, 2)
        box('696985', 19, y+2, 211, 1)
        for _ in range(12):
            box('434362', r(21, 215), y+2, r(2, 10), 1)
    for x in (13, 228):
        box('1b1d36', x, 125, 8, 107)
        box('505573', x, 128, 4, 103)
    box('6b6780', 18, 227, 212, 3)
    box('171d36', 119, 223, 11, 9)
    box('cb9171', 121, 226, 6, 5)
    # Torn paper, inset steps and a loop of disconnected cable.
    box('aea2a0', 191, 148, 19, 23)
    box('574c68', 193, 152, 14, 3)
    for y in (158, 161, 164):
        box('78657a', 194, y, r(6, 14), 1)
    p.poly('d8b7a7', 203, 171, 210, 164, 210, 171)
    line('18162d', 45, 105, 45, 112, 50, 117, 57, 117, 63, 110, 63, 104, w=2)
    box('5c5671', 9, 233, 231, 2)
    p.glow(249, 100, 42, 110, [45, 7, 50])
    p.glow(120, 233, 96, 24, [38, 4, 8])
    p.finish('lateShop')


def coat():
    sheet = Image.open(OUT / 'friday.png').convert('RGBA')
    # Only the protagonist's four directions. Retain hair, face and hands.
    coat = Image.new('RGBA', (sheet.width, 320))
    coat.paste(sheet.crop((0, 0, sheet.width, 256)))
    # The last row bridges standing and sitting on the planter.
    poses = Image.open(OUT / 'posture.png').convert('RGBA')
    coat.paste(poses.crop((0, 0, poses.width, 64)), (0, 256))
    colors = dict(zip('ABCDEFlmn', ['322938','514049','77554c','a47654',
                                     'cd9868','f0c487','847082','a4979d','d5c6ae']))
    src = dict(zip('ABCDEFlmn', ['1b243b','243650','31506a','426c85',
                                  '6795a3','a8c2bc','e9b778','ffdb91','fff2c2']))
    convert = {bytes.fromhex(src[k]): tuple(bytes.fromhex(v))+(255,) for k, v in colors.items()}
    pixels = coat.load()
    for y in range(coat.height):
        if y % 64 < 29:
            continue
        for x in range(coat.width):
            pixels[x, y] = convert.get(bytes(pixels[x, y][:3]), pixels[x, y])
    coat.save(OUT / 'autumn.png', optimize=True)


if __name__ == '__main__':
    shutter()
    coat()
