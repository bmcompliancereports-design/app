import numpy as np
def G(a,s,axis=0):
    a=np.asarray(a,float);r=int(4*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum()
    p=np.concatenate([np.repeat(a[:1],r,0),a,np.repeat(a[-1:],r,0)]);return np.stack([np.tensordot(k,p[i:i+2*r+1],(0,0)) for i in range(len(a))])
