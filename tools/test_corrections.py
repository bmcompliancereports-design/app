"""Regression checks for the Phase 04 correction pass. Every line compares a result with the result it must have.
   python3 test_corrections.py [folder that holds public/] [group ...]     exit code 1 if anything fails
   Invitation websites are replaced by a stand-in here. The real ones are checked separately, by hand, see QA_REPORT.md"""
import subprocess,time,sys,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
a=sys.argv[1:];ROOT=Path(a[0] if a and Path(a[0]).is_dir() else Path(__file__).resolve().parent.parent);ONLY=[x for x in a if not Path(x).is_dir()]
import socket;_s=socket.socket();_s.bind(('127.0.0.1',0));PORT=_s.getsockname()[1];_s.close()
sv=subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',str(ROOT/'public')],stdout=-3,stderr=-3);time.sleep(.8)
U=f'http://127.0.0.1:{PORT}/seven/';ID=['habi','hamog','escolta','amalfi','hardin','intramuros','piedra'];SHEET=dict(zip(ID,[1,2,2,3,4,4,5]));bad=[];n=0
def eq(name,got,want):
    global n;n+=1;good=got==want
    if not good:bad.append(name)
    print(('PASS ' if good else 'FAIL ')+name+('' if good else f'   got {got!r}, expected {want!r}'),flush=True)
HIT="""e=>{if(!e)return'missing';const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||c.visibility=='hidden'||+c.opacity<.9||e.closest('[inert]'))return'hidden';let miss=[];for(const x of[.04,.25,.5,.75,.96])for(const y of[.08,.5,.92]){const X=r.left+r.width*x,Y=r.top+r.height*y,t=document.elementFromPoint(X,Y);if(X<0||Y<0||X>innerWidth||Y>innerHeight||!t||!(e.contains(t)))miss.push(x+','+y+':'+(t?(t.id||t.className||t.tagName):'outside'))}
 for(let p=e.parentElement;p;p=p.parentElement){if(+getComputedStyle(p).opacity<.9)return'faded by '+(p.className||p.tagName)}return miss.length?'missed '+miss.slice(0,3).join(' '):'ok'}"""
def page(b,w=390,h=844,calm=False,path='?piece=habi',init=None,touch=None):
    m=w<900 if touch is None else touch;c=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,reduced_motion='reduce' if calm else 'no-preference');pg=c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)[:200]))
    c.route('**/*.vercel.app/**',lambda r:r.fulfill(body='<title>stand-in</title>',content_type='text/html'))
    if init:pg.add_init_script(init)
    pg.goto(U+path);pg.wait_for_function("document.body.classList.contains('open')");pg.wait_for_timeout(900);return pg
def go(pg,i,wait=900):pg.evaluate("k=>scrollTo({top:k*document.querySelector('#wall').clientHeight-28,behavior:'instant'})",SHEET.get(i,i));pg.wait_for_timeout(wait)
part=lambda i,q:f"(document.querySelector('#{i} {q}')||document.querySelector('.tag.{i} {q}'))"
hit=lambda pg,i,q:pg.evaluate(f"({HIT})({part(i,q)})")
opened=lambda pg,i:pg.evaluate(f"document.getElementById('{i}').classList.contains('opened')")
press=lambda pg,i,q:pg.evaluate(f"{part(i,q)}.click()")
def touch(pg):
    cd=pg.context.new_cdp_session(pg);return lambda k,x=0,y=0:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k in('touchEnd','touchCancel') else [{'x':x,'y':y}]})
AGREE="""()=>{const s=history.state||{},L=document.querySelector('#look'),I=document.querySelector('#index'),q=new URLSearchParams(location.search),d=unfoldDiscover.state();return{state:s.v+(s.v=='look'?':'+s.id:''),dialog:L.open?'look:'+L.dataset.id:I.open?'index':'hub',url:q.has('look')?'look:'+q.get('piece'):'hub',inside:d.look?'look:'+d.look:'hub',left:document.querySelectorAll('.fly').length+document.querySelector('#cut').children.length}}"""
def agrees(pg,name,want):
    g=pg.evaluate(AGREE);w={'state':want,'dialog':want,'url':want if want!='index' else g['url'],'inside':want if want!='index' else 'hub','left':0};eq(name,g,w)

def states(b):
    for calm in(False,True):
        tag=' (reduced motion)' if calm else '';pg=page(b,calm=calm);T=touch(pg);go(pg,'piedra',1800)
        x,y=pg.evaluate("(()=>{const r=document.querySelector('#piedra .s1').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()")
        for k in(1,2,3):
            T('touchStart',x,y);pg.wait_for_timeout(40);T('touchEnd');pg.wait_for_timeout(700 if k<3 else 2600)
            if k<3:
                eq(f'seal, tap {k}: still closed{tag}',opened(pg,'piedra'),False);eq(f'seal, tap {k}: instructions seen{tag}',pg.evaluate(f"getComputedStyle({part('piedra','.foot')}).visibility"),'visible');eq(f'seal, tap {k}: button can be pressed{tag}',hit(pg,'piedra','.foot>button'),'ok');eq(f'seal, tap {k}: state{tag}',pg.evaluate("document.querySelector('#piedra').dataset.state"),'partial')
        eq(f'seal, tap 3: opened{tag}',[opened(pg,'piedra'),pg.evaluate("document.querySelector('#piedra').dataset.state")],[True,'opened']);eq(f'seal opened: main action{tag}',hit(pg,'piedra','.slip .go'),'ok');eq(f'seal opened: old button gone{tag}',hit(pg,'piedra','.foot>button'),'hidden')
        press(pg,'piedra','.shut');pg.wait_for_timeout(2400);eq(f'seal closed again: button back{tag}',[opened(pg,'piedra'),hit(pg,'piedra','.foot>button'),pg.evaluate("document.querySelector('#piedra').dataset.state")],[False,'ok','idle'])
        T('touchStart',x,y);pg.wait_for_timeout(40);T('touchEnd');pg.wait_for_timeout(600);press(pg,'piedra','.foot>button');pg.wait_for_timeout(2600);eq(f'seal, one tap then the button: opened{tag}',opened(pg,'piedra'),True)
        go(pg,'hamog',1500)
        for end,name in(('touchEnd','incomplete wipe'),('touchCancel','interrupted wipe')):
            T('touchStart',20,150)
            for i in range(14):T('touchMove',20+i*20,150+i);pg.wait_for_timeout(16)
            T(end);pg.wait_for_timeout(700);eq(f'{name}: still closed, partial{tag}',[opened(pg,'hamog'),pg.evaluate("document.querySelector('#hamog').dataset.state")],[False,'partial']);eq(f'{name}: button can be pressed{tag}',hit(pg,'hamog','.foot>button'),'ok')
        press(pg,'hamog','.foot>button');press(pg,'hamog','.foot>button');pg.wait_for_timeout(3600);eq(f'button after a partial wipe: opened{tag}',opened(pg,'hamog'),True)
        press(pg,'hamog','.shut');pg.wait_for_timeout(1500);eq(f'glass closed again: covered{tag}',[opened(pg,'hamog'),hit(pg,'hamog','.foot>button'),pg.evaluate("(()=>{const c=document.querySelector('#hamog canvas:not(.alive)');return c.width>0&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]})()")],[False,'ok',255])
        press(pg,'hamog','.foot>button');pg.wait_for_timeout(3600);eq(f'glass opened a second time{tag}',opened(pg,'hamog'),True);eq(f'script errors{tag}',pg.er,[]);pg.context.close()
    pg=page(b,1440,900);
    for i in ID:
        go(pg,i,1300);pg.evaluate(f"{part(i,'.foot>button')}.focus()");pg.keyboard.press('Enter');pg.wait_for_timeout(6500 if i=='hamog' else 2700);a=[opened(pg,i),pg.evaluate("document.activeElement.className")];pg.evaluate(f"{part(i,'.shut')}.focus()");pg.keyboard.press('Enter');pg.wait_for_timeout(2500)
        eq(f'keyboard, {i}: opens to its main action, closes back to its button',a+[opened(pg,i),pg.evaluate(f"document.activeElement=={part(i,'.foot>button')}")],[True,'go',False,True])
    pg.context.close()

def back(b):
    pg=page(b);pg.evaluate("unfoldLiving.start=()=>false");go(pg,'habi',1200);same=pg.evaluate("window.__same=1")
    for t in(0,50,100,190,250,450,700):
        for how in('Back','Escape','Back then Forward','Forward then Back'):
            if how=='Forward then Back':
                press(pg,'habi','.name');pg.wait_for_timeout(1200);pg.evaluate("history.back()");pg.wait_for_timeout(1100);pg.evaluate("history.forward()");pg.wait_for_timeout(t);pg.evaluate("history.back()");want='hub'
            else:
                press(pg,'habi','.name');pg.wait_for_timeout(t)
                if how=='Escape':pg.keyboard.press('Escape');want='hub'
                elif how=='Back':pg.evaluate("history.back()");want='hub'
                else:pg.evaluate("history.back()");pg.wait_for_timeout(t);pg.evaluate("history.forward()");want='look:habi'
            pg.wait_for_timeout(1700);agrees(pg,f'{how} at {t} ms',want)
            if want!='hub':pg.evaluate("history.back()");pg.wait_for_timeout(1200)
            if pg.evaluate("document.querySelector('#look').open"):pg.evaluate("document.querySelector('#look').close()")
            pg.evaluate("history.replaceState({v:'hub',y:scrollY},'',location.pathname)")
    press(pg,'habi','.name');pg.wait_for_timeout(60);pg.evaluate("document.querySelector('#ways').click()");pg.wait_for_timeout(1500);agrees(pg,'index opened while a close view was on its way','index');pg.evaluate("history.back()");pg.wait_for_timeout(1500);agrees(pg,'Back from that index','look:habi')
    pg.keyboard.press('Escape');pg.wait_for_timeout(60);pg.keyboard.press('Escape');pg.wait_for_timeout(1600);agrees(pg,'Escape pressed twice, quickly','hub');eq('never left the page',pg.evaluate("window.__same"),1);go(pg,'piedra',800);go(pg,'amalfi',2600);eq('after all of it the materials wake again: quiet mode is off',pg.evaluate("document.querySelector('#amalfi').classList.contains('live')"),True);eq('script errors',pg.er,[]);pg.context.close()

def paper(b):
    c=b.new_context(viewport={'width':390,'height':844});pg=c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)));pg.goto(U);pg.wait_for_timeout(1500)
    fr=lambda:[f for f in pg.frames if f!=pg.main_frame][0]
    walk=lambda key,k:[(pg.keyboard.press(key),pg.evaluate("document.activeElement.id||document.activeElement.tagName"))[1] for _ in range(k)]
    eq('before opening, Tab stays on the paper',set(walk('Tab',2))<={'opening','BODY'},True)
    fr().evaluate("document.querySelector('#sheet').click()");pg.wait_for_timeout(500);fr().evaluate("document.querySelector('#skip').focus()");pg.keyboard.press('Enter');pg.wait_for_function("document.body.classList.contains('open')");pg.wait_for_timeout(900)
    eq('Skip to gallery: focus has left the opening',pg.evaluate("document.activeElement.id"),'wall')
    f=walk('Tab',34);eq('Tab 34 times: never inside the old gallery','opening' in f,False);b_=walk('Shift+Tab',40);eq('Shift+Tab 40 times: never inside the old gallery','opening' in b_,False)
    eq('old gallery is inert',pg.evaluate("[document.querySelector('#opening').inert,document.querySelector('#opening').getAttribute('aria-hidden')]"),[True,'true'])
    pg.evaluate("scrollTo({top:0,behavior:'instant'})")
    top=pg.evaluate("[...document.querySelectorAll('#hits a')].map(a=>a.getAttribute('aria-label'))");eq('covers in view have one link each',[len(top)>0,len(top)==len(set(top))],[True,True])
    eq('one main heading',pg.evaluate("document.querySelectorAll('h1').length"),1);eq('picture of the opening is still there',pg.evaluate("(()=>{const r=document.querySelector('#opening').getBoundingClientRect();return[r.width,r.height,getComputedStyle(document.querySelector('#opening')).visibility]})()"),[390,844,'visible'])
    pg.evaluate("document.querySelector('#replay').click()");pg.wait_for_timeout(2500);eq('replay: the paper can be reached again',[pg.evaluate("document.querySelector('#opening').inert"),pg.evaluate("document.body.classList.contains('shut')")],[False,True]);eq('script errors',pg.er,[])
    c.close()
    pg=page(b,390,844);got=[x['name']['value'] for x in pg.context.new_cdp_session(pg).send('Accessibility.getFullAXTree')['nodes'] if x.get('role',{}).get('value')=='link' and not x.get('ignored')];eq('accessibility tree: no links from the old gallery',[x for x in got if 'sample invitation' in x],[]);pg.context.close()

def pairs(b):
    for w,h in((375,812),(390,844),(393,852),(430,932),(393,695),(1440,900),(1280,800),(1024,768),(1920,1080)):
        pg=page(b,w,h,calm=True)
        for x,y in(('hamog','escolta'),('hardin','intramuros')):
            go(pg,x,900);pg.add_style_tag(content='#count{display:none}')
            def look(name):
                out={};
                for i in(x,y):
                    for q in(['.slip .go','.slip .closer','.slip .shut'] if opened(pg,i) else ['.foot>button','.foot .name']):
                        r=hit(pg,i,q)
                        if r!='ok':out[i+' '+q]=r
                # a control may not lie on either picture
                on=pg.evaluate("""([x,y])=>{const o=[];for(const i of[x,y]){const t=document.querySelector('.tag.'+i);if(!t.classList.contains('opened'))continue;t.querySelectorAll('.slip a,.slip button').forEach(e=>{const r=e.getBoundingClientRect(),S=e.closest('.sheet').getBoundingClientRect();if(r.bottom>S.bottom+.5||r.right>S.right+.5)o.push(i+' leaves the sheet');for(const k of[x,y]){const el=document.getElementById(k),q=el.getBoundingClientRect(),m=(el.style.clipPath.match(/-70px -70px ([\\d.]+)px/)||[0,0])[1];if(r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-m-1&&r.bottom>q.top+1&&(document.getElementById(k).classList.contains('opened')||k!=i))o.push(i+' '+e.className+' on '+k)}})}return[...new Set(o)]}""",[x,y])
                eq(f'{w}x{h} {x} and {y}: {name}',[out,on],[{},[]])
            look('both closed');press(pg,x,'.foot>button');pg.wait_for_timeout(500);look('first open');press(pg,x,'.shut');pg.wait_for_timeout(500);press(pg,y,'.foot>button');pg.wait_for_timeout(500);look('second open');press(pg,x,'.foot>button');pg.wait_for_timeout(500);look('both open')
            press(pg,x,'.shut');pg.wait_for_timeout(400);press(pg,x,'.foot>button');pg.wait_for_timeout(500);look('first reopened');press(pg,y,'.shut');pg.wait_for_timeout(400);press(pg,y,'.foot>button');pg.wait_for_timeout(500);look('second reopened')
        for i in('habi','amalfi','piedra'):
            go(pg,i,700);press(pg,i,'.foot>button');pg.wait_for_timeout(500);eq(f'{w}x{h} {i} open',[hit(pg,i,q) for q in('.slip .go','.slip .closer','.slip .shut')],['ok']*3);eq(f'{w}x{h} {i} sheet text fits',pg.evaluate(f"(e=>e.scrollHeight<=e.clientHeight+1)({part(i,'.slip')})"),True)
        pg.context.close()

def labels(b):
    pg=page(b,calm=True)
    for i in ID:
        go(pg,i,300);press(pg,i,'.foot>button');pg.wait_for_timeout(300);eq(f'{i}: actions',pg.evaluate(f"[...{part(i,'.slip')}.querySelectorAll('a,button')].map(e=>e.textContent)"),['Open invitation','View details','Close preview']);eq(f'{i}: says it is a preview',pg.evaluate(f"/preview/i.test({part(i,'.slip')}.innerText.replace(/close preview/i,''))"),True)
        eq(f'{i}: goes to its own address',pg.evaluate(f"import('./registry.js').then(m=>{part(i,'.go')}.getAttribute('href')==m.INVITATIONS.find(d=>d.id=='{i}').url)"),True)
    pg.context.close()

def index(b):
    for w,h in((390,844),(1440,900)):
        pg=page(b,w,h);go(pg,'amalfi',900);y=pg.evaluate('scrollY')
        for word,sel in(('The Studio','#t-letter'),('Rates & Details','#t-fee'),('Inquire','#inquire .cta')):
            pg.click('#ways');pg.wait_for_timeout(400);eq(f'{w} {word}: seen in the index without searching',pg.evaluate(f"({HIT})([...document.querySelectorAll('#index a')].find(a=>a.textContent==`{word}`))"),'ok')
            pg.click(f'#index a:text-is("{word}")');pg.wait_for_timeout(700);eq(f'{w} {word}: arrives, focus with it',pg.evaluate(f"(e=>{{const r=e.getBoundingClientRect();return[r.top>=0&&r.bottom<=innerHeight,document.activeElement==e,document.querySelector('#index').open,history.state.v]}})(document.querySelector('{sel}'))"),[True,True,False,'hub'])
            pg.evaluate("history.back()");pg.wait_for_timeout(700);eq(f'{w} {word}: Back returns to the same place',round(pg.evaluate('scrollY')-y),0)
            pg.evaluate("history.forward()");pg.wait_for_timeout(700);eq(f'{w} {word}: Forward goes there again',pg.evaluate(f"(e=>{{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}})(document.querySelector('{sel}'))"),True);pg.evaluate("history.back()");pg.wait_for_timeout(700)
        eq(f'{w} inquiry address unchanged',pg.evaluate("document.querySelector('#inquire .cta').href"),'https://tally.so/r/rDEQ6R?from=unfold-closing');eq(f'{w} prices unchanged',pg.evaluate("[...document.querySelectorAll('.rate .pr')].map(e=>e.textContent.trim())"),['₱4,500','₱7,500','₱15,000']);pg.context.close()

SLOW="(()=>{const d=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){return new Promise(r=>setTimeout(r,window.__slow||0)).then(()=>d.call(this))}})()"
def cuts(b):
    pg=page(b,init=SLOW);pg.evaluate("unfoldLiving.start=()=>false")
    def begin(slow):
        pg.evaluate("s=>{window.__slow=s;sessionStorage.clear()}",slow);pg.evaluate("history.replaceState({v:'hub',y:scrollY},'',location.pathname)");go(pg,'habi',500);press(pg,'habi','.foot>button') if not opened(pg,'habi') else None;pg.wait_for_timeout(1500);press(pg,'habi','.closer' if opened(pg,'habi') else '.name');pg.wait_for_timeout(1300);pg.evaluate("document.querySelector('#look [data-next]').click()")
    nxt=None
    for slow,label in((600,'while its picture is decoding'),(0,'while it is moving')):
        for t in(0,120,400,900):
            begin(slow);nxt=nxt or pg.evaluate("new URLSearchParams(location.search).get('piece')");pg.wait_for_timeout(t);pg.evaluate("history.back()");pg.wait_for_timeout(3200);agrees(pg,f'Back {t} ms into a cut, {label}','look:habi');eq('   and it stays on Habí',pg.evaluate("Math.round(scrollY-(document.querySelector('#wall').clientHeight-28))"),0)
            pg.evaluate("history.forward()");pg.wait_for_timeout(1500);agrees(pg,'   then Forward',"hub");eq('   lands on the suggested sheet',pg.evaluate("Math.round(scrollY-(2*document.querySelector('#wall').clientHeight-28))"),0)
    begin(500);pg.wait_for_timeout(80);pg.evaluate("history.back()");pg.wait_for_timeout(80);pg.evaluate("history.forward()");pg.wait_for_timeout(3000);agrees(pg,'Back and Forward during decoding','hub')
    begin(400);pg.evaluate("unfoldDiscover.match('hamog','amalfi');unfoldDiscover.match('amalfi','hardin')");pg.wait_for_timeout(4500);eq('three suggestions in a row: only the last one arrives',[pg.evaluate("Math.round(scrollY-(4*document.querySelector('#wall').clientHeight-28))"),pg.evaluate("document.querySelector('#cut').children.length+unfoldDiscover.state().cutting")],[0,0])
    begin(500);pg.wait_for_timeout(100);pg.evaluate("document.querySelector('#ways').click()");pg.wait_for_timeout(2500);agrees(pg,'index opened during a cut','index');pg.evaluate("history.back()");pg.wait_for_timeout(1200)
    begin(0);pg.wait_for_timeout(300);[pg.evaluate("document.querySelector('#cut').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))") or pg.wait_for_timeout(30) for _ in range(4)];pg.wait_for_timeout(1500);agrees(pg,'skipped four times','hub');eq('   lands on the suggested sheet',pg.evaluate("Math.round(scrollY-(2*document.querySelector('#wall').clientHeight-28))"),0)
    eq('nothing left running',pg.evaluate("[document.querySelector('#cut').className,document.getAnimations().filter(a=>a.playState=='running'&&!a.animationName).length]"),['',0]);eq('script errors',pg.er,[]);pg.context.close()

def focus(b):
    for w,h in((390,844),(1440,900)):
        pg=page(b,w,h);pg.evaluate("unfoldLiving.start=()=>false")
        for i in ID:
            go(pg,i,700);pg.evaluate(f"{part(i,'.foot .name')}.focus()");pg.keyboard.press('Enter');pg.wait_for_timeout(1100);pg.keyboard.press('Escape');pg.wait_for_timeout(1000);eq(f'{w} {i} closed: focus returns to its name',pg.evaluate(f"document.activeElement=={part(i,'.foot .name')}"),True)
            press(pg,i,'.foot>button');pg.wait_for_timeout(3800 if i=='hamog' else 2300);pg.evaluate(f"{part(i,'.slip .closer')}.focus()");pg.keyboard.press('Enter');pg.wait_for_timeout(1100);pg.keyboard.press('Escape');pg.wait_for_timeout(1000);eq(f'{w} {i} open: focus returns to View details',pg.evaluate(f"document.activeElement=={part(i,'.slip .closer')}"),True)
        press(pg,'piedra','.shut');pg.wait_for_timeout(2300);pg.evaluate(f"{part('piedra','.foot>button')}.focus()");pg.keyboard.press('Enter');pg.wait_for_timeout(200);pg.evaluate("document.querySelector('#ways').focus()");pg.wait_for_timeout(1500);eq(f'{w} a visitor who has moved on keeps the focus',pg.evaluate("document.activeElement.id"),'ways')
        eq('script errors',pg.er,[]);pg.context.close()

def many(b):
    src=(ROOT/'public/seven/registry.js').read_text();mark='\n].filter(i=>i.published)'
    for k in(8,12,13,20):
        extra=''.join(',\n'+json.dumps({'id':f'try{i}','name':f'Development entry {i}','order':20+i,'published':True,'url':f'https://try{i}.vercel.app/',**({'how':'melt'} if i%4==1 else {}),**({'how':'turn','verb':'Turn'} if i%4==2 else {}),**({'place':[[0,0,50,50],[0,0,50,50]],'room':9} if i%4==3 else {})}) for i in range(1,k-6))
        c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]))
        c.route('**/registry.js',lambda r:r.fulfill(body=src.replace(mark,extra+mark),content_type='text/javascript'));art=(ROOT/'public/seven/art/amalfi-s.webp').read_bytes();c.route(re.compile(r'art/(in-)?try\d+'),lambda r:r.fulfill(body=art,content_type='image/webp'))
        pg.goto(U+'?piece=habi');
        try:pg.wait_for_function("document.body.classList.contains('open')",timeout=6000)
        except Exception:eq(f'{k} invitations: the collection starts',er,[]);c.close();continue
        pg.wait_for_timeout(800);word={8:'eight',12:'twelve'}.get(k,str(k));eq(f'{k}: title',pg.title(),f'Unfold: {word} ways to open a wedding invitation');eq(f'{k}: works and marks',pg.evaluate("[document.querySelectorAll('.work').length,document.querySelectorAll('#ways i').length]"),[k,k])
        eq(f'{k}: marks fit the screen',pg.evaluate("(r=>r.top>0&&r.bottom<innerHeight)(document.querySelector('#ways').getBoundingClientRect())"),True)
        pg.evaluate("document.querySelector('#try1').closest('.sheet')&&scrollTo({top:([...document.querySelector('#book').children].indexOf(document.querySelector('#try1').closest('.sheet')))*document.querySelector('#wall').clientHeight-28,behavior:'instant'})");pg.wait_for_timeout(2600);eq(f'{k}: an unknown entry shows its still picture',pg.evaluate("[document.querySelector('#try1 .art').naturalWidth>0,document.querySelector('#try1').classList.contains('live')]"),[True,False])
        press(pg,'try1','.foot>button');pg.wait_for_timeout(1500);eq(f'{k}: and opens',[opened(pg,'try1'),hit(pg,'try1','.slip .go')],[True,'ok']);press(pg,'try1','.closer');pg.wait_for_timeout(1200);eq(f'{k}: details and a suggestion',pg.evaluate("[document.querySelector('#look h2').textContent,!!document.querySelector('#look [data-next]'),/undefined/.test(document.querySelector('#look').innerText)]"),['Development entry 1',True,False])
        pg.keyboard.press('Escape');pg.wait_for_timeout(1000);pg.click('#ways');pg.wait_for_timeout(400);eq(f'{k}: index lists all, Rates and Inquire in view',pg.evaluate(f"[document.querySelectorAll('#index li').length,...['Rates & Details','Inquire'].map(x=>({HIT})([...document.querySelectorAll('#index a')].find(a=>a.textContent==x)))]"),[k,'ok','ok'])
        pg.evaluate(f"document.querySelector('#index [data-go=try{k-7}]').click()");pg.wait_for_timeout(600);eq(f'{k}: index goes to the last one',pg.evaluate(f"(r=>Math.abs(r.top)<80)(document.querySelector('#try{k-7}').closest('.sheet').getBoundingClientRect())"),True);eq(f'{k}: last page has every choice',pg.evaluate("document.querySelectorAll('#pick input').length"),k+1);eq(f'{k}: script errors',er,[]);c.close()

def memory(b):
    pg=page(b);rows=[]
    for r in range(4):
        for i in('habi','hamog','amalfi','hardin','piedra'):go(pg,i,2100);rows.append(pg.evaluate("unfoldLiving.measure()"))
        pg.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");pg.wait_for_timeout(700);rows.append(pg.evaluate("unfoldLiving.measure()"));print('   trip',r+1,json.dumps(rows[-1]),'| highest on the way',max(x['MB'] for x in rows[-6:]),'MB')
    eq('pictures in graphics memory never above 8',max(x['textures'] for x in rows)<=8,True);eq('never more than one clock, two movements',[max(x['loops'] for x in rows)<=1,max(x['active'] for x in rows)<=2],[True,True]);eq('samples kept: 60 at most',max(x['samples'] for x in rows)<=60,True)
    eq('at the end of each trip only the neighbouring sheet, Casa de Piedra, is kept: cover, cover, two halves of wax',[rows[k*6+5]['canvases'] for k in range(4)],[4]*4);t=[max(x['MB'] for x in rows[k*6:k*6+6]) for k in range(4)];eq('later trips do not hold more than the second',max(t[2:])<=t[1]*1.02,True)
    go(pg,'hamog',1500);eq('Hamog is covered again on return',pg.evaluate("(()=>{const c=document.querySelector('#hamog canvas:not(.alive)');return c.width>0&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]})()"),255)
    pg.evaluate("unfoldLiving.stats.length=0;for(let i=0;i<5;i++)unfoldLiving.lose()");pg.wait_for_timeout(900);m=pg.evaluate("unfoldLiving.measure()");print('   after losing the context',json.dumps(m));eq('context lost: off, nothing running',[m['on'],m['loops'],m['active'],m['textures']],[False,0,0,0]);eq('context lost: every cover is its photograph',pg.evaluate("[document.querySelectorAll('.live').length,getComputedStyle(document.querySelector('#habi .art')).visibility]"),[0,'visible'])
    eq('context lost: Hamog still covered',pg.evaluate("(()=>{const c=document.querySelector('#hamog canvas:not(.alive)');return c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]})()"),255)
    for i in ID:go(pg,i,700);press(pg,i,'.foot>button');pg.wait_for_timeout(3600 if i=='hamog' else 2200);eq(f'context lost: {i} still opens',opened(pg,i),True)
    eq('script errors',pg.er,[]);pg.context.close()

def blank(b):
    # the graphics card answers, but every frame comes back empty
    for name,init in(('empty frames',"WebGL2RenderingContext.prototype.drawArrays=function(){}"),('context dead from the start',"const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const x=g.call(this,k,o);if(k=='webgl2'&&x)x.getExtension('WEBGL_lose_context').loseContext();return x}")):
        pg=page(b,init=init)
        for i in ID:
            go(pg,i,2300)
            if i=='hamog':eq(f'{name}: hamog is covered',pg.evaluate("(()=>{const c=document.querySelector('#hamog canvas:not(.alive)');return c.width>0&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]})()"),255)
            else:eq(f'{name}: {i} shows its photograph',pg.evaluate("i=>{const e=document.getElementById(i),a=e.querySelector('.art');return[e.classList.contains('live'),a.naturalWidth>0,getComputedStyle(a).visibility]}",i),[False,True,'visible'])
        eq(f'{name}: script errors',pg.er,[]);pg.context.close()

def slow(b):
    # a busy browser hands out frame times that are older than the clock. Covers must stay shut, and still open when asked
    for lag in(0,40,120):
        pg=page(b,init=f"(()=>{{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(n=>f(n-{lag}))}})()")
        for i in('habi','escolta','amalfi','hardin','intramuros','piedra'):
            go(pg,i,2600);eq(f'frame times {lag} ms late: {i} stays shut by itself',pg.evaluate("i=>{const e=document.getElementById(i);return[e.dataset.state,+(+getComputedStyle(e).getPropertyValue('--p')).toFixed(2),e.querySelector('.cover').style.visibility]}",i),['idle',0,''])
            press(pg,i,'.foot>button')
            for _ in range(80):
                if pg.evaluate("i=>document.getElementById(i).querySelector('.cover').style.visibility",i)=='hidden':break
                pg.wait_for_timeout(100)
            eq(f'frame times {lag} ms late: {i} opens when asked',pg.evaluate("i=>[document.getElementById(i).dataset.state,document.getElementById(i).querySelector('.cover').style.visibility]",i),['opened','hidden'])
        eq(f'frame times {lag} ms late: script errors',pg.er,[]);pg.context.close()

def first(b):
    # pictures arrive late: until the cover can be drawn, nothing of the inside may show
    pg=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True).new_page();pg.route('**/art/piedra-s.webp',lambda r:(time.sleep(1.5),r.continue_())[1])
    pg.add_init_script("window.__peek=[];addEventListener('DOMContentLoaded',()=>{const f=()=>{const e=document.getElementById('piedra');if(e){const a=e.querySelector('.art'),v=getComputedStyle(e.querySelector('.in')).visibility;if(v=='visible'&&!(a.complete&&a.naturalWidth))__peek.push('inside'),0;const s=getComputedStyle(e.querySelector('.slip')).visibility;if(s=='visible'&&!(a.complete&&a.naturalWidth))__peek.push('sheet')}requestAnimationFrame(f)};f()})")
    pg.goto(U+'?piece=piedra');pg.wait_for_timeout(3500);eq('late cover: the inside never shows first',pg.evaluate("[...new Set(__peek)]"),[]);eq('late cover: then everything is there',pg.evaluate("[document.querySelector('#piedra').classList.contains('ready'),document.querySelector('#piedra .art').naturalWidth>0]"),[True,True]);pg.context.close()

def landing(b):
    # the first screen: the word can be read, and all seven covers are whole, apart, named, and clear of the next sheet
    for w,h in((320,568),(375,640),(393,695),(390,844),(430,932),(768,1024),(1024,768),(1280,800),(1440,900),(1920,1080)):
        c=b.new_context(viewport={'width':w,'height':h});pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]));pg.goto(U);pg.wait_for_timeout(1200);f=[x for x in pg.frames if x!=pg.main_frame][0];f.evaluate("document.querySelector('#sheet').click()");pg.wait_for_timeout(300);f.evaluate("document.querySelector('#skip').click()");pg.wait_for_function("document.body.classList.contains('open')");pg.wait_for_timeout(2600)
        g=f.evaluate('''()=>{const R=e=>e.getBoundingClientRect(),c=[...document.querySelectorAll('.card:not(.blank)')],o=[],H=innerHeight,W=innerWidth,hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
          c.forEach((e,i)=>{const r=R(e),n=e.getAttribute('aria-label').split(',')[0];if(r.left<0||r.right>W||r.bottom>H-76||r.top<0)o.push(n+' cut');if(r.width<60||r.height<60)o.push(n+' too small');c.forEach((q,k)=>k>i&&hit(r,R(q))&&o.push(n+' overlaps'));const v=e.querySelector('.vb'),s=document.createRange();s.selectNodeContents(v);const t=s.getBoundingClientRect();if(t.right>r.right||+getComputedStyle(v).opacity<.99)o.push(n+' name');for(const x of['#what h1','#what .q','#what .by']){const y=document.createRange();y.selectNodeContents(document.querySelector(x));if(hit(r,y.getBoundingClientRect()))o.push(n+' on '+x)}});
          const m=[...document.querySelectorAll('.mast span')];m.forEach(e=>{const s=document.createRange();s.selectNodeContents(e);const r=s.getBoundingClientRect();if(r.left<0||r.right>W||getComputedStyle(e).opacity!=1)o.push('letter '+e.textContent)});return[c.length,m.map(e=>e.textContent).join(''),o]}''');eq(f'{w}x{h} first screen',g,[7,'unfold',[]]);eq(f'{w}x{h} seven links on it',pg.evaluate("document.querySelectorAll('#hits a').length"),7);eq(f'{w}x{h} script errors',er,[]);c.close()

def studio(b):
    want=['Collection','The Studio','Rates & Details','Inquire']
    for w,h in((320,568),(375,640),(393,695),(430,932),(500,844),(768,1024),(1280,800),(1440,900),(1920,1080)):
        pg=page(b,w,h);pg.wait_for_timeout(300)
        for nm,y in(('first screen','0'),):
            pg.evaluate("scrollTo({top:0,behavior:'instant'})");pg.wait_for_timeout(900);eq(f'{w}x{h} {nm}: four places in reach',pg.evaluate(f"[...document.querySelectorAll('#front a')].map(a=>[a.textContent,({HIT})(a)])"),[[x,'ok'] for x in want])
        for k,t in(('studio','#t-letter'),('rates','#t-fee'),('inquire','#inquire .cta')):
            pg.evaluate("scrollTo({top:0,behavior:'instant'})");pg.wait_for_timeout(300);pg.evaluate(f"document.querySelector('#front [data-go={k}]').click()");pg.wait_for_timeout(900)
            eq(f'{w}x{h} {k}: in view, focused, places in reach, own address',pg.evaluate(f"(e=>{{const r=e.getBoundingClientRect();return[r.top>=48&&r.top<innerHeight,document.activeElement==e,[...document.querySelectorAll('#nav a')].map({HIT}).join(),document.querySelector('#nav [aria-current]').dataset.go]}})(document.querySelector('{t}'))"),[True,True,'ok,ok,ok,ok',k])
        pg.evaluate("document.querySelector('#nav [data-go=rates]').click()");pg.wait_for_timeout(900);eq(f'{w}x{h} Rates & Details: all three prices in one look',pg.evaluate("[...document.querySelectorAll('.pk .pr')].every(e=>{const r=e.getBoundingClientRect();return r.top>=48&&r.bottom<=innerHeight})"),True)
        pg.evaluate("document.querySelector('#nav [data-go=collection]').click()");pg.wait_for_timeout(700);eq(f'{w}x{h} collection: back at the first screen',pg.evaluate('scrollY'),0)
        bad_=pg.evaluate('''async()=>{const o=[];for(const s of document.querySelectorAll('#rest>section')){scrollTo({top:s.getBoundingClientRect().top+scrollY,behavior:'instant'});await new Promise(r=>setTimeout(r,120))}
          document.querySelectorAll('#rest *').forEach(e=>{if(e.children.length||!e.textContent.trim()||e.closest('details p,.vh,.op,details .in'))return;const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();if(q.width&&(q.right>innerWidth+1||q.left<-1))o.push('off '+e.textContent.slice(0,20));if(parseFloat(getComputedStyle(e).fontSize)<14)o.push('small '+e.textContent.slice(0,20))});
          document.querySelectorAll('.pk').forEach(d=>{const r=document.createRange();r.selectNodeContents(d.querySelector('.pr'));const q=r.getBoundingClientRect(),z=d.getBoundingClientRect(),n=document.createRange();n.selectNodeContents(d.querySelector('.nm'));const m=n.getBoundingClientRect();if(q.right>z.right||q.left<z.left||(m.right>q.left&&m.bottom>q.top+8&&innerWidth>innerHeight))o.push('price '+d.innerText.slice(0,20))});if(document.documentElement.scrollWidth>innerWidth)o.push('sideways');return o}''');eq(f'{w}x{h} nothing outside the screen, no small print, prices whole',bad_,[])
        eq(f'{w}x{h} the parasol stays off the heading',pg.evaluate("(()=>{const c=document.querySelector('.sun').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(document.querySelector('#t-fee'));const R=c.width*.476,x=c.left+c.width/2,y=c.top+c.height/2;return[...r.getClientRects()].every(q=>{const t=q.top+q.height*.22,dx=Math.max(q.left-x,0,x-q.right),dy=Math.max(t-y,0,y-q.bottom);return Math.hypot(dx,dy)>=R-2})})()"),True)
        eq(f'{w}x{h} three prices, one left edge, Signature largest',pg.evaluate("(()=>{const d=[...document.querySelectorAll('.pk')],p=d.map(e=>e.querySelector('.pr')),z=p.map(e=>parseFloat(getComputedStyle(e).fontSize)),x=p.map(e=>e.getBoundingClientRect().left);return[d.map(e=>(e.querySelector('.nm').textContent+' '+e.querySelector('.pr').textContent)),z[0]==z[2]&&z[1]>z[0]*1.2,Math.max(...x)-Math.min(...x)<1]})()"),[['Essential ₱4,500','Signature ₱7,500','Bespoke from ₱15,000'],True,True])
        eq(f'{w}x{h} each package opens and stays inside the screen',pg.evaluate("[...document.querySelectorAll('.pk')].map(d=>{d.open=true;const o=[...d.querySelectorAll('.in li,.in p,summary>*')].every(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),z=d.getBoundingClientRect();return e.matches('.op')||(q.right<=Math.min(innerWidth,z.right)+1&&q.left>=z.left)}),n=d.querySelectorAll('li').length;d.open=false;return[n,o]})"),[[17,True],[17,True],[13,True]])
    pg=page(b);src=json.loads(pg.evaluate("import('./registry.js').then(m=>JSON.stringify(Object.fromEntries(m.INVITATIONS.map(d=>[d.id,d.url]))))"))
    for k,i in(('schedule','amalfi'),('way','intramuros'),('entourage','hamog'),('wear','intramuros'),('calendar','habi'),('reply','amalfi'),('name','habi')):
        pg.evaluate(f"document.querySelector('[data-see={k}]').click()");pg.wait_for_timeout(700);eq(f'{k}: its real screen, its real address',pg.evaluate("(()=>{const i=document.querySelector('#real img'),a=document.querySelector('#real a');return[i.src.split('/').pop(),i.naturalWidth>0,a.href,[...document.querySelectorAll('#see [aria-pressed=true]')].map(b=>b.dataset.see).join()]})()"),[f'real-{k}.webp',True,src[i],k])
    eq('try it: starts at two seats',pg.evaluate("[document.querySelector('#t-n').textContent,document.querySelector('#t-go').href]"),['2','https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=2'])
    pg.fill('#t-name','  Pamilya  Dela Cruz & Co ');[pg.evaluate("document.querySelector('#try [data-n=\"1\"]').click()") for _ in range(12)];eq('try it: name and seats go into the link, ten at most',pg.evaluate("[document.querySelector('#t-n').textContent,new URL(document.querySelector('#t-go').href).searchParams.get('guest'),new URL(document.querySelector('#t-go').href).searchParams.get('seats'),document.querySelector('#t-go').textContent]"),['10','Pamilya Dela Cruz & Co','10','Open Habí for Pamilya Dela Cruz & Co'])
    [pg.evaluate("document.querySelector('#try [data-n=\"-1\"]').click()") for _ in range(12)];eq('try it: one seat at least',pg.evaluate("document.querySelector('#t-n').textContent"),'1');eq('try it: the name is not kept',pg.evaluate("JSON.stringify({...sessionStorage,...localStorage}).includes('Dela Cruz')"),False)
    eq('questions: fifteen rows, each opens',pg.evaluate("[...document.querySelectorAll('.faq details')].map(d=>{d.open=true;return d.querySelector('p').getBoundingClientRect().height>10}).filter(Boolean).length"),15)
    t=pg.evaluate("document.querySelector('#rest').textContent");eq('nothing unconfirmed is promised',[x for x in('3 to 5 days','passcode','downpayment','deposit','refund','m.me','messenger.com','6,500','12,000','bestseller','most popular','commission','per hour','save up to') if x.lower() in t.lower()],[]);eq('a form is not a booking, said plainly',"Completing the form does not confirm a booking." in t,True);eq('inquiry address',pg.evaluate("document.querySelector('#inquire .cta').href"),'https://tally.so/r/rDEQ6R?from=unfold-closing');eq('script errors',pg.er,[]);pg.context.close()
    pg=page(b,calm=True);pg.evaluate("document.querySelector('#studio').scrollIntoView()");pg.wait_for_timeout(500);eq('reduced motion: the letter is already open',pg.evaluate("getComputedStyle(document.querySelector('.paper')).getPropertyValue('--p').trim()"),'1');pg.context.close()

ALL={'studio':studio,'landing':landing,'first':first,'slow':slow,'blank':blank,'states':states,'back':back,'paper':paper,'pairs':pairs,'labels':labels,'index':index,'cuts':cuts,'focus':focus,'many':many,'memory':memory}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for k in(ONLY or ALL):
        print('==',k,flush=True)
        try:ALL[k](b)
        except Exception as e:bad.append(k+' stopped');print('FAIL',k,'stopped:',str(e).split('\n')[0][:200],flush=True)
sv.kill();print(f'\n{n} checks, {len(bad)} failed');sys.exit(bool(bad))
