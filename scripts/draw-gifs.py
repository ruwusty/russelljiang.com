# draws the site's gifs into public/gifs/. original pixel art, nothing
# borrowed: the cat is the same sprite as app/components/lost-cat.tsx.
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


# ── the cat, walking ────────────────────────────────────────────────────
CAT_A = [
    ".X.........XX..XX.",
    ".X.........XXXXXX.",
    ".X.........XoXXoX.",
    "..X........XXXXXX.",
    "..XXXXXXXXXXcXXX..",
    "..XXXXXXXXXXXXXX..",
    "...XX..XX..XX.XX..",
    "...XX..XX..XX.XX..",
]
CAT_B = CAT_A[:6] + ["..XX..XX...XX..XX.", "..XX..XX...XX..XX."]
# the tail flicks on the off-beat
CAT_C = ["X..........XX..XX.", "X..........XXXXXX.", ".X.........XoXXoX."] + CAT_A[3:]
CAT_D = CAT_C[:6] + CAT_B[6:]


def cat(frame, scale=8, pad=2):
    w, h = 18 + pad * 2, 8 + pad + 1
    img = Image.new("RGB", (w, h), WHITE)
    px = img.load()
    for y, row in enumerate(frame):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x + pad, y + pad] = {"X": BLACK, "o": WHITE, "c": PINK}[ch]
    img = img.resize((w * scale, h * scale), Image.NEAREST)
    # the ground it walks on: two real pixels, drawn after scaling
    ImageDraw.Draw(img).rectangle([0, (8 + pad) * scale, w * scale - 1, (8 + pad) * scale + 1], fill=GREY)
    return img


save("cat", [cat(f) for f in (CAT_A, CAT_B, CAT_C, CAT_D)], 240)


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
