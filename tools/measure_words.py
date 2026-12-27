# contrast of each verb against the actual picture under and around it. Large text needs 3:1
import sys,subprocess,time,io,numpy as np,cv2
from playwright.sync_api import sync_playwright
root,port,out=sys.argv[1],sys.argv[2],sys.argv[3]
sv=subprocess.Popen(['python3','-m','http.server',port,'-d',root+'/public'],stdout=-3,stderr=-3);time.sleep(.7)
lin=lambda c:np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4)
L=lambda a:(lin(a.astype(float)/255)*[.2126,.7152,.0722]).sum(-1)
cr=lambda a,b:(np.maximum(a,b)+.05)/(np.minimum(a,b)+.05)
im=lambda b:cv2.cvtColor(cv2.imdecode(np.frombuffer(b,np.uint8),1),cv2.COLOR_BGR2RGB)
ID=['habi','hamog','escolta','amalfi','hardin','intramuros','piedra'];K=[1,2,2,3,4,4,5]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((390,844),(393,695),(1440,900)):
        pg=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',is_mobile=w<900,has_touch=w<900).new_page();pg.goto(f'http://127.0.0.1:{port}/seven/?piece=habi');pg.wait_for_timeout(1500)
        pg.add_style_tag(content='#ways,#count,#tip{display:none!important}')
        for i,k in zip(ID,K):
            pg.evaluate("k=>scrollTo({top:k*document.querySelector('#wall').clientHeight-72,behavior:'instant'})",k);pg.wait_for_timeout(700);
            for part in('verb','object'):
                on=im(pg.screenshot());sel=f"document.getElementById('{i}')"
                js="([i,part,v])=>{const e=document.getElementById(i),s=e.closest('.sheet');const a=[...e.querySelectorAll('.word')].concat([...s.querySelectorAll('.ground')].filter(g=>g.textContent==e.querySelector('.word').textContent));a.forEach(x=>{const o=x.querySelector('i');if(part=='verb'){x.style.color=v?'transparent':'';o.style.color=v?getComputedStyle(o).getPropertyValue('--z')||o.dataset.c:'' }else o.style.color=v?'transparent':''})}"
                pg.evaluate("i=>document.querySelectorAll('.word i').forEach(o=>o.dataset.c=getComputedStyle(o).color)",i);pg.evaluate(js,[i,part,1]);pg.wait_for_timeout(60);off=im(pg.screenshot());pg.evaluate(js,[i,part,0])
                m=(np.abs(on.astype(int)-off).max(-1)>14).astype(np.uint8);core=cv2.erode(m,np.ones((3,3),np.uint8));
                if core.sum()<50:print(w,h,i,part,'none');continue
                # each rim pixel is judged against the nearest solid ink
                ring=(cv2.dilate(m,np.ones((7,7),np.uint8))-m)>0;_,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
                lut=np.zeros((lab.max()+1,3));ys,xs=np.nonzero(core);lut[lab[ys,xs]]=on[ys,xs];c=cr(L(lut[lab[ring]]),L(off[ring]))
                line=f'{w}x{h} {i:10s} {part:6s} median {np.median(c):5.1f}  worst tenth {np.percentile(c,10):4.1f}  below 3:1 {100*(c<3).mean():4.1f}%';extra=''
                if i=='habi':
                    r=pg.evaluate("()=>{const r=document.querySelector('#habi .cord').getBoundingClientRect();return[r.x,r.y,r.width,r.height]}");A=cv2.imdecode(np.fromfile(root+'/public/seven/art/habi-cord.webp',np.uint8),-1)[...,3];cord=cv2.warpAffine(A,np.float32([[r[2]/A.shape[1],0,r[0]],[0,r[3]/A.shape[0],r[1]]]),(w,h));cord=(cord>110).astype(np.uint8)
                    d=cv2.distanceTransform(1-cord,cv2.DIST_L2,5);extra=f'  clearance to cord {d[core>0].min():.0f}px'
                print(line+extra,flush=True)
        pg.close()
sv.kill()
