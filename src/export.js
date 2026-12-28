// Exports the finished room (geometry, materials, painted art, weaves) for the Unreal build.
import * as THREE from 'three';
import { TEX } from './materials.js';
const post=(n,b)=>fetch('/save/'+n,{method:'POST',body:b}).then(r=>{if(!r.ok)throw new Error(n+' '+r.status)});
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const png=c=>new Promise(r=>c.toBlob(r,'image/png'));
export async function exportRoom(W,renderer){
  W.root.updateMatrixWorld(true);const mats=[],key=new Map(),meshes=[],chunks=[];let off=0;const maps=new Map();
  const put=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(b.slice());off+=b.length;const p=(4-off%4)%4;if(p){chunks.push(new Uint8Array(p));off+=p}return o};
  const mapId=t=>{if(!t||!t.image)return null;const im=t.image;if(!maps.has(im))maps.set(im,'map'+maps.size);return maps.get(im)};
  const matId=(m,ext,over)=>{const o=m.userData?.opts||{},u=m.uniforms||{};const c=(over?.c)||(m.color?m.color.toArray():u.c?u.c.value.toArray():[.5,.5,.5]),c2=u.c2?u.c2.value.toArray():null;
    const d={c,c2,rough:o.rough??.8,metal:o.metal||0,tex:o.tex||null,tri:o.tri?1:0,scale:o.scale??1,nrm:o.nrm??1,alb:o.alb??1,ro:o.ro??0,fuzz:o.fuzz||0,key:o.key||'',map:mapId(m.map||null),emissive:o.emissive||0,clear:o.phys?.clearcoat||0,frag:o.frag||'',spec:o.spec?(o.spec.match(/vec3 tn=vec3\(([^)]*)\)/)||[])[1]||'':'',glass:m.isShaderMaterial&&!ext?1:0,ext:ext?1:0,dbl:m.side===THREE.DoubleSide?1:0,water:u.uTime&&!u.c&&ext?1:0,extcode:ext&&u.c?m.fragmentShader.match(/a\*=\.86\+\.28\*vn\(q\*38\.\);(.*)/)?.[1]||'':'',...(over||{})};
    const k=JSON.stringify(d);if(!key.has(k)){key.set(k,mats.length);mats.push(d)}return key.get(k)};
  const add=(name,P,N,UV,ix,mw,mat,extra={})=>{const n=P.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let q=0;q<3;q++){const v=P[i*3+q];if(v<lo[q])lo[q]=v;if(v>hi[q])hi[q]=v}
    const p=new Uint16Array(n*3),nn=new Int16Array(n*2),uv=new Float32Array(n*2);for(let i=0;i<n;i++){for(let q=0;q<3;q++)p[i*3+q]=Math.round((P[i*3+q]-lo[q])/((hi[q]-lo[q])||1)*65535);
      let x=N[i*3],y=N[i*3+1],z=N[i*3+2];const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;z/=s;if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),b=(1-Math.abs(x))*(y<0?-1:1);x=a;y=b}nn[i*2]=Math.round(x*32767);nn[i*2+1]=Math.round(y*32767)}
    if(UV)uv.set(UV.subarray?UV.subarray(0,n*2):UV);const u=new Uint32Array(ix);meshes.push({name,n,t:u.length/3,lo,hi,p:put(p),nr:put(nn),uv:put(uv),ix:put(u),m:mw,mat,...extra})};
  const TI=new Map((W.things||[]).map((t,i)=>[t,i]));
  W.root.traverse(m=>{if(!m.isMesh)return;let ext=false;m.traverseAncestors(a=>{if(a===W.exterior)ext=true});const g=m.geometry,A=g.attributes;const mw=m.matrixWorld.toArray();
    if(A.io){ // foliage cards become real quads
      const n=g.instanceCount,P=new Float32Array(n*12),N=new Float32Array(n*12),UV=new Float32Array(n*8),ix=new Uint32Array(n*6),v=new THREE.Vector3(),q=new THREE.Quaternion();const bp=A.position,bu=A.uv;
      for(let i=0;i<n;i++){q.fromArray(A.iq.array,i*4);const s=A.io.getW(i);for(let k=0;k<4;k++){v.fromBufferAttribute(bp,k).multiplyScalar(s).applyQuaternion(q);const o=(i*4+k)*3;P[o]=v.x+A.io.getX(i);P[o+1]=v.y+A.io.getY(i);P[o+2]=v.z+A.io.getZ(i);N[o]=A.ik.getX(i);N[o+1]=A.ik.getY(i);N[o+2]=A.ik.getZ(i);UV[(i*4+k)*2]=bu.getX(k);UV[(i*4+k)*2+1]=bu.getY(k)}ix.set([0,2,1,2,3,1].map(x=>x+i*4),i*6)}
      const u=m.material.uniforms;add('foliage',P,N,UV,ix,mw,matId(m.material,true,{c:u.ca.value.toArray(),c2:u.cb.value.toArray(),key:'leaf',map:mapId(u.t.value),dbl:1,water:0}));return}
    if(ext&&m.material.side===THREE.BackSide)return; // sky dome and painted backdrop: Unreal has its own sky
    const nm=m.name||m.parent?.name||'part';const t=m.userData.thing;const n=A.position.count;const ix=g.index?g.index.array:[...Array(n).keys()];
    add(nm,A.position.array,A.normal.array,A.uv?.array,ix,mw,matId(m.material,ext),{thing:t?TI.get(t):-1,curtain:m.userData.curtain?1:0})});
  for(const[im,id]of maps){let c=im;if(!(im instanceof HTMLCanvasElement)){c=cvs(im.width,im.height);c.getContext('2d').drawImage(im,0,0)}await post(id+'.png',await png(c))}
  for(const k in TEX){const rt=TEX[k].renderTarget||null;const S=k==='marble'||k==='floor'?2048:1024,b=new Uint8Array(S*S*4);
    // draw the tile through the renderer so no internal handle is needed
    const r2=new THREE.WebGLRenderTarget(S,S,{depthBuffer:false}),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:TEX[k]}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=textureLod(t,v,0.);}',depthTest:false,blending:THREE.NoBlending}));sc.add(q);
    renderer.setRenderTarget(r2);renderer.render(sc,new THREE.OrthographicCamera(-1,1,1,-1,0,1));renderer.readRenderTargetPixels(r2,0,0,S,S,b);renderer.setRenderTarget(null);r2.dispose();
    for(const[sfx,f]of[['n',(i,d,o)=>{const x=b[i]/127.5-1,y=b[i+1]/127.5-1;d[o]=b[i];d[o+1]=b[i+1];d[o+2]=(Math.sqrt(Math.max(0,1-x*x-y*y))*.5+.5)*255}],['a',(i,d,o)=>{d[o]=b[i+2];d[o+1]=b[i+3];d[o+2]=0}]]){const c=cvs(S,S),x=c.getContext('2d'),im=x.createImageData(S,S);for(let y=0;y<S;y++)for(let X=0;X<S;X++){const i=((S-1-y)*S+X)*4,o=(y*S+X)*4;f(i,im.data,o);im.data[o+3]=255}x.putImageData(im,0,0);await post('tex_'+k+'_'+sfx+'.png',await png(c))}}
  await post('room.bin',new Blob(chunks));await post('room.json',JSON.stringify({mats,meshes,things:(W.things||[]).map(t=>({name:t.name,kind:t.kind}))}));return{meshes:meshes.length,mats:mats.length,mb:off/1e6,maps:maps.size}}
