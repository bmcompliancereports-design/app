"""The whole visit, on a phone and a laptop. The seven invitation websites are replaced by a stand-in page here,
so this proves where the collection sends people and how it takes them back. It does not prove the real websites work.
Every check compares with an exact expected value. Exit code 1 if anything fails."""
import subprocess,time,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
sv=subprocess.Popen(['python3','-m','http.server','8507','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
U='http://127.0.0.1:8507/seven/'
bad=[];count=[0]
def eq(n,got,want):
    count[0]+=1
    if got!=want:bad.append(n)
    print('PASS '+n if got==want else f'FAIL {n}   got {got!r}, expected {want!r}',flush=True)
AMALFI='https://amalfi-beach-club.vercel.app/?demo=clean';PIEDRA='https://casa-de-piedra-nine.vercel.app/?guest=Tita%20Cora&seats=2';HARDIN='https://hardin-gstudio.vercel.app/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for nm,w,h in(('m',390,844),('d',1440,900)):
        c=b.new_context(viewport={'width':w,'height':h},is_mobile=nm=='m',has_touch=nm=='m');pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]));hit=[]
        c.route('**/*.vercel.app/**',lambda r:(hit.append(r.request.url),r.fulfill(body='<title>inv</title><h1>invitation</h1>',content_type='text/html'))[1])
        pg.goto(U);pg.wait_for_timeout(1000);f=pg.frames[1];f.click('#sheet');pg.wait_for_timeout(400);f.click('#skip');pg.wait_for_timeout(900);sh=[];snap=lambda:sh.append(pg.screenshot())
        G=lambda q:pg.evaluate(q);V=G("document.querySelector('#wall').clientHeight");print('---',nm)
        G(f"scrollTo(0,{3*V-28})");pg.wait_for_timeout(1200);y=G('scrollY');G("unfoldLiving.start=()=>false")
        pg.click('#amalfi .name');pg.wait_for_timeout(330);snap();pg.wait_for_timeout(1100);snap();eq('look opens from closed cover',G("document.querySelector('#look').open&&location.search"),'?piece=amalfi&look')
        pg.go_back();pg.wait_for_timeout(250);snap();pg.wait_for_timeout(700);eq('Back closes it, same place',[G("document.querySelector('#look').open"),G('scrollY')-y,G('history.state.v')],[False,0,'hub']);eq('no suggestion before it is explored',G("document.querySelector('#tip').classList.contains('on')"),False)
        pg.go_forward();pg.wait_for_timeout(1200);eq('Forward opens it again',G("[document.querySelector('#look').open,document.querySelector('#look').dataset.id]"),[True,'amalfi'])
        pg.click('#look .go');pg.wait_for_timeout(700);eq('Amalfi: exact address, as its own page, no frame',[hit,pg.url,len(pg.frames)],[[AMALFI],AMALFI,1]);pg.go_back();pg.wait_for_timeout(2200)
        eq('back from invitation: close view, same place',[G("document.querySelector('#look').open"),G("document.querySelector('#look h2').textContent"),round(G('scrollY')-y)],[True,'The Amalfi Beach Club',0]);G("document.querySelector('.then').scrollIntoView()");pg.wait_for_timeout(300);snap();print('    ',G("document.querySelector('.then').innerText.replace(/\\n+/g,' | ')"))
        G("unfoldLiving.start=()=>false");pg.click('#look [data-next]')
        for t in(330,190,260,260):pg.wait_for_timeout(t);snap()
        pg.wait_for_timeout(1500);snap();eq('match cut lands on Hardin sheet',[G("location.search"),round(G('scrollY')-(4*V-28)),G("document.querySelector('#cut').children.length")],['?piece=hardin',0,0])
        pg.go_back();pg.wait_for_timeout(1300);eq('Back returns to Amalfi up close',G("document.querySelector('#look').open&&document.querySelector('#look').dataset.id"),'amalfi');pg.keyboard.press('Escape');pg.wait_for_timeout(1000);snap();eq('Escape closes, suggestion shown',G("[document.querySelector('#look').open,document.querySelector('#tip').classList.contains('on'),document.querySelector('#tip [data-next]').dataset.next]"),[False,True,'hardin'])
        # another order: Casa de Piedra by hand, then straight to its page
        G(f"scrollTo(0,{5*V-28})");pg.wait_for_timeout(900);pg.click('#piedra .foot>button');pg.wait_for_timeout(2600);y2=G('scrollY');snap();print('    ',G("document.querySelector('#count').textContent"),'|',G("document.querySelector('#ways').getAttribute('aria-label')"))
        pg.click('#piedra .closer');pg.wait_for_timeout(1400);snap();pg.keyboard.press('Escape');pg.wait_for_timeout(1000)
        pg.click('#piedra .go');pg.wait_for_timeout(500);eq('Casa de Piedra: exact address',[pg.url,hit[-1]],[PIEDRA,PIEDRA]);pg.go_back();pg.wait_for_timeout(1800);eq('direct open and return, same place, cover still open',[round(G('scrollY')-y2),G("document.querySelector('#piedra').classList.contains('opened')"),G("document.querySelector('#look').open")],[0,True,False]);print('    ',G("document.querySelector('#tip').innerText.replace(/\\n+/g,' | ')"));snap()
        pg.click('#ways');pg.wait_for_timeout(500);snap();eq('index: count is Amalfi and Casa de Piedra',G("document.querySelector('#index .tally').textContent"),'02 / 07 explored');pg.click('#index [data-go=habi]');pg.wait_for_timeout(700);eq('index goes to Habí',[round(G('scrollY')-(V-28)),G('location.search')],[0,'?piece=habi'])
        G("unfoldLiving.start=()=>false");G("['habi','hamog','escolta','hardin','intramuros'].forEach(i=>document.querySelector('[data-look='+i+']').closest('.sheet').querySelectorAll('.foot>button').forEach(b=>b.click()))");pg.wait_for_timeout(2600);G(f"scrollTo(0,{5*V-28})");pg.wait_for_timeout(700);pg.click('#piedra .closer');pg.wait_for_timeout(1300);pg.keyboard.press('Escape');pg.wait_for_timeout(900);print('    ',G("document.querySelector('#tip').innerText.replace(/\\n+/g,' | ')"));pg.click('#tip [data-next]')
        for t in(430,330,300):pg.wait_for_timeout(t);snap()
        pg.wait_for_timeout(1400);snap();eq('all seven leads to the blank card',G("Math.abs(document.querySelector('#yours').getBoundingClientRect().top)<3"),True)
        eq('session keeps only ids: opened here',G("JSON.parse(sessionStorage['seven.opened']).sort()"),['escolta','habi','hamog','hardin','intramuros','piedra']);eq('session keeps only ids: links followed',G("JSON.parse(sessionStorage['seven.left']).sort()"),['amalfi','piedra']);eq('nothing else is kept',G("Object.keys(sessionStorage).filter(k=>!['seven.opened','seven.left','seven.back','seven.at','unfold.seen','unfold.at'].includes(k))"),[]);eq('nothing kept for longer than the visit',G('localStorage.length'),0);pg.goto(U+'?piece=escolta&look');pg.wait_for_timeout(1800);eq('deep link look',G("document.querySelector('#look').open&&document.querySelector('#look').dataset.id"),'escolta');pg.keyboard.press('Escape');pg.wait_for_timeout(900);eq('deep link closes to its sheet',round(G('scrollY')-(2*V-28)),0)
        n=len(hit);pg.goto(U+'?piece=hardin&open');pg.wait_for_timeout(1800);eq('deep link open: Hardin at its exact address, as its own page, no frame',[pg.url,hit[n:],len(pg.frames)],[HARDIN,[HARDIN],1]);eq('three invitations loaded in the whole visit, in this order',hit,[AMALFI,PIEDRA,HARDIN]);eq('script errors',er,[])
        s=(220,476) if nm=='m' else (480,300);k=9 if nm=='m' else 4;O=Image.new('RGB',(k*(s[0]+6),-(-len(sh)//k)*(s[1]+6)),'#777')
        for i,x in enumerate(sh):O.paste(Image.open(io.BytesIO(x)).convert('RGB').resize(s,Image.LANCZOS),(i%k*(s[0]+6),i//k*(s[1]+6)))
        O.save(f'dc-{nm}.jpg',quality=88);c.close()
sv.kill();print(f'\n{count[0]} checks, {len(bad)} failed');sys.exit(bool(bad))
