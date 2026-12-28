"""Builds dist/ and living-room-site.zip: only what visitors need.  python3 tools/pack_site.py"""
import numpy as np,zlib,struct,shutil,os,zipfile
shutil.copytree('src','dist/src',dirs_exist_ok=True,ignore=shutil.ignore_patterns('export.js','.DS_Store'));shutil.copytree('vendor','dist/vendor',dirs_exist_ok=True,ignore=shutil.ignore_patterns('.DS_Store'));shutil.copy('index.html','dist/index.html')
b=np.fromfile('data/bake.bin',np.uint8);h=8+struct.unpack('<I',b[4:8].tobytes())[0];w=b[h:].view('<u2') if h%2==0 else None
q=((np.minimum(w.astype(np.uint32)+2,65535))&0xFFFC).astype(np.uint16);q=np.where((w&0x7fff)>0x7bf0,w,q).astype(np.uint16)
f=lambda a:np.frombuffer(a.astype('<u2').tobytes(),'<f2').astype(np.float64);print('largest relative change',np.max(np.abs(f(q)-f(w))/np.maximum(np.abs(f(w)),1e-2)))
d=q.copy();d[4:]=q[4:]-q[:-4];s=d.astype(np.int16)>>2 if False else d;pl=np.concatenate([s&255,s>>8]).astype(np.uint8)
co=zlib.compressobj(9,zlib.DEFLATED,31);out=co.compress(struct.pack('<I',h)+b[:h].tobytes()+pl.tobytes())+co.flush();open('dist/data/light.dat','wb').write(out);print('light',len(out))
m=open('dist/src/main.js').read();a="await(await fetch('./data/bake.bin')).arrayBuffer()";assert m.count(a)==1
m=m.replace(a,"await light()").replace("async function boot(){","""async function light(){const r=await fetch('./data/light.dat');if(!r.ok)throw new Error('light '+r.status);const u=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),h=u[0]|u[1]<<8|u[2]<<16,n=(u.length-4-h)/2,o=new Uint8Array(h+n*2);o.set(u.subarray(4,4+h));const w=new Uint16Array(o.buffer,h,n),a=4+h,b=a+n;for(let i=0;i<n;i++)w[i]=(u[a+i]|u[b+i]<<8)+(i>3?w[i-4]:0);return o.buffer}
async function boot(){""",1);open('dist/src/main.js','w').write(m)
for p in('dist/data/bake.bin','dist/src/export.js'):
    if os.path.exists(p):os.remove(p)
z=zipfile.ZipFile('living-room-site.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9)
for r,_,fs in os.walk('dist'):
    for x in sorted(fs):p=os.path.join(r,x);z.write(p,os.path.relpath(p,'dist'))
z.close();print('zip',os.path.getsize('living-room-site.zip'),len(z.namelist()),z.namelist())
