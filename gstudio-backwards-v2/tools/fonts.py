"""Freeze the variable fonts (Fontsource packages) to the exact instances the film uses."""
import glob, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
os.makedirs('public/fonts', exist_ok=True)
def f(name, out, **k):
    src = glob.glob(f'node_modules/@fontsource-variable/**/{name}.woff2', recursive=True)[0]
    t = TTFont(src); axes = {a.axisTag for a in t['fvar'].axes}
    k = {a: v for a, v in k.items() if a in axes}
    instancer.instantiateVariableFont(t, k, inplace=True); t.save(f'public/fonts/{out}.woff2'); print(out, axes, k)
f('source-serif-4-latin-opsz-normal', 'SerifDisplay', opsz=36, wght=400)
f('source-serif-4-latin-opsz-normal', 'SerifText', opsz=16, wght=400)
f('source-serif-4-latin-opsz-italic', 'SerifTextItalic', opsz=16, wght=400)
f('archivo-latin-wght-normal', 'ArchivoText', wght=400)
