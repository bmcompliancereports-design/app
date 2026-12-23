# Contact sheet, V22 against V23 at the same narration, and the frames around every important cut.
import json,cv2
from PIL import Image,ImageDraw,ImageFont
Q='out/quiet/'; f1=ImageFont.truetype('public/assets/fonts/Georgia.ttf',18)
def grab(p,fs):
    c=cv2.VideoCapture(p); r={}; want=set(fs)
    for n in range(max(fs)+1):
        c.grab()
        if n in want: r[n]=c.retrieve()[1]
    return r
cues=json.load(open('work/v23q/cues.json')); CUTS=(834,977,1537,2536,2747,3098,3534); FADE=range(3344,3392,4)
mids=[(c['from']+c['to'])//2 for c in cues]+[3700,3960]; secs=list(range(0,4020,60))+[4019]; strips=[x+d for x in CUTS for d in range(-2,3)]+list(FADE)
A=grab('out/GSTUDIO_BACKWARDS_MASTER_V23_QUIET_PRECISION.mp4',mids+secs+strips); B=grab('out/GSTUDIO_BACKWARDS_MASTER_V22_9x16_60FPS.mp4',mids)
im=lambda x,w: Image.fromarray(cv2.cvtColor(cv2.resize(x,(w,w*16//9),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB))
def sheet(cells,cols,cw,ch,name):
    s=Image.new('RGB',(cols*(cw+12)+12,-(-len(cells)//cols)*(ch+40)+12),'#222'); d=ImageDraw.Draw(s)
    for i,(ims,t) in enumerate(cells):
        x=12+(i%cols)*(cw+12); y=36+(i//cols)*(ch+40); d.text((x,y-26),t,font=f1,fill='#F1EDE5')
        for j,p in enumerate(ims): s.paste(p,(x+j*(p.width+4),y))
    s.save(Q+name,quality=90)
sheet([([im(A[f],216)],f'{f/60:.1f} s   {f}') for f in secs],12,216,384,'CONTACT_SHEET_V23.jpg')
sheet([([im(B[f],180),im(A[f],180)],f'{f/60:.1f} s   V22 | V23') for f in mids],7,364,320,'COMPARE_V22_V23.jpg')
sheet([([im(A[f],216)],str(f)) for f in strips],10,216,384,'TRANSITION_FRAMES.jpg')
