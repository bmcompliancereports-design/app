import subprocess,time,sys,io
from playwright.sync_api import sync_playwright
from PIL import Image
sv=subprocess.Popen(['python3','-m','http.server','8500','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
only=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch()
    for nm,W,H in(('m',390,844),('d',1440,900),('l',430,932)):
        if (nm not in only if only else nm=='l'):continue
        pg=b.new_context(viewport={'width':W,'height':H},is_mobile=nm!='d',has_touch=nm!='d').new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
        pg.goto('http://127.0.0.1:8500/seven/');pg.wait_for_timeout(1200);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(700);f.click('#skip');pg.wait_for_timeout(1500)
        R=[pg.screenshot()];V=pg.evaluate("document.querySelector('#wall').clientHeight");n=pg.evaluate("document.querySelectorAll('.sheet').length")
        for i in range(n):pg.evaluate(f"scrollTo(0,{(i+1)*V-72})");pg.wait_for_timeout(2200);R.append(pg.screenshot())
        top=(n+1)*V-72;tot=pg.evaluate("document.documentElement.scrollHeight");y=top
        while y<tot-V*.3:pg.evaluate(f"scrollTo(0,{y})");pg.wait_for_timeout(450);R.append(pg.screenshot());y+=V-(0 if nm=='d' else 20)
        Z=[]
        for i in range(n):
            pg.evaluate(f"scrollTo(0,{(i+1)*V-72})");pg.wait_for_timeout(300);pg.evaluate(f"document.querySelectorAll('.sheet')[{i}].querySelectorAll('.foot button').forEach(b=>b.click())");pg.wait_for_timeout(3200);Z.append(pg.screenshot())
        for q in ('escolta','habi','hardin'):
            pg.evaluate(f"document.querySelector('[data-look={q}]').click()");pg.wait_for_timeout(700);Z.append(pg.screenshot())
            if nm!='d':pg.evaluate("document.querySelector('#look').scrollTop=700");pg.wait_for_timeout(300);Z.append(pg.screenshot())
            pg.click('.back');pg.wait_for_timeout(300)
        pg.fill('#names','Ana & Miguel');pg.evaluate("document.querySelectorAll('#pick input')[2].click()");pg.evaluate("document.querySelector('.make').scrollIntoView()");pg.wait_for_timeout(1200);Z.append(pg.screenshot())
        print(nm,er[:5],pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"),len(R),len(Z))
        s=(230,498) if nm!='d' else (480,300);c=9 if nm!='d' else 4;A=R+Z;O=Image.new('RGB',(c*(s[0]+6),-(-len(A)//c)*(s[1]+6)),'#777')
        for i,x in enumerate(A):O.paste(Image.open(io.BytesIO(x)).convert('RGB').resize(s,Image.LANCZOS),(i%c*(s[0]+6),i//c*(s[1]+6)))
        O.save(f's-{nm}.jpg',quality=88)
        import os;P=f'../docs/prototype/{W}';[Image.open(io.BytesIO(x)).convert('RGB').save(f'{P}-{k:02d}.jpg',quality=82) for k,x in enumerate(R)];[Image.open(io.BytesIO(x)).convert('RGB').save(f'{P}-open-{k+1}.jpg',quality=82) for k,x in enumerate(Z)]
sv.kill()
