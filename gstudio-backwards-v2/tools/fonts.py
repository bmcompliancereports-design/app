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
# Newsreader: semi-bold for the script, bold italic for the words that carry weight
f('newsreader-latin-opsz-normal', 'ScriptDisplay', opsz=60, wght=600)
f('newsreader-latin-opsz-italic', 'ScriptDisplayStress', opsz=60, wght=700)
f('newsreader-latin-opsz-normal', 'ScriptText', opsz=24, wght=600)
f('newsreader-latin-opsz-italic', 'ScriptTextStress', opsz=24, wght=700)
f('archivo-latin-wght-normal', 'ArchivoText', wght=400)
