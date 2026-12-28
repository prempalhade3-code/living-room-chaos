import * as THREE from 'three';
import { ROOM as R, MARBLE as MB } from './layout.js';
import { clamp, lerp, noise, smooth } from './lib.js';
import { M } from './materials.js';
// Heavy sheer linen on a rail. Every fold hangs from its own glider: gliders can close up until the folds touch,
// or spread until the cloth is taut, and the cloth below follows them late, like a very long pendulum.
const PER=26,NV=42,TOP=7.90,BOT=.010,FLAT=2.05;
class Curtain{
  constructor(W,o){Object.assign(this,o);this.k=0;this.target=0;this.vel=0;this.sg=Math.sign(this.full);this.F=Math.abs(this.full);this.S0=Math.abs(this.stack);
    const n=this.n=Math.max(5,Math.round(this.F/.235)),NU=this.NU=n*PER,N=(NU+1)*(NV+1);this.gx=this.F/n;this.gm=this.S0/n;this.flat=this.gx*FLAT;
    this.pos=new Float32Array(N*3);this.nor=new Float32Array(N*3);this.fold=new Float32Array(N*3);const uv=new Float32Array(N*2),ix=[];const len=n*this.flat;
    // rows are closer together near the floor and under the rail
    this.vy=[...Array(NV+1)].map((_,j)=>{const t=j/NV;return t-.10*Math.sin(t*Math.PI*2)/Math.PI});
    for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const k=j*(NU+1)+i;uv[k*2]=i/NU*len;uv[k*2+1]=this.vy[j]*(TOP-BOT);this.fold[k*3+2]=Math.min(i,NU-i)/NU*len}
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;(i+j)&1?ix.push(a,b,c,b,d,c):ix.push(a,b,d,a,d,c)}
    const g=this.geo=new THREE.BufferGeometry(),dyn=a=>new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',dyn(this.pos));g.setAttribute('normal',dyn(this.nor));g.setAttribute('aFold',dyn(this.fold));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
    // each fold's own character, fixed for life: where it wanders, how deep it is, small creases
    this.drift=new Float32Array(N);this.deep=new Float32Array(N);this.crease=new Float32Array(N);const sd=this.seed*3.7;
    for(let j=0;j<=NV;j++){const v=this.vy[j],y=v*TOP,fr=smooth(0,.30,1-v);for(let i=0;i<=NU;i++){const u=i/PER,k=j*(NU+1)+i,e=smooth(0,1,u)*smooth(0,1,n-u);
      this.drift[k]=(noise(u*.55,y*.17,sd)*.62+noise(u*1.05,y*.40,sd+5)*.15)*fr*e;this.deep[k]=Math.max(.30,1+(noise(u*.62+3,y*.15,sd+9)*.75+Math.cos(Math.PI*u+sd+noise(u*.3,y*.2,sd+1)*1.5)*.24+noise(u*1.2,y*.45,sd+2)*.18)*fr);
      this.crease[k]=(noise(u*2.2+y*.35,y*.42,sd+4)*.0140+noise(u*4.6-y*.5,y*1.1,sd+6)*.0045)*(.35+.65*fr)}}
    this.x=new Float64Array(n+1);this.b1=new Float64Array(n+1);this.v1=new Float64Array(n+1);this.b2=new Float64Array(n+1);this.v2=new Float64Array(n+1);this.grip=0;this.gripY=1.4;this.hand=false;
    this.mesh=new THREE.Mesh(g,W.curtainMat);this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.name=this.name;this.mesh.userData={sound:'fabric',curtain:this,bakeAs:'curtain',occ:true};W.root.add(this.mesh);this.build();
    W.thing({name:'curtain',obj:this.mesh,kind:'curtain',curtain:this,sound:'fabric',far:4})}
  span(k=this.k){return lerp(this.stack,this.full,k)}
  rest(){const L=lerp(this.S0,this.F,this.k);for(let i=0;i<=this.n;i++){this.x[i]=this.b1[i]=this.b2[i]=L*i/this.n;this.v1[i]=this.v2[i]=0}}
  build(){if(!this.moving)this.rest();const{n,NU,x,pos:P,fold:Fo,sg,flat}=this,w=NU+1,A=new Float32Array(NU+1),X=new Float32Array(NU+1),Gp=new Float32Array(NU+1),L1=new Float32Array(NU+1),L2=new Float32Array(NU+1);
    const gap=i=>x[Math.min(n,Math.max(1,i))]-x[Math.min(n,Math.max(1,i))-1];
    for(let i=0;i<=NU;i++){const u=i/PER,c=Math.min(n-1,Math.floor(u)),f=u-c;const g=lerp(gap(c+1),f<.5?gap(c):gap(c+2),Math.abs(f-.5)*.9);Gp[i]=g;A[i]=Math.min(.082,Math.sqrt(Math.max(flat*flat-g*g,1e-4))/4.05);X[i]=lerp(x[c],x[c+1],f);L1[i]=lerp(this.b1[c]-x[c],this.b1[c+1]-x[c+1],f);L2[i]=lerp(this.b2[c]-x[c],this.b2[c+1]-x[c+1],f)}
    const gr=this.grip,gy=this.gripY;
    for(let j=0;j<=NV;j++){const v=this.vy[j],h=1-v,y=lerp(BOT,TOP,v),head=lerp(.62,1,smooth(0,.10,h)),flare=1+.10*h*h,m1=Math.pow(h,1.45),m2=Math.sin(Math.PI*Math.pow(h,.8))*.9,gh=gr?gr*Math.exp(-(((y-gy)/.85)**2)):0,low=smooth(.10,0,y);
      for(let i=0;i<=NU;i++){const k=j*w+i,u=i/PER,ph=(u+this.drift[k])*Math.PI*2,s=Math.sin(ph),lobe=s/Math.sqrt(.40+.60*s*s),near=gh?gh*Math.exp(-(n-u)/1.6):0;
        const a=A[i]*this.deep[k]*head*flare*(1-.45*near),g=Gp[i],omega=Math.sin(ph*2)*(.085+.04*(1-g/this.gx))*g;
        const al=X[i]+omega+this.drift[k]*g*.35+(noise(y*.33,u*.25,this.seed)*.020+(u/n-.5)*.05*h)*smooth(0,.35,h)+L1[i]*m1+L2[i]*m2+near*.07*Math.sign(this.vel||0);
        const d=lobe*a+this.crease[k]+Math.abs(L2[i])*m2*.35+Math.abs(L1[i])*m1*.10+low*.010*noise(u*.8,3,this.seed)+near*.05;
        const q=k*3,o=y+(j===0?.003*noise(u*1.3,7,this.seed):0);if(this.axis==='x'){P[q]=this.at+al*sg;P[q+1]=o;P[q+2]=this.off+d}else{P[q]=this.off+d*this.out;P[q+1]=o;P[q+2]=this.at+al*sg}
        Fo[q]=lobe;Fo[q+1]=1-g/flat}}
    const at=this.geo.attributes;at.position.needsUpdate=true;at.aFold.needsUpdate=true;this.normals();this.geo.boundingSphere=null;this.geo.boundingBox=null}
  normals(){const P=this.pos,N=this.nor,NU=this.NU,w=NU+1,fl=(this.axis==='x'?1:-this.out)*this.sg;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const k=(j*w+i)*3,a=(j*w+Math.max(i-1,0))*3,b=(j*w+Math.min(i+1,NU))*3,c=(Math.max(j-1,0)*w+i)*3,d=(Math.min(j+1,NV)*w+i)*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[c],vy=P[d+1]-P[c+1],vz=P[d+2]-P[c+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;N[k]=x/l;N[k+1]=y/l;N[k+2]=z/l}
    this.geo.attributes.normal.needsUpdate=true}
  update(dt){const goal=lerp(this.S0,this.F,this.target),n=this.n,x=this.x;const gw=this.hand?1:0;
    if(!this.moving){if(Math.abs(goal-x[n])<.002&&!gw)return false;this.rest();this.moving=true;this.lv=0}
    this.grip+=(gw-this.grip)*Math.min(1,dt*(gw?9:3.5));const st=Math.max(1,Math.ceil(dt/.0085)),h=dt/st;let e=0;
    for(let s=0;s<st;s++){ // the leading glider: a hand is quick, a gentle push is not
      const d=goal-x[n],vm=this.hand?2.4:1.05,want=clamp(d*(this.hand?9:2.6),-vm,vm),acc=this.hand?16:2.1;this.lv+=clamp(want-this.lv,-acc*h,acc*h);const old=Float64Array.from(x);x[n]=clamp(x[n]+this.lv*h,this.S0,this.F);
      // springiness of the cloth evens the folds out slowly; then gaps are held between touching and taut
      for(let i=1;i<n;i++)x[i]+=((old[i-1]+old[i+1])*.5-old[i])*Math.min(.45,h*9);
      for(let p=0;p<3;p++){for(let i=n-1;i>0;i--)x[i]=clamp(x[i],x[i+1]-this.gx,x[i+1]-this.gm);for(let i=1;i<n;i++)x[i]=clamp(x[i],x[i-1]+this.gm,x[i-1]+this.gx)}
      for(let i=0;i<=n;i++){const vx=(x[i]-old[i])/h;for(const[b,v,w,z]of[[this.b1,this.v1,2.5,.30],[this.b2,this.v2,6.2,.24]]){v[i]+=((x[i]-b[i])*w*w-2*z*w*(v[i]-vx*.55))*h;b[i]+=v[i]*h}}
      for(const[b,m]of[[this.b1,.34],[this.b2,.10]]){for(let i=1;i<n;i++){const a=b[i]-x[i],t=(b[i-1]-x[i-1]+b[i+1]-x[i+1])*.5;b[i]=x[i]+clamp(a+(t-a)*Math.min(.5,h*14),-m,m)}for(const i of[0,n])b[i]=x[i]+clamp(b[i]-x[i],-m,m)}}
    for(let i=0;i<=n;i++)e=Math.max(e,Math.abs(this.b1[i]-x[i]),Math.abs(this.b2[i]-x[i]),Math.abs(this.v1[i])*.15);
    this.k=clamp((x[n]-this.S0)/(this.F-this.S0),0,1);this.vel=this.lv/(this.F-this.S0);this.swing=e;
    if(!gw&&Math.abs(goal-x[n])<.004&&Math.abs(this.lv)<.01&&e<.0035&&this.grip<.02){this.lv=this.vel=0;this.grip=0;this.still=(this.still||0)+1;
      // folds end where they are, no snap
      let far=0;const L=x[n];for(let i=0;i<=n;i++)far=Math.max(far,Math.abs(x[i]-L*i/n));if(far<.0015||this.still>400){this.moving=false;this.still=0;this.build();return 'stop'}}
    this.build();return true}
}
export function buildCurtains(W){
  W.curtainMat=M({color:0xf1ede4,rough:.92,side:THREE.DoubleSide,tex:'linen',scale:4.6,nrm:.55,alb:.55,fuzz:.55,key:'curtain',defs:{SHADOW_PUSH:'0.45'},
    vpars:'attribute vec3 aFold;varying vec3 vFold;',
    vert:`vFold=aFold;{float sw=1.-uv.y/7.9;sw*=sw;transformed+=objectNormal*sw*(.0050*sin(uTime*.62+uv.x*.9)+.0028*sin(uTime*1.07+uv.x*2.1+uv.y*.8));}`,
    fpars:'varying vec3 vFold;float cT,cOcc,cDbl;',
    frag:`{ // hems are doubled cloth with a stitch line; thick and thin yarns run through the weave
      float hy=vUv.y,ed=vFold.z;cDbl=max(step(hy,.12),step(ed,.028));float px=max(fwidth(hy),1e-4),pe=max(fwidth(ed),1e-4);
      float st=max(1.-smoothstep(.0012,.0012+px*1.5,abs(hy-.118)),1.-smoothstep(.0010,.0010+pe*1.5,abs(ed-.026)));diffuseColor.rgb*=1.-.16*st*clamp(.003/px,.2,1.);
      float sl=vn(vec2(vUv.x*3.,vUv.y*230.))*.6+vn(vec2(vUv.x*260.,vUv.y*2.5))*.4;float fd=clamp(.0035/max(px,1e-4),0.,1.);diffuseColor.rgb*=1.+(sl-.5)*.13*fd;
      // light seen through cloth falls away where the cloth turns edge-on; the inside of a fold is closed in by its neighbours
      vec3 cV=normalize(cameraPosition-vWP);float nv=abs(dot(normalize(vWN),cV));cT=exp(-.42*(1./max(nv,.16)-1.))*(1.-.42*cDbl)*(1.+(sl-.5)*.30*fd+(gDet.b-.45)*.5);
      float dp=smoothstep(-1.15,.75,vFold.x);cOcc=mix(1.-.62*smoothstep(.25,.80,vFold.y),1.,dp);}`,
    irr:`{vec3 back=giEval(gi,-wN);irradiance=(E*.74*cOcc+back*.52*cT*mix(.80,1.,cOcc)*vec3(1.,.985,.95));}`,
    sunCode:`#if NUM_DIR_LIGHTS>0
     {vec3 Ln=directionalLights[0].direction;float nl=dot(geometryNormal,Ln);vec3 sc_=directionalLights[0].color;
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
      gSkip=nl>=0.;if(nl<0.)sc_*=canopy(vWP)*sunShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);
      #endif
      reflectedLight.directDiffuse+=(.25+.75*max(-nl,0.))*step(nl,0.)*sc_*vec3(.42,.395,.345)*cT*mix(.72,1.,cOcc)*RECIPROCAL_PI;}
     #endif`});
  const L=R.x0+.215,X=R.x1-.215,B=.25,h=MB.hx+.04;
  const list=[
    {name:'curtain left bay',axis:'z',at:.42,stack:1.12,full:3.2,off:L,out:1,seed:3},
    {name:'curtain back-left corner',axis:'x',at:R.x0+.36,stack:.62,full:1.18,off:B,out:1,seed:11},
    {name:'curtain back-left marble',axis:'x',at:-h,stack:-.66,full:-1.16,off:B,out:1,seed:19},
    {name:'curtain back-right marble',axis:'x',at:h,stack:.66,full:1.40,off:B,out:1,seed:23},
    {name:'curtain back-right corner',axis:'x',at:R.x1-.36,stack:-.70,full:-1.34,off:B,out:1,seed:29},
    {name:'curtain right bay',axis:'z',at:.42,stack:1.02,full:3.2,off:X,out:-1,seed:31},
    {name:'curtain far bay',axis:'z',at:7.12,stack:.95,full:3.15,off:L,out:1,seed:41}];
  W.curtains=list.map(o=>new Curtain(W,o));
}
