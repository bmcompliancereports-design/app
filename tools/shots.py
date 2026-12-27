import subprocess,time,sys,io
from playwright.sync_api import sync_playwright
from PIL import Image
sv=subprocess.Popen(['python3','-m','http.server','8500','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
only=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch()
    for nm,W,H in(('m',390,844),('d',1440,900)):
        if only and nm not in only:continue
        pg=b.new_context(viewport={'width':W,'height':H},is_mobile=nm=='m',has_touch=nm=='m').new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
        pg.goto('http://127.0.0.1:8500/seven/');pg.wait_for_timeout(1200);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(700);f.click('#skip');pg.wait_for_timeout(1500)
        X=[pg.screenshot()];n=pg.evaluate("document.querySelectorAll('.sheet').length")
        ids=pg.evaluate("[...document.querySelectorAll('.sheet')].map(e=>e.id)")
        R=[X[0]];Q=[];Z=[]
        for i in range(n):
            pg.evaluate(f"scrollTo(0,{(i+1)}*document.querySelector('#wall').clientHeight-72)");pg.wait_for_timeout(2300);R.append(pg.screenshot())
            if ids[i]:
                pg.click(f'#{ids[i]} .foot button');pg.wait_for_timeout(750);Q.append(pg.screenshot());pg.wait_for_timeout(2600);Z.append(pg.screenshot())
        pg.evaluate("scrollTo(0,1e6)");pg.wait_for_timeout(900);R.append(pg.screenshot());
        print(nm,er[:5],pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"))
        s=(195,422) if nm=='m' else (480,300);c=10 if nm=='m' else 4
        A=R+Q+Z;O=Image.new('RGB',(c*(s[0]+6),-(-len(A)//c)*(s[1]+6)),'#777')
        for i,x in enumerate(A):O.paste(Image.open(io.BytesIO(x)).convert('RGB').resize(s,Image.LANCZOS),(i%c*(s[0]+6),i//c*(s[1]+6)))
        O.save(f's-{nm}.jpg',quality=88)
sv.kill()
