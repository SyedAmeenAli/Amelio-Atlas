import cv2,sys
V=sys.argv[1];c=cv2.VideoCapture(V);n=int(c.get(7));fps=c.get(5);print(n,fps,n/fps)
T=24;cols=4;W,H=480,270;sheets=[]
import numpy as np
for s in range(2):
    tiles=[]
    for i in range(12):
        k=s*12+i;t=(k+0.5)/T*(n/fps);c.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,f=c.read()
        if not ok:f=np.zeros((H,W,3),np.uint8)
        f=cv2.resize(f,(W,H));cv2.putText(f,f'{int(t//60)}:{int(t%60):02d}',(8,24),cv2.FONT_HERSHEY_SIMPLEX,0.8,(0,255,255),2);tiles.append(f)
    rows=[np.hstack(tiles[r*3:(r+1)*3]) for r in range(4)];cv2.imwrite(f'C:/amelio_atlas/.frames/sheet{s}.jpg',np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,80])
