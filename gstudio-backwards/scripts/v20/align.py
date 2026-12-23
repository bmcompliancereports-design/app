# Word timings for the narration, computed on this machine with the model bundled in pocketsphinx. Nothing is uploaded.
import sys, json, subprocess
from pocketsphinx import Decoder
TL = {"MALAMAN":"M AA L AA M AA N","SIMPLENG":"S IY M P L EH NG","KAILANGAN":"K AA IY L AA NG AA N","BAGO":"B AA G OW","PA":"P AA","PUMILA":"P UW M IY L AA","MAY":"M AY","MGA":"M AH NG AA","TAONG":"T AA OW NG","MAKAKAUSAP":"M AA K AA K AA UW S AA P","KA":"K AA","NA":"N AA","HINDI":"HH IH N D IY","ALAM":"AA L AA M","KUNG":"K UH NG","ANO":"AA N OW","ANG":"AA NG","ITATANONG":"IY T AA T AA N OW NG","LALO":"L AA L OW","SAAN":"S AA AA N","MAGSISIMULA":"M AA G S IH S IH M UW L AA","BONS":"B AA N Z","WEBSITES":"W EH B S AY T S","WEBSITE":"W EH B S AY T","NEWSLETTERS":"N UW Z L EH T ER Z","INFOGRAPHICS":"IH N F OW G R AE F IH K S","MINSAN":"M IY N S AA N","NAKAPILA":"N AA K AA P IY L AA","NG":"N AA NG","ISANG":"IY S AA NG","ORAS":"AO R AA S","SAKA":"S AA K AA","MO":"M OW","PALANG":"P AA L AA NG","MALALAMAN":"M AA L AA L AA M AA N","KULANG":"K UW L AA NG","KANG":"K AA NG","DALA":"D AA L AA","FLOWCHARTS":"F L OW CH AA R T S"}
def align(mp3, segs):
    raw = subprocess.run(["ffmpeg","-v","error","-i",mp3,"-ar","16000","-ac","1","-f","s16le","-"],capture_output=True).stdout
    d = Decoder(samprate=16000, bestpath=False, loglevel="FATAL"); out = []
    for i,(w,p) in enumerate(TL.items()): d.add_word(w.lower()+"_t", p, i == len(TL)-1)
    for a,b,text in segs:
        words = text.split(); ks = []
        for w in words:
            k = "".join(c for c in w.lower().replace("’","'") if c.isalpha() or c == "'"); k = k+"_t" if k.upper() in TL else k
            if d.lookup_word(k) is None: raise SystemExit("not in dictionary: "+k)
            ks.append(k)
        d.set_align_text(" ".join(ks)); s = max(0,a-.08); d.start_utt(); d.process_raw(raw[int(s*16000)*2:int((b+.12)*16000)*2], full_utt=True); d.end_utt()
        g = [x for x in d.seg() if not x.word.startswith("<") and not x.word.startswith("[")]
        assert len(g) == len(words), (text, [x.word for x in g])
        out += [[w, round(s+x.start_frame/100,2), round(s+(x.end_frame+1)/100,2)] for w,x in zip(words,g)]
    return out
if __name__ == "__main__": json.dump({m: align(m, s) for m,s in json.load(open(sys.argv[1])).items()}, sys.stdout, ensure_ascii=False)
