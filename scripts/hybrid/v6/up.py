import torch,torch.nn as nn,cv2,numpy as np,sys,time,os
torch.set_num_threads(int(os.environ.get('T','2')))
class N(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__();b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc):b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b.append(nn.Conv2d(nf,3*up*up,3,1,1));s.body=nn.ModuleList(b);s.up=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for m in s.body:o=m(o)
        return s.up(o)+nn.functional.interpolate(x,scale_factor=4,mode='nearest')
d=torch.load('up_model/g.pth',map_location='cpu',weights_only=True);net=N();net.load_state_dict(d.get('params',d));net.eval()
def go(src,dst,box):
    x0,y0,x1,y1=box;im=cv2.imread(src);t=torch.from_numpy(im[y0:y1,x0:x1,::-1].copy()).permute(2,0,1)[None].float()/255
    with torch.inference_mode():o=net(t)[0].permute(1,2,0).numpy()
    o=(o.clip(0,1)*255).round().astype(np.uint8)[...,::-1];o=cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    cv2.imwrite(dst,o)
if __name__=='__main__':
    n=sys.argv[1];a,b,s,box=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),tuple(map(int,sys.argv[5].split(',')));os.makedirs('u'+n,exist_ok=True);t=time.time()
    for i in range(a,b+1,s):
        if not os.path.exists(f'u{n}/{i:03d}.png'):go(f'f{n}/{i:03d}.png',f'u{n}/{i:03d}.png',box)
    print(n,a,b,round(time.time()-t,1),'s')
