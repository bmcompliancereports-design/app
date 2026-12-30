# Where is the picture light behind the subtitle? Used to set those letters in espresso instead of linen.
import numpy as np, json; from PIL import Image
out={}
for n,l in (('escolta',25),('amalfi',23)):
    rows=[]
    for i in range(l):
        s=1.02+.0036*i; a=np.asarray(Image.open(f'assets/cap/open-{n}/{i:03d}.jpg').convert('RGB'),float); y=lambda Y:int(760+(Y-760)/s)
        b=a[y(1355):y(1455)].mean(0); lum=b@[.299,.587,.114]; hot=(lum>150)&(b[:,1]>125)
        hot=np.convolve(hot,np.ones(9)/9,'same')>.5; idx=np.where(hot[100:980])[0]+100
        rows.append([round(540+(idx.min()-540)*s),round(540+(idx.max()-540)*s)] if len(idx)>12 else [0,0])
    out[n]=rows
json.dump(out,open('src/lightband.json','w')); print(out)
