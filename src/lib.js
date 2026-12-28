import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'addons/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'addons/RoundedBoxGeometry.js';
export { mergeGeometries, mergeVertices };
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const P=new Uint8Array(512);{const r=rng(7);const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=(r()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
export function noise(x,y=0,z=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z);
  const h=(i,j,k)=>P[P[P[(X+i)&255]+((Y+j)&255)]+((Z+k)&255)]/127.5-1;
  return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w)}
export const fbm=(x,y=0,z=0,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s};

export function clean(g){ // keep only position/normal/uv, indexed
  const o=new THREE.BufferGeometry();const n=g.attributes.position.count;
  o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.attributes.position.array),3));
  o.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(g.attributes.normal.array),3));
  o.setAttribute('uv',new THREE.BufferAttribute(g.attributes.uv?new Float32Array(g.attributes.uv.array):new Float32Array(n*2),2));
  let idx=g.index?Array.from(g.index.array):[...Array(n).keys()];o.setIndex(idx);return o}
export const merge=list=>mergeGeometries(list.map(clean));
export function xf(g,{p=[0,0,0],r=[0,0,0],s=1}={}){const m=new THREE.Matrix4().compose(V3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?V3(...s):V3(s,s,s));g.applyMatrix4(m);return g}
export function rbox(w,h,d,r=.004,seg=2,at){const g=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2.01,h/2.01,d/2.01));if(at)g.translate(...at);return g}
export function tbox(x0,y0,z0,x1,y1,z1,step=.3){const w=x1-x0,h=y1-y0,d=z1-z0,n=v=>Math.max(1,Math.ceil(v/step-1e-6));
  const g=new THREE.BoxGeometry(w,h,d,n(w),n(h),n(d));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g}
export function lathe(pts,seg=48,smoothN=true){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(p[0],1e-4),p[1])),seg)}
export function tube(pts,r,{seg,rad=8,closed=false,tension=.5}={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(...p)),closed,'catmullrom',tension);return new THREE.TubeGeometry(c,seg||pts.length*4,r,rad,closed)}
export function cyl(a,b,r0,r1=r0,seg=12,caps=true){const d=V3().subVectors(V3(...b),V3(...a));const g=new THREE.CylinderGeometry(r1,r0,d.length(),seg,1,!caps);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
export function grid(nu,nv,f,{closeU=false,flip=false}={}){ // f(u,v)->[x,y,z]
  const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(...q);uv.push(i/nu,j/nv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(closeU){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const n=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z)}}
  return g}

// ---- plan outlines -------------------------------------------------------
export function roundPoly(pts,step=.035){ // [x,z,r] corners -> evenly sampled smooth closed loop
  const n=pts.length,raw=[];
  for(let i=0;i<n;i++){const A=pts[(i+n-1)%n],B=pts[i],C=pts[(i+1)%n];
    const la=Math.hypot(A[0]-B[0],A[1]-B[1]),lc=Math.hypot(C[0]-B[0],C[1]-B[1]);
    const ua=[(A[0]-B[0])/la,(A[1]-B[1])/la],uc=[(C[0]-B[0])/lc,(C[1]-B[1])/lc];
    const cos=clamp(ua[0]*uc[0]+ua[1]*uc[1],-1,1),half=Math.acos(cos)/2;
    let t=Math.min(B[2]/Math.tan(half),la*.49,lc*.49);
    for(let k=0;k<=16;k++){const s=k/16,a=(1-s)*(1-s),b=2*s*(1-s)*1.0,c=s*s; // rational-ish quadratic
      const w=Math.sin(half),W=a+b*w+c;
      raw.push([(a*(B[0]+ua[0]*t)+b*w*B[0]+c*(B[0]+uc[0]*t))/W,(a*(B[1]+ua[1]*t)+b*w*B[1]+c*(B[1]+uc[1]*t))/W])}}
  // resample
  const L=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];L.push(L[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}
  const T=L[raw.length],m=Math.round(T/step),out=[];let k=0;
  for(let i=0;i<m;i++){const s=T*i/m;while(L[k+1]<s)k++;const f=(s-L[k])/((L[k+1]-L[k])||1),a=raw[k],b=raw[(k+1)%raw.length];out.push([lerp(a[0],b[0],f),lerp(a[1],b[1],f)])}
  let area=0;for(let i=0;i<m;i++){const a=out[i],b=out[(i+1)%m];area+=a[0]*b[1]-b[0]*a[1]}if(area<0)out.reverse();
  out.nrm=out.map((_,i)=>{const a=out[(i+m-2)%m],b=out[(i+2)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l]});out.len=T;return out}
export const inset=(o,d)=>o.map((p,i)=>[p[0]-o.nrm[i][0]*d,p[1]-o.nrm[i][1]*d]);
export function polyDist(poly){const n=poly.length;return(x,z)=>{let d=1e9,s=1,at=0;for(let i=0,j=n-1;i<n;j=i++){const a=poly[i],b=poly[j],ex=b[0]-a[0],ez=b[1]-a[1],wx=x-a[0],wz=z-a[1];
  const t=clamp((wx*ex+wz*ez)/(ex*ex+ez*ez)),bx=wx-ex*t,bz=wz-ez*t,q=bx*bx+bz*bz;if(q<d){d=q;at=(i-t+n)%n}
  const c1=z>=a[1],c2=z<b[1],c3=ex*wz>ez*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return[s*Math.sqrt(d),at/n]}}
export function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c}return c}
export function cache2D(f,x0,z0,x1,z1,st=.012){const nx=Math.ceil((x1-x0)/st)+2,nz=Math.ceil((z1-z0)/st)+2,a=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a[j*nx+i]=f(x0+i*st,z0+j*st);
  return(x,z)=>{const u=clamp((x-x0)/st,0,nx-1.001),v=clamp((z-z0)/st,0,nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*nx+i;return (a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+nx]*(1-f)+a[k+nx+1]*f)*g}}

// ---- signed distance fields ---------------------------------------------
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const rmax=(a,b,r)=>{const u=Math.max(a+r,0),v=Math.max(b+r,0);return Math.min(Math.max(a,b),-r)+Math.hypot(u,v)};
export const ell=(x,y,z,a,b,c)=>{const k0=Math.hypot(x/a,y/b,z/c),k1=Math.hypot(x/a/a,y/b/b,z/c/c);return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1};
export const caps=(px,py,pz,a,b,r0,r1=r0)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=px-a[0],v=py-a[1],w=pz-a[2];const h=clamp((u*x+v*y+w*z)/(x*x+y*y+z*z));return Math.hypot(u-x*h,v-y*h,w-z*h)-lerp(r0,r1,h)};
export function sdfMesh(f,lo,hi,cell,uvScale=1){ // surface nets + newton projection; normals from the field
  const nx=Math.ceil((hi[0]-lo[0])/cell)+1,ny=Math.ceil((hi[1]-lo[1])/cell)+1,nz=Math.ceil((hi[2]-lo[2])/cell)+1;
  const v=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*ny+j)*nx+i;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[id(i,j,k)]=f(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);
  const vid=new Int32Array(nx*ny*nz).fill(-1),pos=[];
  const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];const c=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let q=0;q<8;q++){c[q]=v[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(c[q]<0)m|=1<<q}
    if(m===0||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E){if((c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);x+=lerp(a&1,b&1,t);y+=lerp(a>>1&1,b>>1&1,t);z+=lerp(a>>2,b>>2,t);n++}
    vid[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+x/n)*cell,lo[1]+(j+y/n)*cell,lo[2]+(k+z/n)*cell)}
  const ix=[];const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=v[id(i,j,k)]<0;
    if(s!==(v[id(i+1,j,k)]<0))quad(vid[id(i,j-1,k-1)],vid[id(i,j,k-1)],vid[id(i,j,k)],vid[id(i,j-1,k)],s);
    if(s!==(v[id(i,j+1,k)]<0))quad(vid[id(i-1,j,k-1)],vid[id(i-1,j,k)],vid[id(i,j,k)],vid[id(i,j,k-1)],s);
    if(s!==(v[id(i,j,k+1)]<0))quad(vid[id(i-1,j-1,k)],vid[id(i,j-1,k)],vid[id(i,j,k)],vid[id(i-1,j,k)],s)}
  const p=new Float32Array(pos),n=new Float32Array(p.length),uv=new Float32Array(p.length/3*2),e=cell*.35;
  for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],gx,gy,gz;
    for(let s=0;s<3;s++){const d=f(x,y,z);gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(s<2){const q=clamp(d,-cell*.5,cell*.5);x-=gx*q;y-=gy*q;z-=gz*q}}
    p[i]=x;p[i+1]=y;p[i+2]=z;n[i]=gx;n[i+1]=gy;n[i+2]=gz;uv[i/3*2]=x*uvScale;uv[i/3*2+1]=z*uvScale}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);return g}
export const grad=(f,x,y,z,e=.006)=>{const gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(gx,gy,gz)||1;return[gx/l,gy/l,gz/l]};

/** Splits every edge longer than L (crack-free) so light stored per vertex has enough points to follow. */
export function tess(g,L){const names=Object.keys(g.attributes),A=names.map(n=>({n,k:g.attributes[n].itemSize,a:Array.from(g.attributes[n].array)}));const P=A[names.indexOf('position')].a;let ix=Array.from(g.index.array),L2=L*L;
  for(let it=0;it<8;it++){const M=new Map(),out=[];let any=false;const mid=(a,b)=>{const dx=P[a*3]-P[b*3],dy=P[a*3+1]-P[b*3+1],dz=P[a*3+2]-P[b*3+2];if(dx*dx+dy*dy+dz*dz<=L2)return -1;const k=a<b?a+'_'+b:b+'_'+a;let v=M.get(k);if(v===undefined){v=P.length/3;for(const q of A)for(let i=0;i<q.k;i++)q.a.push((q.a[a*q.k+i]+q.a[b*q.k+i])/2);M.set(k,v)}any=true;return v};
    for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);const n=(x>=0)+(y>=0)+(z>=0);
      if(!n)out.push(a,b,c);else if(n===3)out.push(a,x,z,x,b,y,z,y,c,x,y,z);
      else if(n===1){if(x>=0)out.push(a,x,c,x,b,c);else if(y>=0)out.push(b,y,a,y,c,a);else out.push(c,z,b,z,a,b)}
      else if(x<0)out.push(y,c,z,a,b,y,a,y,z);else if(y<0)out.push(z,a,x,b,c,z,b,z,x);else out.push(x,b,y,c,a,x,c,x,y)}
    ix=out;if(!any)break}
  const o=new THREE.BufferGeometry();for(const q of A)o.setAttribute(q.n,new THREE.BufferAttribute(new Float32Array(q.a),q.k));o.setIndex(ix);return o}
