# Splits the spoken words into single-line phrases and times each one from the word alignment. *word* is set in red true italic.
# The script fails if the phrases are not the narration, word for word.
import json,sys
W=[]
for m,ws in json.load(open("work/v23/words.json")).items(): W+=[(w,round((a+(0.3 if "voE" in m else 41.5))*60),round((b+(0.3 if "voE" in m else 41.5))*60)) for w,a,b in ws]
P="""I build websites *backwards.*|I’m Bons.|I’ve always been into *art,*|and I sometimes catch myself|stepping back from a screen|the same way I do from a *canvas.*
Most people see traditional and digital art|as two different talents.|I think they’re the *same habit,*|just with *different tools.*|You learn to recognize *patterns,*|make *calculated moves,*|and climb a few ladders|without getting bitten by snakes.
And over the years,|I found different ways|to put those things to use.|I’ve made newsletters, infographics,|even flowcharts.|When you work in *public service,*|may mga taong makakausap ka|na *hindi alam* kung ano ang itatanong,|lalo na kung saan magsisimula.
Minsan, nakapila ka na ng *isang oras*|saka mo palang malalaman|na may *kulang* kang dala.|And for some people,|that means taking *another day off work.*|I guess being in public service|made me a little more *mindful*|of who I’m designing for.
So when I build a website,|I try to picture *the person*|who’s going to use it.|Someone planning a weekend|with their family,|someone trying to run a small business,|or someone who just needs|a *straight answer.*
I think about what they’re trying to get done|and what might get in the way.|Then I work *backwards.*|And this next one,|chances are|you’ve had a slice of it.""".replace("\n","|").split("|")
i=0; S=[]
for p in P:
    ws=p.replace("*","").split()
    for w in ws:
        assert W[i][0].replace("'","’")==w,(p,w,W[i]); i+=1
    S.append({"text":p,"from":W[i-len(ws)][1]-2,"end":W[i-1][2]})
assert i==len(W)
for a,b in zip(S,S[1:]+[{"from":10**6}]): a["to"]=b["from"] if b["from"]-a["end"]<26 else a["end"]+18; a.pop("end")
json.dump(S,open("src/v23/subtitles.json","w"),ensure_ascii=False,indent=0); print(len(S),"phrases, shortest",min(s["to"]-s["from"] for s in S)); [print(s["from"],s["to"],s["text"]) for s in S]
