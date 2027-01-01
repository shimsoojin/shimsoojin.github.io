import cv2, numpy as np, os, json
from concurrent.futures import ProcessPoolExecutor
tr=json.load(open('track2.json'))
def ov(s,vals):
    n=len(tr[s]['x']); tr[s]['x']=list(np.interp(np.linspace(0,1,n),np.linspace(0,1,len(vals)),vals))
ov('S2',[690,690,690]); ov('S3',[460,450,420,420,400,340]); ov('S4',[700,750,720,730,680,640])
json.dump(tr,open('track2.json','w'))
def work(a):
    s,i,k,cx=a
    sr=cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel('models/FSRCNN_x4.pb'); sr.setModel('fsrcnn',4)
    im=cv2.imread(f'r2/{i:05d}.png'); x0=int(round(min(max(cx-280,0),1120-560)))
    c=im[:,x0:x0+560]; up=sr.upsample(c); up=cv2.resize(up,(1080,972),interpolation=cv2.INTER_AREA)
    bl=cv2.GaussianBlur(up,(0,0),1.6); up=cv2.addWeighted(up,1.3,bl,-0.3,0)
    cv2.imwrite(f'/home/claude/sr-no43/assets/vid2/{s}/{k:04d}.jpg',up,[cv2.IMWRITE_JPEG_QUALITY,94])
jobs=[]
for s,d in tr.items():
    os.makedirs(f'/home/claude/sr-no43/assets/vid2/{s}',exist_ok=True)
    jobs+=[(s,d['i0']+j,j+1,x) for j,x in enumerate(d['x'])]
with ProcessPoolExecutor(4) as ex: list(ex.map(work,jobs,chunksize=6))
print({s:len(d['x']) for s,d in tr.items()})
