# Bakes the linen envelope once: paper fibre, a soft flap crease and falloff. No live filters in the film.
import numpy as np; from PIL import Image, ImageFilter
r=np.random.default_rng(7); W,H=1200,2134
n=lambda s,k:np.asarray(Image.fromarray((r.random((H//k+1,W//k+1))*255).astype('uint8')).resize((W,H),3).filter(ImageFilter.GaussianBlur(s)),float)/255-.5
g=r.normal(0,1,(H,W)); im=lambda a:np.asarray(Image.fromarray(np.clip(a*40+128,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)),float)/40-3.2
weave=np.sin(np.arange(W)*2*np.pi/5.2)[None,:]*.5+np.sin(np.arange(H)*2*np.pi/4.7)[:,None]*.5
v=n(60,40)*16+n(3,3)*8+im(g)*2.6+weave*1.1
y,x=np.mgrid[0:H,0:W]; d=(y-(330-abs(x-W/2)*.36)); v+=-13*np.exp(-np.clip(d,0,None)/20)*(d>0)+5*np.exp(-np.clip(-d,0,None)/9)*(d<=0)
v+= -9*((x/W-.42)**2+(y/H-.42)**2)
Image.fromarray(np.clip(np.array([245,241,233])[None,None]+v[...,None]*np.array([.95,1,1.08]),0,255).astype('uint8')).save('assets/baked/paper.jpg',quality=93)
