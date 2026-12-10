# draws the site's gifs into public/gifs/. original pixel art, nothing
# borrowed.
# every animated gif also gets a still png, served to visitors who ask for
# reduced motion (see the Gif component in app/components/gif.tsx).
#
#   python scripts/draw-gifs.py        (needs pillow)
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "gifs"
OUT.mkdir(parents=True, exist_ok=True)
# pillow's built-in 6x11 bitmap font. load_default() would hand back a
# truetype one in newer pillow, antialiased and badly spaced at this size.
FONT = ImageFont.load_default_imagefont()

BLACK, WHITE, SILVER, GREY = (0, 0, 0), (255, 255, 255), (192, 192, 192), (128, 128, 128)
NAVY, BLUE, TEAL, YELLOW, PINK = (0, 0, 128), (0, 0, 238), (0, 128, 128), (255, 221, 0), (224, 120, 154)


def save(name, frames, ms):
    """an animated gif plus its still; a one-frame list saves a plain gif"""
    frames = [f.convert("P", palette=Image.ADAPTIVE, colors=16) for f in frames]
    if len(frames) == 1:
        frames[0].save(OUT / f"{name}.gif")
    else:
        frames[0].save(OUT / f"{name}.gif", save_all=True, append_images=frames[1:], duration=ms, loop=0)
        frames[0].save(OUT / f"{name}-still.png")
    print(name, frames[0].size, len(frames), "frame(s)")


# ── a pixel font ────────────────────────────────────────────────────────
# 5 wide, 9 tall: two rows of ascender, five of x-height, two of descender.
# pillow's built-in font reads as a terminal, and badges and blinkies were
# lettered in something smaller and rounder. it lives inside the gifs only,
# so it is not a fourth font on the site. each glyph: (first row, rows).
# "*" is a heart.
GLYPHS = {
    " ": (0, "..."),
    "a": (2, ".###./....#/.####/#...#/.####"),
    "b": (0, "#..../#..../####./#...#/#...#/#...#/####."),
    "c": (2, ".###./#...#/#..../#...#/.###."),
    "d": (0, "....#/....#/.####/#...#/#...#/#...#/.####"),
    "e": (2, ".###./#...#/#####/#..../.###."),
    "f": (0, "..##/.#../###./.#../.#../.#../.#.."),
    "g": (2, ".####/#...#/#...#/#...#/.####/....#/.###."),
    "h": (0, "#..../#..../####./#...#/#...#/#...#/#...#"),
    "i": (0, "#/./#/#/#/#/#"),
    "j": (0, "..#/.../..#/..#/..#/..#/..#/..#/##."),
    "k": (0, "#.../#.../#..#/#.#./##../#.#./#..#"),
    "l": (0, "#/#/#/#/#/#/#"),
    "m": (2, "##.#./#.#.#/#.#.#/#.#.#/#.#.#"),
    "n": (2, "####./#...#/#...#/#...#/#...#"),
    "o": (2, ".###./#...#/#...#/#...#/.###."),
    "p": (2, "####./#...#/#...#/#...#/####./#..../#...."),
    "q": (2, ".####/#...#/#...#/#...#/.####/....#/....#"),
    "r": (2, "#.##/##../#.../#.../#..."),
    "s": (2, ".####/#..../.###./....#/####."),
    "t": (0, ".#../.#../####/.#../.#../.#../..##"),
    "u": (2, "#...#/#...#/#...#/#...#/.####"),
    "v": (2, "#...#/#...#/#...#/.#.#./..#.."),
    "w": (2, "#...#/#.#.#/#.#.#/#.#.#/.#.#."),
    "x": (2, "#...#/.#.#./..#../.#.#./#...#"),
    "y": (2, "#...#/#...#/#...#/#...#/.####/....#/.###."),
    "z": (2, "#####/...#./..#../.#.../#####"),
    "C": (0, ".###./#...#/#..../#..../#..../#...#/.###."),
    "!": (0, "#/#/#/#/#/./#"),
    ",": (6, ".#/#."),
    "+": (3, ".#./###/.#."),
    ":": (3, "#/././#"),
    ">": (2, "#../.#./..#/.#./#.."),
    "\\": (0, "#../#../.#./.#./.#./..#/..#"),
    "*": (1, ".##.##./#######/#######/.#####./..###../...#..."),
    "0": (0, ".###./#...#/#..##/#.#.#/##..#/#...#/.###."),
    "1": (0, "..#../.##../..#../..#../..#../..#../.###."),
    "2": (0, ".###./#...#/....#/...#./..#../.#.../#####"),
    "3": (0, "####./....#/....#/.###./....#/....#/####."),
    "4": (0, "...#./..##./.#.#./#..#./#####/...#./...#."),
    "5": (0, "#####/#..../####./....#/....#/#...#/.###."),
    "6": (0, ".###./#..../#..../####./#...#/#...#/.###."),
    "7": (0, "#####/....#/...#./..#../..#../..#../..#.."),
    "8": (0, ".###./#...#/#...#/.###./#...#/#...#/.###."),
    "9": (0, ".###./#...#/#...#/.####/....#/....#/.###."),
}
for ch, (top, rows) in GLYPHS.items():
    rows = rows.split("/")
    assert len({len(r) for r in rows}) == 1 and top + len(rows) <= 9, ch


def text_w(text):
    return sum(len(GLYPHS[c][1].split("/")[0]) + 1 for c in text) - 1


def draw_text(d, x, y, text, fill, shadow=None, heart=None):
    if shadow:
        draw_text(d, x + 1, y + 1, text, shadow, heart=shadow)
    for c in text:
        top, rows = GLYPHS[c]
        rows = rows.split("/")
        for dy, row in enumerate(rows):
            for dx, bit in enumerate(row):
                if bit == "#":
                    d.point((x + dx, y + top + dy), fill=(heart or fill) if c == "*" else fill)
        x += len(rows[0]) + 1


def sprite(d, x, y, rows, pal):
    """pixel art from strings: one character a pixel, '.' is see-through"""
    assert len({len(r) for r in rows}) == 1, rows
    for dy, row in enumerate(rows):
        for dx, c in enumerate(row):
            if c != ".":
                d.point((x + dx, y + dy), fill=pal[c])


def gradient(size, top, bottom, bands=4):
    """top to bottom in a few hard bands, the way a 16-colour gif did it"""
    img = Image.new("RGB", size, top)
    d = ImageDraw.Draw(img)
    for y in range(size[1]):
        t = int(y * bands / size[1]) / (bands - 1)
        d.line([0, y, size[0], y], fill=tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    return img, d


# ── 88x31 buttons ───────────────────────────────────────────────────────
BOOK = [
    ".kkkkkk.kkkkkk.",
    "kwwwwwwkwwwwwwk",
    "kwbbbbwkwbbbbwk",
    "kwwwwwwkwwwwwwk",
    "kwbbbbwkwbbbbwk",
    "kwwwwwwkwwwwwwk",
    "kwbbbbwkwbbbwwk",
    "kwwwwwwkwwwwwwk",
    "kkkkkkkkkkkkkkk",
]
PAD = [
    ".kkkkkkkkk.",
    "kBBBBBBBBBk",
    "kBBBBBBBBBk",
    "kwwwwwwwwwk",
    "kwgggggggwk",
    "kwwwwwwwwwk",
    "kwgggggggwk",
    "kwwwwwwwwwk",
    "kwgggggwwwk",
    "kwwwwwwwwwk",
    "kwwwwwwwwwk",
    ".kkkkkkkkk.",
]
MONITOR = [
    ".kkkkkkkkkkkkk.",
    "ksssssssssssssk",
    "ksTTTTTTTTTTTsk",
    "ksTwTTTTTTTTTsk",
    "ksTTTTTTTTTTTsk",
    "ksTwTTTTTTTTTsk",
    "ksTTTTTTTTTTTsk",
    "ksssssssssssssk",
    ".kkkkkkkkkkkkk.",
    ".....ksssk.....",
    "...kkkkkkkkk...",
]
CAT = [
    "kk.........kk",
    "kok.......kok",
    "kookkkkkkkook",
    "koooooooooook",
    "kookoooookook",
    "koooooooooook",
    "kooooopoooook",
    "kooookokooook",
    ".koooooooook.",
    "..kkkkkkkkk..",
]
ICON_PAL = {
    "k": BLACK, "w": WHITE, "b": (120, 140, 200), "B": (60, 110, 220), "g": (150, 150, 150),
    "s": SILVER, "T": TEAL, "o": (240, 160, 60), "p": PINK,
}


def button(lines, top, bottom, fg, icon, shadow=None, flash=None):
    """the classic badge: a bevelled 88x31, an icon on the left, two lines of text"""
    img, d = gradient((88, 31), top, bottom)
    d.rectangle([0, 0, 87, 30], outline=BLACK)
    d.line([1, 1, 86, 1], fill=WHITE)
    d.line([1, 1, 1, 29], fill=WHITE)
    d.line([1, 29, 86, 29], fill=GREY)
    d.line([86, 1, 86, 29], fill=GREY)
    sprite(d, 5, (31 - len(icon)) // 2, icon, ICON_PAL)
    left = 5 + len(icon[0]) + 3
    for i, text in enumerate(lines):
        w = text_w(text)
        assert w <= 84 - left, (text, w)
        draw_text(d, left + (84 - left - w) // 2, 5 + i * 11, text, flash if (flash and i == 1) else fg, shadow)
    return img


save("made-with-notepad", [button(["made with", "notepad"], WHITE, (205, 215, 235), BLACK, PAD)], 0)
save("best-viewed", [button(["best viewed", "at 800x600"], (0, 0, 170), (0, 0, 80), WHITE, MONITOR, BLACK)], 0)
save("cat-powered", [button(["powered by", "one cat"], (0, 160, 160), (0, 96, 96), WHITE, CAT, BLACK)], 0)
save(
    "sign-guestbook",
    [
        button(["sign my", "guestbook!"], (255, 240, 120), (255, 190, 0), BLACK, BOOK),
        button(["sign my", "guestbook!"], (255, 240, 120), (255, 190, 0), BLACK, BOOK, flash=(200, 0, 0)),
    ],
    500,
)


# ── blinkies ────────────────────────────────────────────────────────────
# 150x20. a ring of bulbs that chase round the edge, small pixel lettering
# with a shadow, and one thing that moves besides the bulbs. three frames at
# 300ms: nothing flashes faster than twice a second.
RING = [(x, 2) for x in range(2, 147, 4)] + [(146, 7), (146, 11)] + [(x, 16) for x in range(146, 1, -4)] + [(2, 11), (2, 7)]
SPARK = [
    ["..w..", "..w..", "wwwww", "..w..", "..w.."],
    [".....", "..w..", ".www.", "..w..", "....."],
    [".....", ".....", "..w..", ".....", "....."],
]
NOTE = ["...nn..", "...n.n.", "...n..n", "...n...", "...n...", ".nnn...", "nnnn...", ".nn...."]


def blinky(text, top, bottom, fg, shadow, bulbs, phase, heart=None):
    """the frame every blinky shares; returns the text's left and right edge too"""
    img, d = gradient((150, 20), top, bottom)
    d.rectangle([0, 0, 149, 19], outline=BLACK)
    for i, (x, y) in enumerate(RING):
        d.rectangle([x, y, x + 1, y + 1], fill=bulbs[(i - phase) % len(bulbs)])
    w = text_w(text)
    a = (150 - w) // 2
    draw_text(d, a, 5, text, fg, shadow, heart)
    return img, d, a, a + w


def blinky_c(p):
    hot = (230, 0, 60)
    img, d, a, b = blinky("i * C, not C++", (255, 222, 236), (255, 150, 190), (130, 0, 70), WHITE,
                          [WHITE, (255, 60, 120), (255, 170, 205)], p, heart=[hot, (255, 110, 150), hot][p])
    for x, k in ((a - 50, 2), (a - 32, 0), (a - 14, 1), (b + 9, 2), (b + 27, 1), (b + 45, 0)):
        sprite(d, x, 7, SPARK[(k + p) % 3], {"w": WHITE})
    return img


def blinky_osu(p):
    img, d, a, b = blinky("click the circles!", (235, 70, 150), (175, 20, 100), WHITE, (90, 0, 50),
                          [WHITE, (255, 225, 240), (120, 200, 255)], p)
    fills = [(120, 200, 255), (255, 240, 120), (160, 240, 160)]
    d.ellipse([a - 17, 6, a - 9, 14], fill=fills[p], outline=WHITE)
    d.ellipse([b + 9, 6, b + 17, 14], fill=fills[(p + 1) % 3], outline=WHITE)
    return img


def blinky_vim(p):
    green = (0, 255, 0)
    img, d, a, b = blinky("how do i use vim again", BLACK, (0, 40, 0), green, None, [green, (0, 130, 0), (0, 60, 0)], p)
    if p < 2:  # a block cursor: on for two frames, off for one
        d.rectangle([b + 2, 5, b + 6, 11], fill=green)
    return img


def blinky_jpop(p):
    img, d, a, b = blinky("jpop on repeat", (50, 30, 150), (130, 30, 140), WHITE, (20, 0, 70),
                          [(0, 220, 255), (255, 130, 205), WHITE], p)
    sprite(d, a - 14, 5 + (p == 1), NOTE, {"n": (0, 220, 255)})
    sprite(d, b + 7, 5 + (p != 1), NOTE, {"n": (255, 130, 205)})
    return img


# russell's own, so they say things about him. reword them here and in
# BLINKIES in app/components/home-editor.tsx.
for name, draw in (("blinky-c", blinky_c), ("blinky-osu", blinky_osu), ("blinky-vim", blinky_vim), ("blinky-jpop", blinky_jpop)):
    save(name, [draw(p) for p in range(3)], 300)


# ── under construction ──────────────────────────────────────────────────
WARN = [
    "......kk......",
    ".....kyyk.....",
    ".....kyyk.....",
    "....kykkyk....",
    "....kykkyk....",
    "...kyykkyyk...",
    "...kyykkyyk...",
    "..kyyykkyyyk..",
    "..kyyyyyyyyk..",
    ".kyyyykkyyyyk.",
    ".kyyyyyyyyyyk.",
    "kkkkkkkkkkkkkk",
]


def construction(shift):
    """hazard stripes marching top and bottom, a warning sign either side"""
    w, h = 176, 34
    img, d = gradient((w, h), (255, 236, 110), (255, 196, 0))
    for band_top in (1, h - 8):
        for x in range(-16, w + 16, 16):
            d.polygon(
                [(x + shift, band_top), (x + shift + 7, band_top), (x + shift, band_top + 6), (x + shift - 7, band_top + 6)],
                fill=BLACK,
            )
    d.line([0, 8, w, 8], fill=BLACK)
    d.line([0, h - 9, w, h - 9], fill=BLACK)
    text = "under construction"
    tw = text_w(text)
    x = (w - tw) // 2
    draw_text(d, x, 12, text, BLACK, WHITE)
    pal = {"k": BLACK, "y": (255, 221, 0)}
    sprite(d, x - 22, 11, WARN, pal)
    sprite(d, x + tw + 8, 11, WARN, pal)
    d.rectangle([0, 0, w - 1, h - 1], outline=BLACK)
    return img


save("under-construction", [construction(s) for s in (0, 4, 8, 12)], 180)


# ── the home page's computer ────────────────────────────────────────────
# stands where an ascii drawing used to: a beige tower-and-crt in the badges'
# style, a prompt on its screen, the cursor blinking. 48x44, shown at 2x.
def hero_pc(cursor):
    beige, shade, dark = (226, 218, 196), (186, 176, 150), (120, 112, 92)
    img = Image.new("RGB", (48, 44), WHITE)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([5, 1, 42, 28], radius=3, fill=beige, outline=BLACK)       # monitor
    d.line([7, 26, 40, 26], fill=shade)
    d.rectangle([9, 4, 38, 22], fill=(0, 0, 110), outline=BLACK)                    # screen
    d.line([10, 5, 37, 5], fill=(40, 40, 170))
    draw_text(d, 12, 8, "C:\\>", WHITE)
    if cursor:
        d.rectangle([12 + text_w("C:\\>") + 2, 15, 12 + text_w("C:\\>") + 6, 16], fill=WHITE)
    d.point([(38, 25)], fill=(0, 220, 0))                                           # power light
    d.rectangle([19, 29, 28, 31], fill=shade, outline=BLACK)                        # neck
    d.rounded_rectangle([2, 32, 45, 42], radius=2, fill=beige, outline=BLACK)       # the box
    d.line([4, 40, 43, 40], fill=shade)
    d.rectangle([6, 35, 21, 37], fill=dark, outline=BLACK)                          # floppy slot
    d.rectangle([24, 35, 33, 37], fill=shade, outline=BLACK)                        # cd tray
    d.point([(38, 36), (39, 36)], fill=(0, 220, 0))
    d.point([(41, 36), (42, 36)], fill=(255, 170, 0))
    return img.resize((96, 88), Image.NEAREST)


save("hero-pc", [hero_pc(True), hero_pc(False)], 500)


# ── the spinning globe ──────────────────────────────────────────────────
# the 1997 clip-art kind: a shaded sphere, blue sea, green land, a white
# highlight, too few colours. the world is a hand-drawn 60x30 grid (6 degrees
# a cell, north at the top, 180W at the left), so the coastlines are wrong in
# the way a low-quality gif's should be.
import math

WORLD = [
    "............................................................",
    "...............#####.######......#............#.............",
    "..........########..#######............##....####...........",
    "##.#################.######.....#########################...",
    "...############...###..##..##..############################.",
    "....#...#######..####........#.####################.....#...",
    ".........############.......#####################.......#...",
    ".........###########..........#######################.......",
    ".........#########..........#########################.......",
    "..........#######...........####################.##.........",
    "...........###..#..........#######################..........",
    "............##.#.##........##########.####.####.............",
    "..............##...........##########.##..##..##..#.........",
    "................####.......###########....#...#...#.........",
    ".................#####.........#######........####..........",
    "................########.......######.........#####.###.....",
    ".................########.......#####..........##....##.....",
    ".................#######........#####.##..........#####.....",
    "..................######........####.#...........######.....",
    "..................####..........####.............#######....",
    "..................####...........##..............##.####....",
    ".................###.................................##...#.",
    ".................##...................................#..##.",
    ".................##.........................................",
    "............................................................",
    "...................##.......................................",
    ".................####.........###########################...",
    "#####################.....##############################....",
    "############################################################",
    "############################################################",
]
assert all(len(row) == 60 for row in WORLD) and len(WORLD) == 30


def land(lat, lon):
    """how much land is at this point, 0..1: the grid, sampled smoothly so
    the coast is a curve and not a staircase"""
    x = (lon + 180) / 6 - 0.5
    y = (90 - lat) / 6 - 0.5
    x0, y0 = math.floor(x), math.floor(y)
    fx, fy = x - x0, y - y0
    total = 0.0
    for dy, wy in ((0, 1 - fy), (1, fy)):
        for dx, wx in ((0, 1 - fx), (1, fx)):
            row = min(29, max(0, y0 + dy))
            total += wx * wy * (WORLD[row][(x0 + dx) % 60] == "#")
    return total


def globe(turn, size=120, tilt=math.radians(18), bg=WHITE):
    img = Image.new("RGB", (size, size), bg)
    px = img.load()
    r = size / 2 - 2
    light = (-0.45, 0.55, 0.70)  # from the upper left, like every 90s render
    for py in range(size):
        for qx in range(size):
            x, y = (qx - size / 2 + 0.5) / r, (size / 2 - py - 0.5) / r
            if x * x + y * y > 1:
                continue
            z = math.sqrt(1 - x * x - y * y)
            shade = max(0.0, x * light[0] + y * light[1] + z * light[2])
            # lean the axis back, then spin about it
            y2, z2 = y * math.cos(tilt) - z * math.sin(tilt), y * math.sin(tilt) + z * math.cos(tilt)
            lat = math.degrees(math.asin(max(-1, min(1, y2))))
            lon = (math.degrees(math.atan2(x, z2)) + turn + 180) % 360 - 180
            if land(lat, lon) > 0.5:
                base = (70, 190, 80) if abs(lat) < 66 else (235, 245, 245)
            else:
                base = (20, 110, 235)
            k = 0.45 + 0.85 * shade
            gloss = 255 * max(0.0, shade - 0.86) * 5.5  # the plastic highlight
            edge = 0.55 + 0.45 * min(1.0, z * 2.2)  # darker toward the rim
            px[qx, py] = tuple(min(255, int(c * k * edge + gloss)) for c in base)
    return img


FRAMES = 24
save("globe", [globe(360 * i / FRAMES) for i in range(FRAMES)], 110)



# ── cursors ─────────────────────────────────────────────────────────────
# the site's own pointer and hand, drawn pixel by pixel. png, not svg: safari
# will not take an svg cursor. X is the black outline, o the white inside.
CURSORS = Path(__file__).resolve().parent.parent / "public" / "cursors"
CURSORS.mkdir(parents=True, exist_ok=True)

ARROW = [
    "X...........",
    "XX..........",
    "XoX.........",
    "XooX........",
    "XoooX.......",
    "XooooX......",
    "XoooooX.....",
    "XooooooX....",
    "XoooooooX...",
    "XooooooooX..",
    "XoooooXXXXX.",
    "XooXooX.....",
    "XoX.XooX....",
    "XX..XooX....",
    "X....XooX...",
    ".....XooX...",
    "......XooX..",
    "......XooX..",
    ".......XX...",
]

HAND = [
    ".....XX..........",
    "....XooX.........",
    "....XooX.........",
    "....XooX.........",
    "....XooX.........",
    "....XooXXX.......",
    "....XooXooXXX....",
    "....XooXooXooXX..",
    "XXX.XooXooXooXoX.",
    "XooXXooooooooXooX",
    "XoooXoooooooooooX",
    ".XooXoooooooooooX",
    "..XoooooooooooooX",
    "..XoooooooooooooX",
    "...XooooooooooooX",
    "...XoooooooooooX.",
    "....XooooooooooX.",
    "....XooooooooooX.",
    ".....XooooooooX..",
    ".....XooooooooX..",
    ".....XXXXXXXXXX..",
]


def cursor(name, rows):
    img = Image.new("RGBA", (max(len(r) for r in rows), len(rows)), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = (0, 0, 0, 255) if ch == "X" else (255, 255, 255, 255)
    img.save(CURSORS / f"{name}.png")
    print("cursor", name, img.size)


cursor("arrow", ARROW)
cursor("hand", HAND)


# ── page icons ──────────────────────────────────────────────────────────
# 16x16, one per page: the small icons of a 98 file list, in the badges'
# style (flat colour, black outline). they sit in the nav rows and in the
# main window's title bar. the outline is added afterwards, round whatever
# was painted. a new page needs one here, named after its nav label.
ICONS = Path(__file__).resolve().parent.parent / "public" / "icons"
ICONS.mkdir(parents=True, exist_ok=True)
RED, CREAM, BROWN, SKY, GREEN = (210, 50, 50), (255, 240, 200), (140, 85, 45), (60, 110, 220), (0, 150, 70)
GOLD, PALE, LIME, HOT = (255, 210, 70), (245, 245, 235), (0, 255, 0), (255, 160, 200)


def icon(name, paint, outline=True):
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def r(x0, y0, x1, y1, c):
        d.rectangle([x0, y0, x1, y1], fill=c)

    def p(c, *pts):
        for pt in pts:
            d.point(pt, fill=c)

    paint(r, p, d)
    if outline:
        src = img.copy().load()
        for y in range(16):
            for x in range(16):
                if src[x, y][3] == 0 and any(
                    0 <= x + dx < 16 and 0 <= y + dy < 16 and src[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                ):
                    img.putpixel((x, y), BLACK + (255,))
    img.save(ICONS / f"{name}.png")
    print("icon", name)


def overview(r, p, d):  # a house: it is the home page
    for i in range(6):
        r(7 - i, 2 + i, 8 + i, 2 + i, RED)
    r(3, 8, 12, 13, CREAM)
    r(7, 10, 8, 13, BROWN)
    r(4, 9, 5, 10, SKY)
    r(10, 9, 11, 10, SKY)


def writing(r, p, d):  # a page and a pencil
    r(2, 1, 10, 13, WHITE)
    for y in (4, 6, 8, 10):
        r(4, y, 8, y, GREY)
    for i in range(6):
        p(YELLOW, (8 + i, 12 - i), (9 + i, 12 - i))
    p(PINK, (13, 6), (14, 6), (14, 7))
    p(BROWN, (7, 13))


def digest(r, p, d):  # a newspaper
    r(2, 3, 13, 12, PALE)
    r(3, 4, 12, 5, (60, 60, 60))
    r(3, 7, 6, 10, SKY)
    for y in (7, 9):
        r(8, y, 12, y, GREY)
    r(3, 12, 12, 12, PALE)
    r(8, 11, 12, 11, GREY)


def library(r, p, d):  # three spines
    r(2, 2, 5, 13, RED)
    r(6, 4, 9, 13, SKY)
    r(10, 3, 13, 13, GREEN)
    r(2, 5, 5, 5, WHITE)
    r(6, 7, 9, 7, WHITE)
    r(10, 6, 13, 6, WHITE)
    r(5, 2, 5, 13, (150, 30, 30))
    r(9, 4, 9, 13, (40, 70, 160))


def projects(r, p, d):  # a folder
    r(2, 3, 6, 4, (225, 170, 40))
    r(2, 5, 13, 12, GOLD)
    r(3, 6, 12, 6, (255, 240, 170))
    r(2, 12, 13, 12, (225, 170, 40))


def guestbook(r, p, d):  # the open book from its badge
    sprite(d, 0, 3, BOOK, ICON_PAL)


def vim(r, p, d):  # a terminal
    r(1, 2, 14, 13, SILVER)
    r(1, 2, 14, 3, NAVY)
    r(2, 5, 13, 12, BLACK)
    p(LIME, (4, 7), (5, 8), (4, 9), (7, 10), (8, 10), (9, 10))


def bonsai(r, p, d):  # the pink tree
    r(4, 2, 11, 6, HOT)
    r(3, 3, 12, 5, HOT)
    p((255, 215, 232), (5, 3), (9, 4), (7, 2), (11, 4))
    r(7, 7, 8, 10, BROWN)
    r(5, 11, 10, 13, (190, 110, 60))


def games(r, p, d):  # a gamepad
    grey = (95, 95, 115)
    r(2, 5, 13, 11, grey)
    r(1, 6, 14, 10, grey)
    p(WHITE, (4, 8), (5, 8), (6, 8), (5, 7), (5, 9))
    p((255, 80, 80), (11, 7), (12, 7))
    p((80, 200, 255), (9, 9), (10, 9))


def paint(r, p, d):  # a brush, loaded
    for i in range(6):
        p(BROWN, (11 - i, 2 + i), (12 - i, 2 + i))
    p(SILVER, (5, 8), (6, 8), (5, 7))
    r(3, 9, 5, 11, (220, 40, 120))
    p((220, 40, 120), (2, 12), (3, 12), (2, 11))


def minesweeper(r, p, d):  # a mine
    r(1, 1, 14, 14, SILVER)
    r(1, 1, 14, 1, WHITE)
    r(1, 1, 1, 14, WHITE)
    d.ellipse([5, 5, 10, 10], fill=BLACK)
    r(7, 3, 8, 12, BLACK)
    r(3, 7, 12, 8, BLACK)
    p(BLACK, (5, 5), (10, 5), (5, 10), (10, 10))
    p(WHITE, (6, 6), (7, 6), (6, 7))


def linkedin(r, p, d):
    r(2, 2, 13, 13, (10, 102, 194))
    p(WHITE, (5, 5), (8, 7), (9, 7))
    r(5, 7, 5, 11, WHITE)
    r(7, 7, 7, 11, WHITE)
    r(10, 8, 10, 11, WHITE)


def email(r, p, d):  # an envelope
    r(2, 4, 13, 11, WHITE)
    p(GREY, (3, 5), (4, 6), (5, 7), (6, 8), (7, 8), (8, 8), (9, 8), (10, 7), (11, 6), (12, 5))


for paint_fn in (overview, writing, digest, library, projects, vim, bonsai, games, paint, minesweeper, linkedin, email):
    icon(paint_fn.__name__, paint_fn)
icon("guestbook", guestbook, outline=False)
