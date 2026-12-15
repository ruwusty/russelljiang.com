# the site's cat is a found gif (public/gifs/found/README.txt) with two edits
# russell asked for on 15 dec 2026: the brown bands on the tail made plain, and
# a pink ribbon on the back ear. this makes cat.png from the original two
# frames, cat-original.png beside it.
#   python -P scripts/cat-ribbon.py
from pathlib import Path
from PIL import Image

DIR = Path(__file__).resolve().parent.parent / "public" / "gifs" / "found"
CREAM, SHADE = (248, 240, 208, 255), (216, 216, 192, 255)
BOW = [
    "kk...kk",
    "kpkkkpk",
    "kPprpPk",
    "kPkkkPk",
    "kk...kk",
]
INK = {"k": (0, 0, 0, 255), "p": (255, 150, 180, 255), "P": (244, 84, 128, 255), "r": (200, 20, 70, 255)}
# per frame: tail pixels to repaint, and where the bow's top left goes
TAIL = [
    {(17, 9): CREAM, (18, 9): CREAM, (18, 10): SHADE, (18, 11): CREAM, (19, 11): SHADE},
    {(16, 8): CREAM, (17, 8): CREAM, (17, 9): SHADE, (17, 10): CREAM, (18, 10): SHADE},
]
AT = [(8, 3), (8, 2)]

src = Image.open(DIR / "cat-original.png").convert("RGBA")
out = Image.new("RGBA", (44, 22), (0, 0, 0, 0))  # a row taller: the bow pokes out of the top
for f in (0, 1):
    cat = src.crop((22 * f, 0, 22 * f + 22, 21))
    for at, colour in TAIL[f].items():
        cat.putpixel(at, colour)
    out.paste(cat, (22 * f, 1))
    for y, row in enumerate(BOW):
        for x, ch in enumerate(row):
            if ch != ".":
                out.putpixel((22 * f + AT[f][0] + x, AT[f][1] + y), INK[ch])
out.save(DIR / "cat.png")
