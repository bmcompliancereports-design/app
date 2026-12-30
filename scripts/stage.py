# Bakes the dark stage (one soft lighter pool, dithered) and one soft card shadow. Nothing is blurred live.
import numpy as np; from PIL import Image, ImageFilter
r=np.random.default_rng(3); W,H=1080,1920; y,x=np.mgrid[0:H,0:W]
d=((x-540)/760)**2+((y-740)/900)**2; k=np.exp(-d*1.9)[...,None]; k=(k-k.min())/(k.max()-k.min())
a=np.array([33,29,25.])+k*np.array([25,21.5,18.])+r.normal(0,.9,(H,W,1)); Image.fromarray(np.clip(a+.5,0,255).astype('uint8')).save('assets/baked/stage.png')
P=120; s=np.zeros((800+2*P,600+2*P)); s[P+10:P+790,P+10:P+590]=1
im=lambda q:np.asarray(Image.fromarray((s*255).astype('uint8')).filter(ImageFilter.GaussianBlur(q)),float)/255
al=np.maximum(np.roll(im(34),30,0)*.62,np.roll(im(8),7,0)*.42); o=np.zeros(s.shape+(4,),'uint8'); o[...,:3]=(8,6,5); o[...,3]=(al*255).astype('uint8'); Image.fromarray(o).save('assets/baked/shadow.png')
