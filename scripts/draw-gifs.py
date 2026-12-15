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


# a clamshell with two screens, and the pen that came with it
HANDHELD = [
    ".kkkkkkkkkkk.",
    "ksssssssssssk",
    "ksLLLLLLLLLsk",
    "ksLLLLLLLLLsk",
    "ksLLLLLLLLLsk",
    "ksssssssssssk",
    "kkkkkkkkkkkkk",
    "ksssssssssssk",
    "ksswwwwwwwssk",
    "ksswwwwwwwssk",
    "ksswwwwwwwssk",
    "ksssssssssssk",
    ".kkkkkkkkkkk.",
]
PEN = [
    "........kk.",
    ".......kggk",
    "......kwgk.",
    ".....kwwk..",
    "....kwwk...",
    "...kwwk....",
    "..kwwk.....",
    ".kgwk......",
    "kggk.......",
    "kgk........",
    "kk.........",
]
ICON_PAL["L"] = (152, 221, 249)

# the site's own colours (app/ds.css): the dark edge of every box, and four of
# the tints its buttons come in
EDGE = (73, 73, 73)
TINT_PINK, TINT_BLUE, TINT_ORANGE, TINT_CYAN = (253, 197, 253), (128, 172, 249), (253, 201, 128), (152, 221, 249)


def toward_white(c, t):
    return tuple(round(v + (255 - v) * t) for v in c)


def button(lines, tint, icon, flash=None):
    """a badge as one of the site's buttons: a tint, glassy in its upper half,
    a dark edge with the corners cut. they were bevelled windows 98 badges
    until 14 dec 2026"""
    img = Image.new("RGB", (88, 31), tint)
    d = ImageDraw.Draw(img)
    d.rectangle([1, 1, 86, 14], fill=toward_white(tint, 0.5))
    d.line([1, 1, 86, 1], fill=toward_white(tint, 0.85))
    d.line([1, 29, 86, 29], fill=tuple(round(v * 0.85) for v in tint))
    d.rectangle([0, 0, 87, 30], outline=EDGE)
    for x, y in ((0, 0), (87, 0), (0, 30), (87, 30)):
        d.point((x, y), fill=WHITE)
    sprite(d, 5, (31 - len(icon)) // 2, icon, ICON_PAL)
    left = 5 + len(icon[0]) + 3
    for i, text in enumerate(lines):
        w = text_w(text)
        assert w <= 84 - left, (text, w)
        draw_text(d, left + (84 - left - w) // 2, 5 + i * 11, text, flash if (flash and i == 1) else BLACK)
    return img


save("made-with-stylus", [button(["made with", "a stylus"], TINT_PINK, PEN)], 0)
save("best-viewed", [button(["best viewed", "at 256x192"], TINT_BLUE, HANDHELD)], 0)
save("cat-powered", [button(["powered by", "one cat"], TINT_ORANGE, CAT)], 0)
save(
    "sign-guestbook",
    [
        button(["sign my", "guestbook!"], TINT_CYAN, BOOK),
        button(["sign my", "guestbook!"], TINT_CYAN, BOOK, flash=(211, 0, 0)),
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



# ── the gifs window's own ───────────────────────────────────────────────
# two more for the side column, beside the globe: the handheld itself, and a
# doodle being drawn in one of the site's message boxes. the found gifs were
# rotated out for these (russell, 14 dec 2026: "more nds style ones").
# STYLUS is the pen in both: X the black outline, o the white barrel, g the
# grey tip and cap. its tip is its top left pixel.
STYLUS = [
    "XX..............",
    "XgXX............",
    ".XggX...........",
    ".XgooX..........",
    "..XoooX.........",
    "...XoooX........",
    "....XoooX.......",
    ".....XoooX......",
    "......XoooX.....",
    ".......XoooX....",
    "........XoooX...",
    ".........XoooX..",
    "..........XoogX.",
    "...........XggX.",
    "............XX..",
]
STYLUS_PAL = {"X": BLACK, "o": WHITE, "g": (162, 162, 162)}
SHELL, SHELL_DARK, SCREEN_OFF = (176, 193, 205), (120, 140, 156), (56, 56, 56)


def cut_box(d, box, fill, bg=WHITE):
    """a filled box with the dark edge and one pixel cut from each corner"""
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=fill, outline=EDGE)
    for p in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        d.point(p, fill=bg)


def squiggle(n):
    """the first n points of a wave across the bottom screen"""
    return [(32 + i * 2, 84 + round(7 * math.sin(i * 0.7))) for i in range(n)]


def handheld(step):
    """the clamshell, open: hello arrives on the top screen a letter at a
    time while the pen draws a wave on the bottom one. 0 to 4 type, 5 to 22
    draw, and the light on the hinge blinks throughout"""
    img = Image.new("RGB", (112, 116), WHITE)
    d = ImageDraw.Draw(img)
    cut_box(d, (8, 4, 103, 54), SHELL)
    cut_box(d, (8, 60, 103, 111), SHELL)
    d.rectangle([12, 54, 99, 60], fill=SHELL_DARK, outline=EDGE)
    for box in ((26, 10, 85, 48), (26, 66, 85, 104)):
        d.rectangle(box, fill=WHITE, outline=EDGE)
    for x in (14, 91):  # speakers
        for dx in range(0, 6, 2):
            for dy in range(0, 6, 2):
                d.point((x + dx, 24 + dy), fill=SHELL_DARK)
    d.rectangle([14, 82, 21, 84], fill=EDGE)  # the pad
    d.rectangle([16, 80, 19, 86], fill=EDGE)
    for x, y in ((93, 79), (97, 83), (89, 83), (93, 87)):  # four buttons
        d.rectangle([x, y, x + 2, y + 2], fill=EDGE)
    d.rectangle([94, 56, 96, 58], fill=(0, 200, 70) if step % 4 < 2 else (0, 110, 40))
    word = "hello"[: min(step + 1, 5)]
    draw_text(d, 56 - text_w("hello") // 2, 24, word, BLACK)
    pts = squiggle(max(0, min(step - 4, 18)) + 1) if step >= 5 else []
    if len(pts) > 1:
        d.line(pts, fill=(0, 89, 243), width=2)
    if 5 <= step < 23:
        sprite(d, pts[-1][0], pts[-1][1], STYLUS, STYLUS_PAL)
    return img


save("handheld", [handheld(i) for i in list(range(23)) + [23] * 6], 140)


def heart(n, cx=62, cy=52, k=1.75):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / 28
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((round(cx + x * k), round(cy - y * k)))
    return pts


def doodle(step):
    """a message box with rj on its tab, and a heart going in a stroke at a time"""
    img = Image.new("RGB", (124, 96), WHITE)
    d = ImageDraw.Draw(img)
    cut_box(d, (2, 2, 121, 93), WHITE)
    d.rectangle([2, 2, 30, 15], fill=toward_white((0, 89, 243), 0.5), outline=EDGE)
    d.point((2, 2), fill=WHITE)
    draw_text(d, 10, 4, "rj", BLACK)
    pts = heart(min(step, 28) + 1)
    if len(pts) > 1:
        d.line(pts, fill=(251, 0, 146), width=2)
    if step < 29:
        sprite(d, pts[-1][0], pts[-1][1], STYLUS, STYLUS_PAL)
    return img


save("doodle", [doodle(i) for i in list(range(30)) + [30] * 8], 110)


# ── cursors ─────────────────────────────────────────────────────────────
# not drawn here any more. public/cursors/pointer.png is a found file:
# wii-pointer-blue-ccw.cur from the "wii" set on rw-designer.com, converted to
# png pixel for pixel (russell, 14 dec 2026: "i dont want ur recreation", "i
# want like the literally exact same curosr"). two drawings of ours came
# before it and are in git history. do not redraw it.


# ── page icons ──────────────────────────────────────────────────────────
# 16x16, one per page, in the nav rows and the main window's title bar. the
# first set was drawn with rectangles and a black outline and looked it
# (russell, 15 dec 2026: "can we ensure these pixel art icons dont look ai",
# then "just do some searches online and replicate that style"). the style
# copied is famfamfam's silk, mark james's hand-made set from 2005 (cc by
# 2.5; studied, none of its pixels are here): an outline in a dark shade of
# the thing's own colour and never black, a lighter edge inside the top left,
# a darker one at the bottom right, two or three shades to a colour. unlike
# silk the pixels are all solid, to sit with the pixel font. drawn as
# pictures, one letter a pixel, so they can be touched up by hand: "." is
# nothing, "w" is white, the rest are named beside each one. a new page needs
# one here, named after its nav label.
ICONS = Path(__file__).resolve().parent.parent / "public" / "icons"
ICONS.mkdir(parents=True, exist_ok=True)

ICON_ART = {
    # a house: it is the home page
    "overview": ("""
................
.......RR.......
......RqrR......
.....RqrrrR.....
....RqrrrrrR....
...RqrrrrrrrR...
..RqrrrrrrrrrR..
.RRRRRRRRRRRRRR.
..GwwwwwwwwwvG..
..GwbbwwDDwwvG..
..GwbbwwDdwwvG..
..GwwwwwDdwwvG..
..GwwwwwDdwwvG..
..GGGGGGGGGGGG..
.gggggggggggggg.
................
""", dict(R=(128, 74, 34), r=(196, 128, 70), q=(226, 170, 112), G=(120, 124, 132), v=(222, 226, 232),
          b=(110, 160, 225), D=(96, 90, 86), d=(150, 142, 134), g=(96, 176, 74))),
    # a page with its corner turned, and a pencil across it
    "writing": ("""
................
..PPPPPPPP......
..PwwwwwwPP.....
..PwwwwwwPsP....
..PwllllwPPPP...
..PwwwwwwwwsP...
..PwllllllwsP...
..PwwwwwwwwYY...
..PwlllwwwYyyY..
..PwwwwwwYyyY...
..PwllwwYyyYP...
..PwwwwTtyYsP...
..PwwwKTTwwsP...
..PwwwwwwwwsP...
..PPPPPPPPPPP...
................
""", dict(P=(132, 144, 160), s=(214, 222, 232), l=(170, 180, 196), Y=(176, 124, 28), y=(250, 208, 72),
          T=(196, 148, 92), t=(240, 206, 160), K=(60, 60, 64))),
    # a newspaper: masthead, picture, columns
    "digest": ("""
................
................
.NNNNNNNNNNNNNN.
.NwwwwwwwwwwwwN.
.NwKKKKKKKKKKwN.
.NwwwwwwwwwwwwN.
.NwbbbbwllllwwN.
.NwbccbwwwwwwwN.
.NwbccbwllllwwN.
.NwbbbbwwwwwwwN.
.NwwwwwwllllwwN.
.NwlllllwwwwwsN.
.NwwwwwwwwwwssN.
.NNNNNNNNNNNNNN.
................
................
""", dict(N=(120, 124, 132), K=(70, 74, 84), b=(64, 110, 190), c=(140, 180, 235), l=(168, 174, 184), s=(218, 220, 222))),
    # three books, each with a paper label
    "library": ("""
................
.RRRRR..........
.RqrrR.....GGGG.
.RqrrRBBBBBGhgG.
.RwwwRBcbbBGhgG.
.RqrrRBcbbBGwwG.
.RqrrRBwwwBGhgG.
.RqrrRBcbbBGhgG.
.RqrrRBcbbBGhgG.
.RqrrRBcbbBGhgG.
.RwwwRBcbbBGwwG.
.RqrrRBwwwBGhgG.
.RqrrRBcbbBGhgG.
.RRRRRBBBBBGGGG.
................
................
""", dict(R=(140, 34, 38), r=(214, 66, 66), q=(240, 128, 124), B=(36, 72, 150), b=(74, 124, 214), c=(132, 172, 238),
          G=(30, 104, 52), g=(60, 160, 84), h=(124, 204, 140))),
    # a folder
    "projects": ("""
................
................
..FFFF..........
.FhhhhFFFFFFFF..
.FyyyyyyyyyyyyF.
.FFFFFFFFFFFFFF.
.FhhhhhhhhhhhhF.
.FhyyyyyyyyyyyF.
.FhyyyyyyyyyyyF.
.FhyyyyyyyyyyoF.
.FhyyyyyyyyyooF.
.FyoooooooooooF.
.FFFFFFFFFFFFFF.
................
................
................
""", dict(F=(176, 126, 30), h=(255, 236, 160), y=(250, 210, 96), o=(232, 180, 60))),
    # an open book
    "guestbook": ("""
................
................
................
.BBBBBB..BBBBBB.
.BwwwwwBBwwwwwB.
.BwlllwsswlllwB.
.BwwwwwsswwwwwB.
.BwlllwsswlllwB.
.BwwwwwsswwwwwB.
.BwlllwsswlllwB.
.BwwwwwsswwwwwB.
.BBBBBBssBBBBBB.
..CCCCCBBCCCCC..
................
................
................
""", dict(B=(48, 84, 150), C=(30, 56, 110), s=(206, 214, 226), l=(150, 166, 196))),
    # a terminal
    "vim": ("""
................
.TTTTTTTTTTTTTT.
.TttttttttttrtT.
.TTTTTTTTTTTTTT.
.KkkkkkkkkkkkkK.
.KkgkkkkkkkkkkK.
.KkkgkkkkkkkkkK.
.KkgkkgggkkkkkK.
.KkkkkkkkkkkkkK.
.KkkkkkkkkkkkkK.
.KkkkkkkkkkkkkK.
.KkkkkkkkkkkkkK.
.KKKKKKKKKKKKKK.
................
................
................
""", dict(T=(48, 84, 150), t=(120, 160, 224), r=(230, 90, 80), K=(84, 92, 112), k=(44, 48, 58), g=(120, 232, 120))),
    # the pink tree
    "bonsai": ("""
................
.....PPPPP......
...PPpqqpPPP....
..PpqqpppqppP...
..PpppppqqppP...
...PPpppppPP....
.....PPTPP......
.......Tt.......
......TTt.......
.......Tt.......
....OOOOOOOO....
....OooooooO....
.....OoooeO.....
.....OOOOOO.....
................
................
""", dict(P=(176, 84, 124), p=(244, 160, 196), q=(255, 208, 226), T=(100, 62, 34), t=(156, 104, 64),
          O=(120, 66, 36), o=(196, 120, 72), e=(164, 94, 52))),
    # a gamepad
    "games": ("""
................
................
................
..GGGGGGGGGGGG..
.GhhhhhhhhhhhhG.
.GhgKgggggggrgG.
.GgKKKggggbgggG.
.GggKgggggggggG.
.GggggGGGGggggG.
.GgggG....GgggG.
..GGG......GGG..
................
................
................
................
................
""", dict(G=(84, 88, 100), h=(226, 228, 234), g=(186, 190, 200), K=(50, 52, 60), r=(226, 76, 70), b=(70, 140, 226))),
    # a brush, loaded
    "paint": ("""
................
.............HH.
............HhH.
...........HhH..
..........HhH...
.........HhH....
........HhH.....
.......MmM......
......MmM.......
.....BbM........
....BbbB........
...BbcbB........
..BbcbB.........
..BbbB..........
..BBB...........
................
""", dict(H=(120, 74, 36), h=(206, 146, 84), M=(110, 114, 124), m=(214, 218, 226), B=(150, 32, 80), b=(232, 70, 130), c=(250, 150, 188))),
    # a mine. not black: the main window's title bar is
    "minesweeper": ("""
................
.......KK.......
..K....KK....K..
...K.KKKKKK.K...
....KKkkkkKK....
...KKkwwkkkKK...
...KkwwkkkkkK...
.KKKkwkkkkkkKKK.
.KKKkkkkkkkkKKK.
...KkkkkkkkkK...
...KKkkkkkkKK...
....KKkkkkKK....
...K.KKKKKK.K...
..K....KK....K..
.......KK.......
................
""", dict(K=(84, 88, 102), k=(140, 146, 160))),
    "music": ("""
................
......NNNNNNNN..
......NnnnnnnN..
......NnnnnnnN..
......NNNNNNNN..
......NN....NN..
......NN....NN..
......NN....NN..
......NN....NN..
......NN....NN..
....NNNN..NNNN..
...NnwnN.NnwnN..
...NnnnN.NnnnN..
....NNN...NNN...
................
................
""", dict(N=(44, 84, 160), n=(112, 164, 230))),
    # linkedin's own tile
    "linkedin": ("""
................
.LLLLLLLLLLLLLL.
.LhhhhhhhhhhhhL.
.LhwwbbbbbbbbbL.
.LhwwbbbbbbbbbL.
.LbbbbbbbbbbbbL.
.LbwwbwwbwwwbbL.
.LbwwbwwwwwwwbL.
.LbwwbwwwbbwwbL.
.LbwwbwwbbbwwbL.
.LbwwbwwbbbwwbL.
.LbwwbwwbbbwwbL.
.LbbbbbbbbbbbdL.
.LLLLLLLLLLLLLL.
................
................
""", dict(L=(18, 74, 130), b=(28, 110, 190), h=(96, 162, 226), d=(22, 92, 160))),
    # an envelope
    "email": ("""
................
................
................
.EEEEEEEEEEEEEE.
.EewwwwwwwwwweE.
.EwewwwwwwwwewE.
.EwwewwwwwwewwE.
.EwwwewwwwewwwE.
.EwwwwewwewwwwE.
.EwwwwweewwwwwE.
.EwwwwwwwwwwwwE.
.EwwwwwwwwwwssE.
.EEEEEEEEEEEEEE.
................
................
................
""", dict(E=(60, 100, 170), e=(140, 172, 222), s=(214, 224, 240))),
}

for icon_name, (art, colours) in ICON_ART.items():
    rows = art.strip("\n").split("\n")
    assert len(rows) == 16 and all(len(row) == 16 for row in rows), (icon_name, [len(row) for row in rows])
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                img.putpixel((x, y), {"w": (255, 255, 255), **colours}[ch] + (255,))
    img.save(ICONS / f"{icon_name}.png")
    print("icon", icon_name)
