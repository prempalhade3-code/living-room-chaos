# Runs on Google's computer: unpacks the room and turns it into one GLB with every piece in world position.
import json, struct, tarfile, glob, os, shutil, subprocess, io
import numpy as np
R='/home/ue/room'; shutil.rmtree(R,ignore_errors=True); os.makedirs(R)
b=b''.join(open(f'/content/room.part{i}','rb').read() for i in range(3))
tarfile.open(fileobj=io.BytesIO(b),mode='r:xz').extractall(R)
J=json.load(open(R+'/room.json')); B=open(R+'/room.bin','rb').read()
bufs=[]; off=0; views=[]; acc=[]; meshes=[]; nodes=[]; info=[]
def view(a,target):
    global off
    d=a.tobytes(); d+=b'\0'*(-len(d)%4); views.append(dict(buffer=0,byteOffset=off,byteLength=len(d),target=target)); bufs.append(d); off+=len(d); return len(views)-1
for i,m in enumerate(J['meshes']):
    n,t=m['n'],m['t']
    p=np.frombuffer(B,np.uint16,n*3,m['p']).reshape(-1,3)/65535.; lo,hi=np.array(m['lo']),np.array(m['hi']); p=p*(hi-lo)+lo
    o=np.frombuffer(B,np.int16,n*2,m['nr']).reshape(-1,2)/32767.; x,y=o[:,0].copy(),o[:,1].copy(); z=1-abs(x)-abs(y)
    k=z<0; x2=(1-abs(y))*np.where(x<0,-1,1); y2=(1-abs(x))*np.where(y<0,-1,1); x=np.where(k,x2,x); y=np.where(k,y2,y); N=np.stack([x,y,z],1)
    uv=np.frombuffer(B,np.float32,n*2,m['uv']).reshape(-1,2).copy(); uv[:,1]=1-uv[:,1]; ix=np.frombuffer(B,np.uint32,t*3,m['ix'])
    M=np.array(m['m']).reshape(4,4).T; P=(p@M[:3,:3].T+M[:3,3]).astype(np.float32); I=np.linalg.inv(M)
    N=N@np.linalg.inv(M[:3,:3]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); N=N.astype(np.float32)
    a=len(acc); nm=f'm{i:03d}'
    acc+= [dict(bufferView=view(P,34962),componentType=5126,count=n,type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),
           dict(bufferView=view(N,34962),componentType=5126,count=n,type='VEC3'),dict(bufferView=view(uv,34962),componentType=5126,count=n,type='VEC2'),
           dict(bufferView=view(ix,34963),componentType=5125,count=t*3,type='SCALAR')]
    meshes.append(dict(name=nm,primitives=[dict(attributes=dict(POSITION=a,NORMAL=a+1,TEXCOORD_0=a+2),indices=a+3)])); nodes.append(dict(name=nm,mesh=i))
    info.append(dict(id=nm,name=m['name'],mat=m['mat'],inv=I[:3].tolist(),lo=P.min(0).tolist(),hi=P.max(0).tolist(),thing=m.get('thing',-1),curtain=m.get('curtain',0)))
g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=off)])
j=json.dumps(g).encode(); j+=b' '*(-len(j)%4); bb=b''.join(bufs)
open(R+'/room.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bb))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bb),0x004E4942)+bb)
json.dump(dict(mats=J['mats'],meshes=info),open(R+'/scene.json','w')); subprocess.run(['chown','-R','ue:ue','/home/ue']); print('prepared',len(meshes),'pieces',round(off/1e6),'MB')
