# Builds the subtitle cue sheet from word timings measured on the narration, and measures every line in genuine Georgia.
import json,sys
from fontTools.ttLib import TTFont
P=["I build websites *backwards.*","I'm Bons.","I've always been into art,","and I sometimes catch myself","*stepping back* from a screen","the same way I do from a canvas.","Most people see traditional and digital art","as two different talents.","I think they're *the same habit,*","just with different tools.","You learn to recognize patterns,","make calculated moves,","and climb a few ladders","without getting bitten by snakes.","And over the years,","I found different ways","to put those things to use.","I've made newsletters, infographics,","even flowcharts.","Before I design a single page,","I start with what *someone needs*","to accomplish.","Sometimes, it's finding","the perfect escape.","Sometimes, it's knowing exactly","what tomorrow's kitchen needs.","At minsan,","simpleng malaman ang *kailangan mo*","bago ka pa pumila.","Different problems.","Different experiences.","One creative perspective.","What should your next project","make possible?","And this next one,","chances are you've had","a slice of it."]
W=json.load(open("work/v23q/words.json")); LAST=3582
F={k:TTFont(f"public/assets/fonts/{n}.ttf") for k,n in(("r","Georgia"),("i","Georgia-Italic"))}
def width(t):
    x=0
    for k,part in enumerate(t.split("*")):
        f=F["i" if k%2 else "r"]; c=f.getBestCmap(); x+=sum(f["hmtx"][c[ord(ch)]][0] for ch in part)*40/f["head"].unitsPerEm
    return x
i=0; C=[]
for t in P:
    ws=t.replace("*","").split(); g=W[i:i+len(ws)]; assert [x[0] for x in g]==ws,(ws,[x[0] for x in g]); i+=len(ws)
    C.append({"from":g[0][1]-3,"to":g[-1][2]+12,"text":t.replace("'","’"),"words":[[x[0],x[1],x[2]] for x in g]})
assert i==len(W)
# The words change with the picture on the cut that carries the film.
next(c for c in C if c["text"].startswith("just"))["from"]=977
# A line that begins within seven frames of a cut begins on the cut.
CUTS=[int(x) for x in sys.argv[1:]]
for c in C:
    n=min(CUTS,key=lambda x:abs(x-c["from"]),default=c["from"])
    if abs(n-c["from"])<=7: c["from"]=n
for a,b in zip(C,C[1:]):
    if b["from"]-a["to"]<16: a["to"]=b["from"]
C[-1]["to"]=min(C[-1]["to"],LAST)
for c in C: c["width"]=round(width(c["text"].replace("’","\u2019")),1); assert c["width"]<=885.6
json.dump(C,open("work/v23q/cues.json","w"),ensure_ascii=False,indent=1)
open("src/config/subtitleCues.ts","w").write("// Built by scripts/quiet-cues.py from word timings of the V22 narration. Film frames, `to` exclusive. *stars* mark the vermilion italic.\nexport const CUES: {from: number; to: number; text: string}[] = [\n"+"".join(f'  {{from: {c["from"]}, to: {c["to"]}, text: {json.dumps(c["text"],ensure_ascii=False)}}},\n' for c in C)+"];\n")
print(len(C),"cues, widest",max((c["width"],c["text"]) for c in C),"shortest hold",min((c["to"]-c["from"],c["text"]) for c in C))
