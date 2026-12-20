"""Offline shaded preview of the actual Three.js meshes. Requires Pillow and numpy."""
import sys
import numpy as np
from PIL import Image,ImageDraw
source,dest,mode=sys.argv[1:]
a=np.fromfile(source,dtype=np.float32).reshape((-1,12))
P=a[:,:9].reshape((-1,3,3)); C=a[:,9:]
v=np.array([.88,.8,1.3] if mode=='model' else [.46,1.0,1.15]);v/=np.linalg.norm(v)
r=np.cross(np.array([0.,1.,0.]),v);r/=np.linalg.norm(r)
u=np.cross(v,r)
N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);length=np.linalg.norm(N,axis=1);keep=(length>1e-10)&(N@v>0)
layers=np.arange(len(P))[keep];P=P[keep];C=C[keep];N=N[keep]/length[keep,None]
light=np.array([-.35,.85,.39]);light/=np.linalg.norm(light)
shade=.50+.50*np.clip(N@light,0,1)
C=(C*shade[:,None]+12).clip(0,255).astype('uint8')
xy=np.stack((P@r,-P@u),axis=2);dep=(P@v).mean(axis=1)
lo=xy.min(axis=(0,1));hi=xy.max(axis=(0,1))
w,h=(1120,730) if mode in ('campus','cell') else (640,420)
scale=min((w-65)/(hi[0]-lo[0]),(h-50)/(hi[1]-lo[1]))
s=2
xy=np.rint((xy-(lo+hi)/2)*scale*s+np.array([w*s/2,h*s/2])).astype('int32')
im=Image.new('RGB',(w*s,h*s));draw=ImageDraw.Draw(im)
for y in range(h*s):
 t=y/(h*s); draw.line([(0,y),(w*s,y)],fill=(int(34+8*t),int(48+12*t),int(57+13*t)))
order=np.argsort(dep)
if mode=="cell": order=np.concatenate((order[layers[order]<12],order[layers[order]>=12]))
if mode=="campus": order=np.concatenate((order[layers[order]<12],order[(layers[order]>=12)&(layers[order]<132)],order[layers[order]>=132]))
for i in order:
 draw.polygon([tuple(p) for p in xy[i]],fill=tuple(C[i]))
im.resize((w,h),Image.Resampling.LANCZOS).save(dest,'WEBP',quality=91)
