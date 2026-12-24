"""Subset the SIL-OFL variable fonts to what the site uses (needs: pip install fonttools brotli).

Fraunces has four axes (opsz, wght, SOFT, WONK); italics are a separate file.
We keep opsz + wght and pin SOFT/WONK at their roundest and most playful, to fit the first-load budget.
"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
import pathlib, os

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules/@fontsource-variable"
OUT = ROOT / "app/fonts"
CHARS = "".join(map(chr, range(0x20, 0x7F))) + "ÑñÁÉÍÓÚáéíóúÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÜü·–—‘’“”…₱×°•©«»¡¿\u00a0"

def build(src, dst, limits):
    f = TTFont(src)
    f = instantiateVariableFont(f, limits)
    o = subset.Options(); o.flavor = "woff2"
    o.layout_features = ["kern", "liga", "mark", "mkmk", "ccmp", "locl", "calt", "tnum", "lnum"]
    s = subset.Subsetter(o); s.populate(text=CHARS); s.subset(f)
    f.flavor = "woff2"; f.save(OUT / dst)
    print(dst, os.path.getsize(OUT / dst))

F = SRC / "fraunces/files"
build(F / "fraunces-latin-full-normal.woff2", "fraunces.woff2", {"SOFT": 100, "WONK": 1, "wght": (400, 900)})
build(F / "fraunces-latin-full-italic.woff2", "fraunces-italic.woff2", {"SOFT": 100, "WONK": 1, "wght": (400, 900)})
build(SRC / "plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", "jakarta.woff2", {"wght": (400, 800)})

# Fixed-weight copies for the social preview image, whose renderer cannot read variable woff2.
def still(src, dst, axes):
    f = instantiateVariableFont(TTFont(src), axes)
    s = subset.Subsetter(subset.Options()); s.populate(text=CHARS); s.subset(f)
    f.flavor = None; f.save(OUT / dst); print(dst, os.path.getsize(OUT / dst))
still(F / "fraunces-latin-full-normal.woff2", "og-display.ttf", {"opsz": 144, "wght": 850, "SOFT": 100, "WONK": 1})
still(SRC / "plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", "og-ui.ttf", {"wght": 700})
