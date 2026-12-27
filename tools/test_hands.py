import subprocess,time,math,io
from playwright.sync_api import sync_playwright
from PIL import Image
sv=subprocess.Popen(['python3','-m','http.server','8501','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
JS="([i])=>{const w=document.querySelector('#wall').clientHeight;scrollTo(0,i*w-72)}"
ID=['habi','hamog','escolta','amalfi','hardin','intramuros','piedra'];IDX=[1,2,3,5,6,7,8]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://127.0.0.1:8501/seven/');pg.wait_for_timeout(1000);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(500);f.click('#skip');pg.wait_for_timeout(1200)
    cd=c.new_cdp_session(pg)
    def T(k,x,y):cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
    def drag(pts,ms=16,end=1):
        T('touchStart',*pts[0])
        for q in pts[1:]:T('touchMove',*q);pg.wait_for_timeout(ms)
        if end:T('touchEnd',0,0)
    line=lambda a,b_,n=14:[(a[0]+(b_[0]-a[0])*i/n,a[1]+(b_[1]-a[1])*i/n) for i in range(n+1)]
    op=lambda i:pg.evaluate("i=>document.getElementById(i).classList.contains('opened')",i)
    sh=[]
    for i,k in zip(ID,IDX):
        pg.evaluate(JS,[k]);pg.wait_for_timeout(2200)
        if i in('habi','hardin'):drag(line((120,420),(170,424)));pg.wait_for_timeout(700);a=op(i);drag(line((120,420),(320,428),20),end=0);pg.wait_for_timeout(350);sh.append(pg.screenshot());T('touchEnd',0,0)
        elif i=='intramuros':a=None;drag(line((200,420),(350,420)),end=0);pg.wait_for_timeout(350);sh.append(pg.screenshot());T('touchEnd',0,0)
        elif i=='hamog':a=None;drag(line((40,300),(350,320))+line((350,320),(30,400))+line((30,400),(360,480))+line((360,480),(30,560)),8,0);sh.append(pg.screenshot());drag(line((30,560),(360,640))+line((360,640),(30,210)) ,8)if False else (T('touchMove',30,560),[T('touchMove',*q) or pg.wait_for_timeout(8) for q in line((30,560),(360,640))+line((360,640),(40,220))+line((40,220),(360,200))],T('touchEnd',0,0))
        elif i=='escolta':a=None;C=(195,422);drag([(C[0]+110*math.cos(t),C[1]+110*math.sin(t)) for t in [x*.1 for x in range(20)]],end=0);pg.wait_for_timeout(350);sh.append(pg.screenshot());T('touchEnd',0,0)
        elif i=='amalfi':T('touchStart',195,500);pg.wait_for_timeout(250);T('touchEnd',0,0);pg.wait_for_timeout(700);a=op(i);T('touchStart',195,500);pg.wait_for_timeout(450);sh.append(pg.screenshot());pg.wait_for_timeout(700);T('touchEnd',0,0)
        else:
            a=[]
            q=pg.evaluate("(()=>{const r=document.querySelector('#piedra .s1').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()")
            for n in range(3):T('touchStart',*q);pg.wait_for_timeout(40);T('touchEnd',0,0);pg.wait_for_timeout(260);a.append(op(i)); 
            sh.append(pg.screenshot())
        pg.wait_for_timeout(2300);print(i,'short try stays shut' if a is False else a,'| opened:',op(i),'| scrolled by itself:',pg.evaluate("k=>Math.round(scrollY-(k*document.querySelector('#wall').clientHeight-72))",k))
    # scroll must pass through a closed sheet
    pg.evaluate("sessionStorage.clear()");pg.evaluate("document.querySelector('#hardin .slip button').click()");pg.evaluate(JS,[6]);pg.wait_for_timeout(1500);y=pg.evaluate('scrollY');drag(line((200,600),(204,300),12));pg.wait_for_timeout(800);print('vertical swipe on a closed sheet scrolls by',pg.evaluate('scrollY')-y,'opened',op('hardin'));print(er)
    O=Image.new('RGB',(7*286,618))
    for i,x in enumerate(sh):O.paste(Image.open(io.BytesIO(x)).convert('RGB').resize((282,610),Image.LANCZOS),(i*286,0))
    O.save('hands.jpg',quality=88);c.close()
    # sizes, overflow, foot/word collisions, small text
    for w,h in((320,568),(375,812),(393,852),(430,932),(768,1024),(1280,800),(1440,900),(1920,1080),(844,390)):
        pg=b.new_page(viewport={'width':w,'height':h});pg.goto('http://127.0.0.1:8501/seven/');pg.wait_for_timeout(500);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(300);f.click('#skip');pg.wait_for_timeout(700)
        print(w,h,pg.evaluate("""()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('overflow');document.querySelectorAll('.sheet[data-how]').forEach(s=>{const S=s.getBoundingClientRect(),a=s.querySelector('.word').getBoundingClientRect(),i=s.querySelector('.word i').getBoundingClientRect(),f=s.querySelector('.foot').getBoundingClientRect(),d=s.querySelector('.foot div').getBoundingClientRect(),b=s.querySelector('.foot button').getBoundingClientRect(),p=s.querySelector('.slip');const e=Math.max(a.bottom,i.bottom);if(e>Math.min(d.top,b.top)+2&&a.left<d.right)o.push(s.id+' word on foot '+Math.round(e-d.top));if(Math.max(a.right,i.right)>innerWidth)o.push(s.id+' word wide');if(d.right>b.left)o.push(s.id+' foot');if(p.scrollHeight>p.clientHeight+1)o.push(s.id+' slip')});return o}"""));pg.close()
    pg=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce').new_page();pg.goto('http://127.0.0.1:8501/seven/');pg.wait_for_timeout(500);pg.frames[1].click('#sheet');pg.wait_for_timeout(500);pg.evaluate(JS,[1]);pg.wait_for_timeout(300);pg.focus('#habi .foot button');pg.keyboard.press('Enter');pg.wait_for_timeout(1300);print('reduced motion + keyboard: opened',pg.evaluate("document.querySelector('#habi').classList.contains('opened')"),'focus on',pg.evaluate("document.activeElement.textContent"))
sv.kill()
