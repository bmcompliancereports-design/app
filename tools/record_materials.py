import subprocess,time,io,re
from playwright.sync_api import sync_playwright
from PIL import Image
OUT='../docs/recordings/';import os;os.makedirs(OUT,exist_ok=True)
sv=subprocess.Popen(['python3','-m','http.server','8504','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
ID=['habi','hamog','escolta','amalfi','hardin','intramuros','piedra'];IX=[1,2,2,3,4,4,5];F=30
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1.5).new_page()
    pg.goto('http://127.0.0.1:8504/seven/');pg.wait_for_timeout(1000);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(400);f.click('#skip');pg.wait_for_timeout(900);pg.evaluate("unfoldLiving.start=()=>false")
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',str(F),'-i','-','-vf','scale=584:-2','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'seven-materials-phone.mp4'],stdin=subprocess.PIPE)
    done=set()
    for i,k in zip(ID,IX):
        pair=[x for x,y in zip(ID,IX) if y==k]
        if k in done:continue
        done.add(k);pg.evaluate("k=>scrollTo(0,k*document.querySelector('#wall').clientHeight-72)",k);pg.wait_for_timeout(2600)
        D=[pg.evaluate("i=>unfoldLiving.dur[i]",x) for x in pair];off=[.4+1.5*n for n in range(len(pair))];N=int((max(a+d for a,d in zip(off,D))+.4)*F)
        for n in range(N):
            t=n/F
            for x,o,d in zip(pair,off,D):
                if o-.05<=t<=o+d+.05:pg.evaluate("([i,t])=>unfoldLiving.at(i,t)",[x,min(d,max(0,t-o))])
            ff.stdin.write(pg.screenshot(type='jpeg',quality=93))
    ff.stdin.close();ff.wait()
sv.kill()
