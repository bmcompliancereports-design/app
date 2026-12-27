import subprocess,time,io
from playwright.sync_api import sync_playwright
from PIL import Image
vid=open('teaser.webm','rb').read()  # the opening film as WebM: test browsers cannot play the MP4
def film(r):
    h=r.request.headers.get('range');a=0
    if h:a=int(h.split('=')[1].split('-')[0])
    r.fulfill(status=206 if h else 200,body=vid[a:],headers={'content-type':'video/webm','accept-ranges':'bytes',**({'content-range':f'bytes {a}-{len(vid)-1}/{len(vid)}'} if h else {})})
sv=subprocess.Popen(['python3','-m','http.server','8509','-d','../public'],stdout=-3,stderr=-3);time.sleep(.8)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    O=Image.new('RGB',(8*250,2*450),'#777')
    for r,(w,h) in enumerate(((393,695),(390,844))):
        pg=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True).new_page();pg.route('**/teaser.mp4*',film);pg.goto('http://127.0.0.1:8509/seven/');pg.wait_for_timeout(1500);f=pg.frames[1];f.click('#sheet')
        for k,t in enumerate((2.0,2.7,3.6,5.0,7.5,11,15)):
            while f.evaluate('t')<t:pg.wait_for_timeout(40)
            im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');im=im.resize((246,int(246*h/w)));O.paste(im.crop((0,0,246,440)) if im.height>440 else im,(k*250,r*450))
        f.click('#skip') if f.locator('#skip').is_visible() else 0;pg.wait_for_timeout(1500);im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');im=im.resize((246,int(246*h/w)));O.paste(im,(7*250,r*450));pg.close()
    O.save('ent.jpg',quality=90)
    # every sheet at the real Safari height: closed, then opened
    O=Image.new('RGB',(10*216,2*386),'#777')
    for r,(w,h) in enumerate(((393,695),(390,844))):
        pg=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True).new_page();pg.goto('http://127.0.0.1:8509/seven/?piece=habi');pg.wait_for_timeout(1800);pg.evaluate("unfoldLiving.start=()=>false");n=0
        for z in(0,1):
            for k in range(1,6):
                pg.evaluate("k=>scrollTo(0,k*document.querySelector('#wall').clientHeight-72)",k);pg.wait_for_timeout(1500 if not z else 300)
                if z:pg.evaluate("k=>document.querySelectorAll('.sheet')[k-1].querySelectorAll('.foot>button').forEach(b=>b.click())",k);pg.wait_for_timeout(5200)
                im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');im=im.resize((212,int(212*h/w)));O.paste(im.crop((0,0,212,min(im.height,382))) if r==0 else im.resize((176,382)),(n*216,r*386));n+=1
        print(w,h,pg.evaluate("""()=>{const o=[];document.querySelectorAll('.tag.opened .slip a,.tag.opened .slip button').forEach(e=>{const s=e.closest('.sheet').getBoundingClientRect(),r=e.getBoundingClientRect();if(r.bottom>s.bottom||r.right>s.right)o.push(e.closest('.tag').className+' '+e.textContent+' cut');e.closest('.sheet').querySelectorAll('.framed').forEach(f=>{if(f.id==e.closest('.tag').classList[1])return;const q=f.getBoundingClientRect();if(e.closest('.tag').classList[1]=='hamog'&&r.bottom>q.top+1&&r.right>q.left)o.push('hamog under door')})});const a=document.querySelector('.tag.hardin').getBoundingClientRect(),b=document.querySelector('.tag.intramuros').getBoundingClientRect();if(a.bottom>b.top)o.push('hardin/intramuros '+(a.bottom-b.top));return o}"""));pg.close()
    O.save('saf.jpg',quality=90)
sv.kill()
