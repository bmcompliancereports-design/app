import subprocess,time,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
sv=subprocess.Popen(['python3','-m','http.server','8507','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
U='http://127.0.0.1:8507/seven/'
def ok(n,v):print('PASS' if v else 'FAIL',n,'' if v is True else v)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for nm,w,h in(('m',390,844),('d',1440,900)):
        c=b.new_context(viewport={'width':w,'height':h},is_mobile=nm=='m',has_touch=nm=='m');pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]));hit=[]
        c.route('**/*.vercel.app/**',lambda r:(hit.append(r.request.url),r.fulfill(body='<title>inv</title><h1>invitation</h1>',content_type='text/html'))[1])
        pg.goto(U);pg.wait_for_timeout(1000);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(400);f.click('#skip');pg.wait_for_timeout(900);sh=[];snap=lambda:sh.append(pg.screenshot())
        G=lambda q:pg.evaluate(q);V=G("document.querySelector('#wall').clientHeight");print('---',nm)
        G(f"scrollTo(0,{3*V-72})");pg.wait_for_timeout(1200);y=G('scrollY');G("unfoldLiving.start=()=>false")
        pg.click('#amalfi .name');pg.wait_for_timeout(330);snap();pg.wait_for_timeout(1100);snap();ok('look opens from closed cover',G("document.querySelector('#look').open&&location.search")=='?piece=amalfi&look')
        pg.go_back();pg.wait_for_timeout(250);snap();pg.wait_for_timeout(700);ok('Back closes it, same place',[G("document.querySelector('#look').open"),G('scrollY')-y]==[False,0]);ok('no suggestion before it is explored',not G("document.querySelector('#tip').classList.contains('on')"))
        pg.go_forward();pg.wait_for_timeout(1200);ok('Forward opens it again',G("document.querySelector('#look').open"))
        pg.click('#look .go');pg.wait_for_timeout(700);ok('genuine address with parameters',hit[-1:]);pg.go_back();pg.wait_for_timeout(2200)
        ok('back from invitation: close view, same place',[G("document.querySelector('#look').open"),G("document.querySelector('#look h2').textContent"),round(G('scrollY')-y)]==[True,'The Amalfi Beach Club',0]);G("document.querySelector('.then').scrollIntoView()");pg.wait_for_timeout(300);snap();print('    ',G("document.querySelector('.then').innerText.replace(/\\n+/g,' | ')"))
        G("unfoldLiving.start=()=>false");pg.click('#look [data-next]')
        for t in(330,190,260,260):pg.wait_for_timeout(t);snap()
        pg.wait_for_timeout(1500);snap();ok('match cut lands on Hardin sheet',[G("location.search"),round(G('scrollY')-(4*V-72)),G("document.querySelector('#cut').children.length")]==['?piece=hardin',0,0])
        pg.go_back();pg.wait_for_timeout(1300);ok('Back returns to Amalfi up close',G("document.querySelector('#look').open&&document.querySelector('#look').dataset.id")=='amalfi');pg.keyboard.press('Escape');pg.wait_for_timeout(1000);snap();ok('Escape closes, suggestion shown',G("!document.querySelector('#look').open&&document.querySelector('#tip').classList.contains('on')"))
        # another order: Casa de Piedra by hand, then straight to its page
        G(f"scrollTo(0,{5*V-72})");pg.wait_for_timeout(900);pg.click('#piedra .foot>button');pg.wait_for_timeout(2600);y2=G('scrollY');snap();print('    ',G("document.querySelector('#count').textContent"),'|',G("document.querySelector('#ways').getAttribute('aria-label')"))
        pg.click('#piedra .closer');pg.wait_for_timeout(1400);snap();pg.keyboard.press('Escape');pg.wait_for_timeout(1000)
        pg.click('#piedra .go');pg.wait_for_timeout(500);pg.go_back();pg.wait_for_timeout(1800);ok('direct open and return, same place, cover still open',[round(G('scrollY')-y2),G("document.querySelector('#piedra').classList.contains('opened')"),G("document.querySelector('#look').open")]==[0,True,False]);print('    ',G("document.querySelector('#tip').innerText.replace(/\\n+/g,' | ')"));snap()
        pg.click('#ways');pg.wait_for_timeout(500);snap();ok('index',G("document.querySelector('#index .tally').textContent"));pg.click('#index [data-go=habi]');pg.wait_for_timeout(700);ok('index goes to Habí',round(G('scrollY')-(V-72))==0)
        G("unfoldLiving.start=()=>false");G("['habi','hamog','escolta','hardin','intramuros'].forEach(i=>document.querySelector('[data-look='+i+']').closest('.sheet').querySelectorAll('.foot>button').forEach(b=>b.click()))");pg.wait_for_timeout(2600);G(f"scrollTo(0,{5*V-72})");pg.wait_for_timeout(700);pg.click('#piedra .closer');pg.wait_for_timeout(1300);pg.keyboard.press('Escape');pg.wait_for_timeout(900);print('    ',G("document.querySelector('#tip').innerText.replace(/\\n+/g,' | ')"));pg.click('#tip [data-next]')
        for t in(430,330,300):pg.wait_for_timeout(t);snap()
        pg.wait_for_timeout(1400);snap();ok('all seven leads to the blank card',G("Math.abs(document.querySelector('#yours').getBoundingClientRect().top)<3"))
        ok('session keeps only ids',G("[sessionStorage['seven.opened'],sessionStorage['seven.left']].join(' ')"));pg.goto(U+'?piece=escolta&look');pg.wait_for_timeout(1800);ok('deep link look',G("document.querySelector('#look').open&&document.querySelector('#look').dataset.id")=='escolta');pg.keyboard.press('Escape');pg.wait_for_timeout(900);ok('deep link closes to its sheet',round(G('scrollY')-(2*V-72))==0)
        n=len(hit);pg.goto(U+'?piece=hardin&open');pg.wait_for_timeout(1800);ok('deep link open, Hardin as its own page',[pg.url,len(pg.frames)==1]);ok('invitations loaded in all, one at a time',len(hit));print(er)
        s=(220,476) if nm=='m' else (480,300);k=9 if nm=='m' else 4;O=Image.new('RGB',(k*(s[0]+6),-(-len(sh)//k)*(s[1]+6)),'#777')
        for i,x in enumerate(sh):O.paste(Image.open(io.BytesIO(x)).convert('RGB').resize(s,Image.LANCZOS),(i%k*(s[0]+6),i//k*(s[1]+6)))
        O.save(f'dc-{nm}.jpg',quality=88);c.close()
sv.kill()
