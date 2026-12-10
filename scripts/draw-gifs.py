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


# ── 88x31 buttons ───────────────────────────────────────────────────────
def button(lines, bg, fg, flash=None):
    """the classic badge: a bevelled 88x31 with one or two lines of text"""
    img = Image.new("RGB", (88, 31), bg)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 87, 30], outline=BLACK)
    d.line([1, 1, 86, 1], fill=WHITE)
    d.line([1, 1, 1, 29], fill=WHITE)
    d.line([1, 29, 86, 29], fill=GREY)
    d.line([86, 1, 86, 29], fill=GREY)
    top = 10 if len(lines) == 1 else 4
    for i, text in enumerate(lines):
        w = d.textlength(text, font=FONT)
        d.text(((88 - w) // 2, top + i * 11), text, font=FONT, fill=flash if (flash and i == len(lines) - 1) else fg)
    return img


save("made-with-notepad", [button(["made with", "notepad"], WHITE, BLACK)], 0)
save("best-viewed", [button(["best viewed", "at 800x600"], NAVY, WHITE)], 0)
save("cat-powered", [button(["powered by", "one cat"], TEAL, WHITE)], 0)
save(
    "sign-guestbook",
    [button(["sign my", "guestbook!"], YELLOW, BLACK), button(["sign my", "guestbook!"], YELLOW, BLACK, flash=(200, 0, 0))],
    500,
)


# ── blinkies ────────────────────────────────────────────────────────────
def blinky(text, bg, fg, a, b, phase):
    """150x20, a line of text inside a border of lights that swap each frame"""
    img = Image.new("RGB", (150, 20), bg)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 149, 19], outline=BLACK)
    lights = [(x, y) for x in range(3, 147, 4) for y in (3, 16)] + [(x, y) for y in range(7, 16, 4) for x in (3, 146)]
    for x, y in lights:
        on = ((x + y) // 4 + phase) % 2 == 0
        d.rectangle([x, y, x + 1, y + 1], fill=a if on else b)
    w = d.textlength(text, font=FONT)
    d.text(((150 - w) // 2, 4), text, font=FONT, fill=fg)
    return img


# russell's own, so they say things about him. 400ms a frame: a slow blink,
# well under the three flashes a second that can hurt.
BLINKIES = {
    "blinky-clarinet": ("clarinet enjoyer", BLACK, WHITE, YELLOW, PINK),
    "blinky-pho": ("i <3 pho", PINK, BLACK, WHITE, (200, 0, 0)),
    "blinky-osu": ("osu! player", (200, 40, 130), WHITE, WHITE, NAVY),
    "blinky-nvim": ("nvim, still clueless", (0, 100, 0), WHITE, YELLOW, BLACK),
    "blinky-jpop": ("jpop on repeat", NAVY, WHITE, (0, 200, 255), PINK),
}
for name, (text, bg, fg, a, b) in BLINKIES.items():
    save(name, [blinky(text, bg, fg, a, b, p) for p in (0, 1)], 400)


# ── under construction ──────────────────────────────────────────────────
def construction(shift):
    w, h = 176, 34
    img = Image.new("RGB", (w, h), YELLOW)
    d = ImageDraw.Draw(img)
    for band_top in (0, h - 8):  # hazard stripes, top and bottom, marching
        for x in range(-16, w + 16, 16):
            d.polygon(
                [(x + shift, band_top), (x + shift + 8, band_top), (x + shift, band_top + 8), (x + shift - 8, band_top + 8)],
                fill=BLACK,
            )
    d.rectangle([0, 8, w - 1, h - 9], fill=YELLOW)
    text = "UNDER CONSTRUCTION"
    d.text(((w - d.textlength(text, font=FONT)) // 2, 12), text, font=FONT, fill=BLACK)
    d.rectangle([0, 0, w - 1, h - 1], outline=BLACK)
    return img


save("under-construction", [construction(s) for s in (0, 4, 8, 12)], 180)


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
