# Lifts the printed type off each approved cover: <name>-type.png (original pixels, clean edges) and <name>-base.png
# (the same cover with the wall behind the type filled in from its surroundings). Nothing is retyped.
import cv2, numpy as np, os, json, sys
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../public"); out=root+"/intermediates/layers"; os.makedirs(out,exist_ok=True)
L,D="light","dark"  # is the type lighter or darker than what is behind it; boxes are in a 737x415 grid
J={
"Ang-Saligan.jpg":[(30,40,385,385,D,.05,24)],
"AtelierBook.jpg":[(30,40,238.6,360,D,.05,24)],
"BatchCraft.jpg":[(35,105,332,300,L,.06,24)],
"Jukebox.jpg":[(30,70,306,350,L,.05,24)],
"KP-Quest.png":[(18,90,253,249,L,.13,34),(18,249,242,283,L,.04,34),(18,276,212,302,L,.04,34)],
"LaundryLane.jpg":[(35,80,322,134,L,.05,24),(35,134,278,292,D,.05,24)],
"MemberCircle.jpg":[(30,52,108,112,L,.03,22),(30,130,306,205,L,.04,34),(30,205,245,274,L,.04,34),(35,331,222,351,L,.012,30)],
"Project-BANTAY.jpg":[(38,35,92,90,L,.10,24),(92,48,215,82,L,.02,30),(35,140,312,334,L,.05,24)],
"Project-GABAY.jpg":[(38,35,215,88,D,.10,20),(38,135,320,358,D,.05,20)],
"Pulo-Sereno.png":[(35,30,95,72,L,.03,30),(35,92,225,110,L,.015,34),(35,122,189,212,L,.045,44),(35,212,272,300,L,.045,44),(35,322,215,345,L,.015,36)],
"Villa-Solara-StayDirect.png":[(30,96,336,117,L,.015,36),(30,120,212,211,L,.045,46),(30,196,150,211,L,.045,46),(30,211,292,276,L,.045,46),(30,286,340,308,L,.015,38),(30,320,185,346,L,.015,36)],
}
rep={}
for fn,boxes in J.items():
    im=cv2.imread(f"{root}/assets/covers/Cover-{fn}")[:,:,:3]; H,W=im.shape[:2]; s=W/737.33; f=im.astype(np.float32)
    A=np.zeros((H,W),np.float32); B=f.copy(); hard=np.zeros((H,W),np.uint8)
    for x0,y0,x1,y1,pol,k,lo in boxes:
        x0,y0,x1,y1=[int(v*s) for v in (x0,y0,x1,y1)]; n=int(k*W)|1; pad=n
        X0,Y0,X1,Y1=max(0,x0-pad),max(0,y0-pad),min(W,x1+pad),min(H,y1+pad); p=f[Y0:Y1,X0:X1]
        q=cv2.GaussianBlur(p,(0,0),1.2)
        b=cv2.morphologyEx(q,cv2.MORPH_OPEN if pol==L else cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))
        b=cv2.GaussianBlur(b,(0,0),n/6); d=(p-b) if pol==L else (b-p); d=d.min(2)*1.15 if fn[0] in "PV" and lo>40 else d.max(2)
        a=np.clip((d-lo)/(lo*1.9),0,1)
        sl=(slice(y0-Y0,y1-Y0),slice(x0-X0,x1-X0)); A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],a[sl]); B[y0:y1,x0:x1]=b[sl]
        hard[y0:y1,x0:x1]|=((d>lo*.55)*255).astype(np.uint8)[sl]
    grow=max(5,int(W*.0045))|1; m=cv2.dilate(hard,np.ones((grow,grow),np.uint8))
    sc=.5; small=cv2.inpaint(cv2.resize(im,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA),cv2.resize(m,None,fx=sc,fy=sc,interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA)
    fill=cv2.resize(small,(W,H),interpolation=cv2.INTER_CUBIC); soft=cv2.GaussianBlur(m,(0,0),grow/3).astype(np.float32)[:,:,None]/255; soft=np.maximum(soft,(m>0)[:,:,None])
    base=f*(1-soft)+fill*soft
    a=A[:,:,None]; col=np.where(a>.02,(f-(1-a)*base)/np.maximum(a,.02),f).clip(0,255)
    # Carry the ink colour past the letter edges, so shrinking the texture never pulls wall colour into them.
    wt=np.where(a>.5,a,0); num=cv2.GaussianBlur(col*wt,(0,0),7); den=cv2.GaussianBlur(wt[:,:,0],(0,0),7)[:,:,None]
    near=np.where(den>1e-4,num/np.maximum(den,1e-4),0); save=np.where(a>.02,col,near).clip(0,255)
    n=fn.split(".")[0]; cv2.imwrite(f"{out}/{n}-type.png",np.dstack([save,A*255]).astype(np.uint8)); cv2.imwrite(f"{out}/{n}-base.jpg",base.astype(np.uint8),[1,96])
    r=np.abs(base*(1-a)+col*a-f); rep[n]={"meanError":round(float(r.mean()),3),"p999":round(float(np.percentile(r,99.9)),1)}
print(json.dumps(rep,indent=0))
if len(sys.argv)>1:
    t=[]
    for n in rep:
        T=cv2.imread(f"{out}/{n}-type.png",-1).astype(float); a=T[:,:,3:]/255; g=np.array([128,128,128.]); o=T[:,:,:3]*a+g*(1-a)
        w=lambda i:cv2.resize(i.astype(np.uint8),(640,360),interpolation=cv2.INTER_AREA)[:,:370]
        t.append(np.hstack([w(o),w(cv2.imread(f"{out}/{n}-base.jpg"))]))
    t.append(np.zeros_like(t[0])); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(t[i:i+3]) for i in range(0,12,3)]))
