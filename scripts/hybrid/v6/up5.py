import torch,cv2,os,numpy as np,time
from up import net
torch.set_num_threads(4);net=net.to(memory_format=torch.channels_last);t0=time.time()
for l in open('todo.txt'):
    n,a,b,s,box=l.split();os.makedirs('u'+n,exist_ok=True);d=f'u{n}/{int(a):03d}.png'
    if os.path.exists(d):continue
    x0,y0,x1,y1=map(int,box.split(','));im=cv2.imread(f'f{n}/{int(a):03d}.png');t=torch.from_numpy(im[y0:y1,x0:x1,::-1].copy()).permute(2,0,1)[None].float().contiguous(memory_format=torch.channels_last)/255
    with torch.inference_mode(),torch.autocast('cpu',torch.bfloat16):o=net(t)[0].float().permute(1,2,0).numpy()
    o=cv2.resize((o.clip(0,1)*255).round().astype(np.uint8)[...,::-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);cv2.imwrite('tmp5.png',o);os.replace('tmp5.png',d)
print('ok',round(time.time()-t0))
