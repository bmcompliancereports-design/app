import cv2,glob,os
from multiprocessing import Pool
D='/root/.claude/uploads/1bf797bc-b11e-5ba6-bce9-10d996f7fd65/'
J=[(D+'4fa6cf72-image.jpg','clean/P1.png',2.2),(D+'595bd8e4-image.jpg','clean/P2.png',2.2)]+[(f,'clean/'+os.path.basename(f),1.8) for f in sorted(glob.glob('src/*.png'))]
def go(j):
    cv2.setNumThreads(1);a=cv2.imread(j[0]);b=cv2.fastNlMeansDenoisingColored(a,None,j[2],j[2],5,15);g=cv2.GaussianBlur(b,(0,0),1.1);cv2.imwrite(j[1],cv2.addWeighted(cv2.addWeighted(b,.75,a,.25,0),1.3,g,-.3,0))
if __name__=='__main__':
    with Pool(4) as p:p.map(go,J,1)
