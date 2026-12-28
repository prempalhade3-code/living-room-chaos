import * as THREE from 'three';
import { noise, rng, clamp, lerp } from './lib.js';
// Position-based cloth, run once while the room loads. Used for the throws and to inflate the cushions.
function relax(P,C,passes){for(let k=0;k<passes;k++)for(let c=0;c<C.length;c+=5){const a=C[c]*3,b=C[c+1]*3,L=C[c+2];const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-9;const s=(d-L)/d*.5*(d>L?C[c+3]:C[c+4]);P[a]+=x*s;P[a+1]+=y*s;P[a+2]+=z*s;P[b]-=x*s;P[b+1]-=y*s;P[b+2]-=z*s}}
/** Two squares of cloth sewn round the edge and filled. Returns front/back point grids, scaled to -1..1 by -1..1 by -1..1. */
export function pillowSim(seed,N=36,W=.56,H=.52,T=.20){
  const r=rng(seed),w=N+1,id=[new Int32Array(w*w),new Int32Array(w*w)];let n=0;for(let s=0;s<2;s++)for(let j=0;j<w;j++)for(let i=0;i<w;i++){const e=i===0||j===0||i===N||j===N;id[s][j*w+i]=s&&e?id[0][j*w+i]:n++}
  const P=new Float64Array(n*3),Q=new Float64Array(n*3),q0=r()*9;for(let s=0;s<2;s++)for(let j=0;j<w;j++)for(let i=0;i<w;i++){const k=id[s][j*w+i]*3,e=i===0||j===0||i===N||j===N;P[k]=(i/N-.5)*W;P[k+1]=(j/N-.5)*H;P[k+2]=e?noise(i*.3,j*.3,q0)*.003:(s?-1:1)*(.004+.010*Math.abs(noise(i*.35,j*.35,q0+s*5)))}Q.set(P);
  const C=[],dx=W/N,dy=H/N,dd=Math.hypot(dx,dy);for(let s=0;s<2;s++){const g=(i,j)=>id[s][j*w+i];for(let j=0;j<w;j++)for(let i=0;i<w;i++){const ed=(j===0||j===N);const el=(i===0||i===N);
    if(i<N&&!(s&&ed))C.push(g(i,j),g(i+1,j),dx*(ed?.985:1),1,ed?.8:.22);if(j<N&&!(s&&el))C.push(g(i,j),g(i,j+1),dy*(el?.985:1),1,el?.8:.22);
    if(i<N&&j<N){C.push(g(i,j),g(i+1,j+1),dd,.35,.05,g(i+1,j),g(i,j+1),dd,.35,.05)}if(i<N-1)C.push(g(i,j),g(i+2,j),dx*2,.2,.10);if(j<N-1)C.push(g(i,j),g(i,j+2),dy*2,.2,.10)}}
  const Ca=Float64Array.from(C),F=new Float64Array(n*3),mid=(N>>1)*w+(N>>1);
  for(let it=0;it<230;it++){const th=P[id[0][mid]*3+2]-P[id[1][mid]*3+2],pr=.0011*clamp((T-th)/T*3,0,1);F.fill(0);
    for(let s=0;s<2;s++)for(let j=1;j<N;j++)for(let i=1;i<N;i++){const a=id[s][j*w+i-1]*3,b=id[s][j*w+i+1]*3,c=id[s][(j-1)*w+i]*3,d=id[s][(j+1)*w+i]*3,k=id[s][j*w+i]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[c],vy=P[d+1]-P[c+1],vz=P[d+2]-P[c+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=(Math.hypot(x,y,z)||1)*(s?-1:1);F[k]=x/l*pr;F[k+1]=y/l*pr;F[k+2]=z/l*pr}
    for(let k=0;k<n*3;k++){const v=(P[k]-Q[k])*.90;Q[k]=P[k];P[k]+=v+F[k]}relax(P,Ca,5)}
  // take the grid chatter out, keep the creases
  const out=[0,1].map(s=>{const o=new Float32Array(w*w*3);for(let j=0;j<w;j++)for(let i=0;i<w;i++)for(let c=0;c<3;c++){const g=(a,b)=>P[id[s][b*w+a]*3+c];const e=i===0||j===0||i===N||j===N;o[(j*w+i)*3+c]=e?g(i,j):g(i,j)*.4+(g(i-1,j)+g(i+1,j)+g(i,j-1)+g(i,j+1))*.15}return o});
  let mx=0,my=0,mz=0;for(const o of out)for(let i=0;i<o.length;i+=3){mx=Math.max(mx,Math.abs(o[i]));my=Math.max(my,Math.abs(o[i+1]));mz=Math.max(mz,Math.abs(o[i+2]))}for(const o of out)for(let i=0;i<o.length;i+=3){o[i]/=mx;o[i+1]/=my;o[i+2]/=mz}return{N,f:out[0],b:out[1]}}
/** A rectangle of cloth dropped over a solid given as a distance field. A->B in plan, start height y0. */
export function drape(f,{A,B,width,y0,seed=1,cell=.026,gap=.011,steps=250}){
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),NU=Math.round(L/cell),NV=Math.round(width/cell),w=NV+1,n=(NU+1)*w,d=[(B[0]-A[0])/L,(B[1]-A[1])/L],m=[-d[1],d[0]];
  const P=new Float64Array(n*3),Q=new Float64Array(n*3);for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const k=(i*w+j)*3,s=(j/NV-.5)*width,t=i/NU*L;P[k]=A[0]+d[0]*t+m[0]*s;P[k+1]=y0+noise(i*.16,j*.24,seed)*.035;P[k+2]=A[1]+d[1]*t+m[1]*s}Q.set(P);
  const C=[],a=L/NU,b=width/NV,e=Math.hypot(a,b),g=(i,j)=>i*w+j;for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const fu=1+.016*noise(i*.13,j*.21,seed+3);if(i<NU)C.push(g(i,j),g(i+1,j),a,1,.7);if(j<NV)C.push(g(i,j),g(i,j+1),b*(1.012+fu-1),1,.7);if(i<NU&&j<NV)C.push(g(i,j),g(i+1,j+1),e,.30,.12,g(i,j+1),g(i+1,j),e,.30,.12);if(i<NU-1)C.push(g(i,j),g(i+2,j),a*2,.25,.22);if(j<NV-1)C.push(g(i,j),g(i,j+2),b*2,.25,.22)}
  const Ca=Float64Array.from(C),h=.0065;
  const push=(k,fr)=>{let x=P[k],y=P[k+1],z=P[k+2];let s=y<gap?y:f(x,y,z);if(y<gap){P[k+1]=gap;P[k]+=(Q[k]-x)*fr;P[k+2]+=(Q[k+2]-z)*fr;return}if(s>=gap)return;let gx=f(x+h,y,z)-f(x-h,y,z),gy=f(x,y+h,z)-f(x,y-h,z),gz=f(x,y,z+h)-f(x,y,z-h);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;const q=gap-s;x+=gx*q;y+=gy*q;z+=gz*q;const vx=x-Q[k],vy=y-Q[k+1],vz=z-Q[k+2],vn=vx*gx+vy*gy+vz*gz;P[k]=x-(vx-vn*gx)*fr;P[k+1]=y-(vy-vn*gy)*fr;P[k+2]=z-(vz-vn*gz)*fr};
  for(let it=0;it<steps;it++){const late=it>steps*.7?.93:.985;for(let k=0;k<n*3;k+=3){for(let c=0;c<3;c++){const v=(P[k+c]-Q[k+c])*late;Q[k+c]=P[k+c];P[k+c]+=clamp(v,-.018,.018)}P[k+1]-=.00095}relax(P,Ca,7);for(let k=0;k<n*3;k+=3)push(k,.55)}
  for(let r=0;r<2;r++){const S=P.slice();for(let i=1;i<NU;i++)for(let j=1;j<NV;j++)for(let c=0;c<3;c++)P[g(i,j)*3+c]=S[g(i,j)*3+c]*.5+(S[g(i-1,j)*3+c]+S[g(i+1,j)*3+c]+S[g(i,j-1)*3+c]+S[g(i,j+1)*3+c])*.125;for(let k=0;k<n*3;k+=3)push(k,0)}
  const pts=[];for(let i=0;i<n;i++)pts.push([P[i*3],P[i*3+1],P[i*3+2]]);return{P:pts,NU,NV}}
