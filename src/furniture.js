import * as THREE from 'three';
import * as LY from './layout.js';
import { roundPoly, inset, polyDist, cache2D, sdfMesh, smin, smax, rmax, ell, caps, clamp, lerp, smooth, grad, tube, merge, rbox, tbox, cyl, lathe, xf, grid, V3, inPoly, noise, rng } from './lib.js';
import { M, glassMat, U } from './materials.js';
import { mats } from './architecture.js';
import * as paint from './paint.js';
const PRESS={vpars:'uniform vec4 prs;uniform float prr;',vert:`{vec3 dv=position-prs.xyz;float g=exp(-dot(dv,dv)/(prr*prr));float up=max(normal.y,0.)*.75+.25;transformed-=vec3(0.,1.,0.)*g*prs.w*up;float rg=exp(-pow(length(dv)/prr-1.75,2.)*5.);transformed+=normal*rg*prs.w*.07;}`,
 vnorm:`{vec3 dv=position-prs.xyz;float g=exp(-dot(dv,dv)/(prr*prr));objectNormal=normalize(objectNormal-vec3(dv.x,0.,dv.z)*(2.*g*prs.w/(prr*prr)));}`};
export const pressUniforms=(r=.15)=>({prs:{value:new THREE.Vector4(0,-9,0,0)},prr:{value:r}});
export { PRESS };
// ---------------------------------------------------------------- sofas
function sofa(W,name,pts,{thick=.115,color=0xe3dac6,tex='linen',scale=1.5,nrm=.8,alb=.34,cell=.023}){
  const o=roundPoly(pts),n=o.length,D=polyDist(o);
  // shell height along the outline: held high along the back, swooping to the base before each front corner
  const sj=pts.map(p=>{let b=0,q=1e9;o.forEach((a,i)=>{const d=(a[0]-p[0])**2+(a[1]-p[1])**2;if(d<q){q=d;b=i}});return[b/n,p[3]]}).sort((a,b)=>a[0]-b[0]);
  const Hs=s=>{const m=sj.length;let k=sj.findIndex(e=>e[0]>s);if(k<0)k=m;const a=sj[(k+m-1)%m],b=sj[k%m];let sa=a[0],sb=b[0];if(k===0)sa-=1;if(k===m)sb+=1;let t=clamp((s-sa)/(sb-sa||1));const dh=b[1]-a[1];if(Math.abs(dh)>.2)t=dh<0?smooth(.30,.76,t):smooth(.24,.70,t);else t=smooth(0,1,t);return a[1]+dh*t};
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of o){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const m=.09;
  const d2=cache2D((x,z)=>D(x,z)[0],x0-m,z0-m,x1+m,z1+m,.02),h2=cache2D((x,z)=>Hs(D(x,z)[1]),x0-m,z0-m,x1+m,z1+m,.02);
  const wob=(x,y,z)=>noise(x*2.3,y*3,z*2.3)*.0010+noise(x*9,y*9,z*9)*.0003;
  const body=(x,y,z)=>{const d=d2(x,z)-.045*smooth(.25,.8,y)+.012*smooth(.16,.03,y);const base=rmax(d,Math.abs(y-.155)-.115,.032);const H=h2(x,z);const ring=Math.abs(d+thick/2)-thick/2;const sh=rmax(ring,Math.max(y-H,.06-y),.030);return smin(base,sh,.007)+wob(x,y,z)};
  const seat=(ins,y0,y1,r,cr)=>(x,y,z)=>{const d=d2(x,z)+ins;const top=y1+cr*smooth(0,-.34,d)+noise(x*2.1,z*2.1,3)*.0018*smooth(0,-.2,d);return rmax(d-.010*Math.exp(-(((y-(y0+y1)/2)/.05)**2)),Math.max(y-top,y0-y),r)+noise(x*6,y*7,z*6)*.0004};
  const mA=seat(.034,.266,.342,.022,0),mB=seat(.058,.347,.450,.028,.020);
  const mat=M({color,rough:.93,tex,tri:1,scale,nrm,alb,fuzz:.55,baked:1,key:'sofa'+tex}),pu=pressUniforms(.24),matS=M({color,rough:.93,tex,tri:1,scale,nrm,alb,fuzz:.55,baked:1,key:'sofaS'+tex,uniforms:pu,...PRESS});
  const lo=[x0-m,0,z0-m],hi=[x1+m,.98,z1+m];
  W.fix(name+' shell and base',sdfMesh(body,[lo[0],.02,lo[2]],hi,cell),mat,{sound:'sofa'});
  W.fix(name+' seat platform',sdfMesh(mA,[lo[0],.24,lo[2]],[hi[0],.38,hi[2]],cell),mat,{sound:'sofa'});
  const sm=W.fix(name+' seat',sdfMesh(mB,[lo[0],.32,lo[2]],[hi[0],.52,hi[2]],cell*.94),matS,{sound:'sofa'});
  // piping: two lines on the seat, one on the platform, one following the shell edge
  const pip=[];const loop=(ins,y,r)=>{const q=inset(o,ins);pip.push(tube(q.filter((_,i)=>i%2===0).map(p=>V3(p[0],y,p[1])),r,{seg:Math.round(n*1.2),rad:6,closed:true}))};
  loop(.058+.004,.440,.0036);loop(.058+.004,.356,.0036);loop(.034+.003,.333,.0034);
  const ed=[];for(let i=0;i<n;i+=1){const h=Hs(i/n);let p=[o[i][0]+o.nrm[i][0]*(.045*smooth(.25,.8,h)-.006),h+.006,o[i][1]+o.nrm[i][1]*(.045*smooth(.25,.8,h)-.006)];for(let k=0;k<4;k++){const d=body(...p),g=grad(body,...p);p=[p[0]-g[0]*d,p[1]-g[1]*d,p[2]-g[2]*d]}ed.push(V3(...p))}
  // smooth the traced edge a little
  for(let k=0;k<6;k++){const c=ed.map(v=>v.clone());ed.forEach((v,i)=>v.copy(c[i]).multiplyScalar(.5).addScaledVector(c[(i+1)%n],.25).addScaledVector(c[(i+n-1)%n],.25))}
  pip.push(tube(ed.filter((_,i)=>i%2===0),.0048,{seg:Math.round(n*1.4),rad:6,closed:true}));
  W.fix(name+' piping',pip,mat,{sound:'sofa',cast:false,occ:false});
  const pl=inset(o,.030),np=pl.length;W.fix(name+' plinth',[grid(np,1,(u,v)=>{const p=pl[Math.round(u*np)%np];return[p[0],v*.05,p[1]]})],M({color:0x15120f,rough:.7,baked:1,side:THREE.DoubleSide,key:'plinth'}),{sound:'wood'});
  // coarse physics proxy
  const pg=sdfMesh((x,y,z)=>Math.min(body(x,y,z),mB(x,y,z),mA(x,y,z)),[lo[0],.0,lo[2]],hi,.062);W.tri.push(pg);
  W.walk.push({poly:inset(o,-.05),y0:0,y1:.8});
  const S={name,outline:o,D,body,seat:mB,field:(x,y,z)=>Math.min(body(x,y,z),mB(x,y,z)),solid:(x,y,z)=>Math.min(body(x,y,z),mB(x,y,z),mA(x,y,z)),press:pu,mesh:sm,H:Hs,d2,seatY:.462};
  W.thing({name,obj:sm,kind:'sofa',sofa:S,sound:'sofa'});return S}
const withH=(pts,h)=>pts.map((p,i)=>[...p,h[i]]);
export function buildSofas(W){
  const lo=.262;W.sofas={
    back:sofa(W,'back sofa',withH(LY.SOFA_B,[.76,.78,.78,.78,.70,lo,lo,lo,lo,lo]),{color:0xebe5d8}),
    left:sofa(W,'left sofa',withH(LY.SOFA_L,[.77,lo,lo,lo,lo,.77]),{color:0xebe5d8}),
    right:sofa(W,'right sofa',withH(LY.SOFA_R,[lo,.80,.80,.80,.70,lo]),{color:0xefebe2,tex:'boucle',scale:1.5,nrm:.50,alb:.38})};
}
// ---------------------------------------------------------------- striped lounge chair + ball
const STRIPE=(phase)=>`{vec3 l=${phase.pre||'op'};float ph;${phase.code} ph/=.0515;float w=fwidth(ph);float t=abs(fract(ph)-.5)*2.;float s=smoothstep(.52-w,.52+w,t);s=mix(s,.5,clamp(w*1.4-.45,0.,1.));
 vec3 rd=vec3(.150,.013,.011),cr=vec3(.46,.375,.285);diffuseColor.rgb*=mix(rd,cr,s)*(1.-.10*exp(-pow((t-.52)/max(.05,w),2.)));}`;
export function buildChair(W){
  const C=LY.CHAIR,c=Math.cos(C.yaw),s=Math.sin(C.yaw);const pre=`(mat3(${c.toFixed(5)},0.,${s.toFixed(5)}, 0.,1.,0., ${(-s).toFixed(5)},0.,${c.toFixed(5)})*(op-vec3(${C.x.toFixed(3)},0.,${C.z.toFixed(3)})))`;
  const fl=(d,y)=>rmax(d,-y+.004,.05),wr=(x,y,z)=>noise(x*5,y*5,z*5)*.004+noise(x*1.7+4,y*1.7,z*1.7)*.008;
  const scoop=(d,x,y,z)=>smax(d,-ell(x,y-.80,z-.34,.33,.46,.62),.10);
  const main=(x,y,z)=>{let d=ell(x,y-.30,z+.10,.56,.335,.60);d=smin(d,ell(x,y-.50,z+.36,.48,.33,.25),.16);return fl(scoop(d,x,y,z),y)+wr(x,y,z)};
  const lump=(x,y,z)=>{let d=smin(ell(x+.245,y-.755,z+.345,.262,.262,.268),ell(x-.245,y-.735,z+.345,.268,.255,.272),.13);d=smin(d,ell(x,y-.60,z+.33,.34,.20,.19),.12);return d+wr(x,y,z)};
  const arm=sg=>(x,y,z)=>fl(smin(caps(x,y,z,[sg*.395,.27,-.22],[sg*.395,.375,.47],.215,.205),ell(x-sg*.39,y-.24,z-.10,.215,.24,.48),.12),y)+wr(x+2*sg,y,z);
  const mk=(name,f,code,lo,hi)=>{const u=pressUniforms(.17);const g=xf(sdfMesh(f,lo,hi,.026),{r:[0,C.yaw,0],p:[C.x,0,C.z]});const m=W.fix('lounge chair '+name,g,M({color:0xffffff,bakeColor:0x9a6a58,rough:.9,tex:'jersey',tri:1,scale:3.2,nrm:.55,alb:.8,fuzz:.4,baked:1,uniforms:u,...PRESS,frag:STRIPE({pre,code})}),{sound:'sofa'});W.thing({name:'lounge chair',obj:m,kind:'chair',press:u,sound:'sofa'});return m};
  mk('body',main,'if(l.y>.36&&l.z>-.22&&abs(l.x)<.36)ph=l.x*.96+.03*sin(l.z*6.);else if(l.z<-.52)ph=l.y*.97+l.x*.22;else ph=l.y*.80-l.z*.60;',[-.7,-.03,-.80],[.7,1.05,.7]);
  mk('headrest',lump,'float ax=abs(l.x)-.245;float zc=l.z+.345;if(zc<-.135-.10*(l.y-.75))ph=l.x*.97+l.y*.24;else if(l.y<.585-.10*zc)ph=l.y*1.02+.10*l.x;else ph=(zc*.90+(l.y-.75)*.42)+.045*cos(ax*9.);',[-.64,.30,-.76],[.64,1.12,.15]);
  for(const sg of[-1,1])mk((sg<0?'left':'right')+' arm',arm(sg),`float e=.485+.22*(l.y-.36);if(l.z>e)ph=l.y*.97+(l.x-(${sg}.*.395))*.20;else ph=l.z*.97-(l.y-.3)*.16+.018*sin(l.x*9.+l.y*5.);`,[sg*.41-.36,-.03,-.62],[sg*.41+.36,.72,.80]);
  const pg=xf(sdfMesh((x,y,z)=>Math.min(main(x,y,z),lump(x,y,z),arm(-1)(x,y,z),arm(1)(x,y,z)),[-.75,-.05,-.75],[.75,1.15,.8],.07),{r:[0,C.yaw,0],p:[C.x,0,C.z]});W.tri.push(pg);
  const cir=[];for(let i=0;i<20;i++){const a=i/20*6.283,x=Math.cos(a)*.63,z=Math.sin(a)*.68;cir.push([C.x+c*x+s*z,C.z-s*x+c*z])}W.walk.push({poly:cir,y0:0,y1:1});
  // ball ottoman: striped sphere with a turned cap, seam ring raised a hair
  const B=LY.BALL,g=new THREE.SphereGeometry(B.r,72,48);const m=new THREE.Mesh(g,M({color:0xffffff,rough:.9,tex:'jersey',tri:1,scale:3.2,nrm:.55,alb:.8,fuzz:.4,frag:STRIPE({code:'float k=dot(l,vec3(.36,.60,-.71));if(k>.150)ph=dot(l,vec3(.92,-.28,.23));else ph=k*1.0+.02;'})}));
  m.position.set(B.x,B.r+.016,B.z);m.castShadow=m.receiveShadow=true;m.name='ball ottoman';m.userData.sound='sofa';W.root.add(m);W.ball=m;
  W.thing({name:'ball ottoman',obj:m,kind:'ball',shape:{ball:B.r},mass:6,sound:'sofa'});
}
// ---------------------------------------------------------------- coffee table
/** Box with metric UVs, grain along the given axis (0,1,2). */
export function wbox(w,h,d,r,at,gr=0){const g=rbox(w,h,d,r,2,at),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,o=(at[0]*7.3+at[2]*3.1+at[1]*5.7);for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],N=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];const f=N.indexOf(Math.max(...N));const ax=[0,1,2].filter(k=>k!==f);let u=gr===f?ax[0]:gr,v=ax.find(k=>k!==u);uv.setXY(i,a[u]+o,a[v]+o*1.7)}return g}
export function buildTable(W){
  const T=LY.TABLE,tr={r:[0,T.rot,0],p:[T.x,0,T.z]},w=T.w/2,d=T.d/2,s=.022,f=[];
  W.toTable=(x,y,z)=>{const c=Math.cos(T.rot),q=Math.sin(T.rot);return[T.x+c*x+q*z,y,T.z-q*x+c*z]};
  const B=(...a)=>f.push(xf(rbox(a[0],a[1],a[2],.0016,1,a.slice(3)),tr));
  for(const x of[-w+s/2,0,w-s/2])for(const z of[-d+s/2,d-s/2])B(s,T.h-.012-.0,s,x,(T.h-.012)/2,z);for(const x of[-w+s/2,w-s/2])B(s,T.h-.012,s,x,(T.h-.012)/2,0);
  for(const y of[s/2+.001,T.h-.012-s/2]){for(const z of[-d+s/2,d-s/2])B(T.w-2*s,s,s-.002,0,y,z);for(const x of[-w+s/2,w-s/2])B(s-.002,s,T.d-2*s,x,y,0)}
  for(const z of[-d+s/2,0,d-s/2])B(T.w-2*s,.014,s-.004,0,T.shelf-.026,z);for(const x of[-w+s/2,0,w-s/2])B(s-.004,.014,T.d-2*s,x,T.shelf-.026,0);
  const fr=W.fix('table frame',f,mats.metalDark,{sound:'metal'});
  // glass top on the frame, green at the cut edge
  const gm=glassMat({smudge:1,scale:.5,strength:1.15,alpha:.012,tint:[.8,.95,.88]});W.tableGlassMat=gm;
  const gg=new THREE.PlaneGeometry(T.w-.004,T.d-.004);gg.rotateX(-Math.PI/2);gg.translate(0,T.h,0);const gl=W.fix('table glass',xf(gg,tr),gm,{sound:'glass',cast:false,occ:false});gl.renderOrder=4;W.glass.push(gl);
  const eg=[];const e=(a,c,x,z)=>eg.push(xf(rbox(a,.0118,c,.0015,1,[x,T.h-.006,z]),tr));e(T.w,.004,0,d-.002);e(T.w,.004,0,-d+.002);e(.004,T.d,w-.002,0);e(.004,T.d,-w+.002,0);
  W.fix('table glass edge',eg,M({color:0x5f8f80,bakeColor:0x5f8f80,rough:.08,baked:1,key:'gedge',frag:'diffuseColor.rgb*=.45+.55*pow(abs(dot(normalize(cameraPosition-vWP),normalize(vWN))),.6);'}),{sound:'glass',cast:false,occ:false});
  const oak=mats.oak=M({color:0x9c7c55,rough:.52,tex:'wood',scale:.75,nrm:.28,alb:.75,ro:.3,baked:1,key:'walnut'}),lea=M({color:0x7a4a2c,rough:.55,tex:'leather',tri:1,scale:1.6,nrm:.4,alb:.8,ro:.5,baked:1,key:'leather'});
  const wd=[],lt=[];const iw=w-s,id=d-s;for(const x of[-1,1])for(const z of[-1,1])wd.push(xf(wbox(iw-.004,.018,id-.004,.0012,[x*iw/2,T.shelf-.009,z*id/2],0),tr));
  for(const[x,z]of[[-1,-1],[1,1]]){const cx=x*iw/2,cz=z*id/2,tw=iw-.03,td=id-.03,h=.046,t=.012;for(const k of[-1,1]){wd.push(xf(wbox(tw,h,t,.002,[cx,T.shelf+h/2,cz+k*(td/2-t/2)],0),tr));wd.push(xf(wbox(t,h,td-2*t,.002,[cx+k*(tw/2-t/2),T.shelf+h/2,cz],2),tr))}lt.push(xf(rbox(tw-2*t,.006,td-2*t,.002,1,[cx,T.shelf+.003,cz]),tr))}
  W.fix('table oak',wd,oak,{sound:'wood'});W.fix('table leather trays',lt,lea,{sound:'leather'});
  const q=(x,z)=>{const p=W.toTable(x,0,z);return[p[0],p[2]]};W.walk.push({poly:[q(-w,-d),q(w,-d),q(w,d),q(-w,d)],y0:0,y1:T.h});
  W.tableRot=T.rot;
}
// ---------------------------------------------------------------- side tables, lamp, easel, rug
export function buildSmallFurniture(W){
  const dk=mats.metalDark;
  for(const[k,S,a]of[['left',LY.SIDE_L,.35],['right',LY.SIDE_R,-.2]]){
    const r=S.r,pl=roundPoly([[-r,-r*.92,r*.85],[r*1.02,-r,r*.8],[r*.95,r,r*.9],[-r*.96,r*.95,r*.75]],.012).map(p=>p),n=pl.length;const nr=roundPoly([[-r,-r*.92,r*.85],[r*1.02,-r,r*.8],[r*.95,r,r*.9],[-r*.96,r*.95,r*.75]],.012);
    const prof=[[.0,.0],[.0,.0],[-.004,.0],[-.0005,.0035],[-.0005,.0155],[-.004,.019],[-.10,.019],[-.2,.019]];const tp=grid(n,prof.length-1,(u,v)=>{const i=Math.round(u*n)%n,q=prof[Math.round(v*(prof.length-1))],ins=v===0?.2:-q[0];return[nr[i][0]-nr.nrm[i][0]*ins,S.h-.019+q[1],nr[i][1]-nr.nrm[i][1]*ins]},{});
    const cap=new THREE.ShapeGeometry(new THREE.Shape(inset(nr,.18).map(p=>new THREE.Vector2(p[0],-p[1]))));cap.rotateX(-Math.PI/2);cap.translate(0,S.h,0);
    const tt=W.fix(k+' side table top',[xf(tp,{r:[0,a,0],p:[S.x,0,S.z]}),xf(cap,{r:[0,a,0],p:[S.x,0,S.z]})],M({color:0xffffff,bakeColor:0xc9c7c2,rough:.22,tex:'marble',nrm:0,alb:0,baked:1,key:'smarble',side:THREE.DoubleSide,frag:'gDet=texture2D(dTex,vWP.xz*vec2(.9,1.3)+vWP.y*.7);vec3 c=mix(vec3(.80,.80,.78),vec3(.36,.36,.37),gDet.b);diffuseColor.rgb=c;'}),{sound:'stone'});
    const lg=[];for(let i=0;i<4;i++){const q=a+Math.PI/4+i*Math.PI/2,x=S.x+Math.cos(q)*r*.80,z=S.z+Math.sin(q)*r*.80;lg.push(cyl([S.x+Math.cos(q)*r*1.02,.006,S.z+Math.sin(q)*r*1.02],[x,S.h-.02,z],.0065,.0115,14),cyl([x,S.h-.027,z],[x,S.h-.0185,z],.017,.017,16),cyl([S.x+Math.cos(q)*r*1.022,.0,S.z+Math.sin(q)*r*1.022],[S.x+Math.cos(q)*r*1.018,.012,S.z+Math.sin(q)*r*1.018],.009,.009,12))}
    W.fix(k+' side table legs',lg,dk,{sound:'metal'});W.walk.push({poly:nr.map(p=>[S.x+Math.cos(a)*p[0]+Math.sin(a)*p[1],S.z-Math.sin(a)*p[0]+Math.cos(a)*p[1]]).filter((_,i)=>i%6===0),y0:0,y1:.5});W.boxes.push([S.x-r*.86,S.h-.03,S.z-r*.86,S.x+r*.86,S.h,S.z+r*.86,{}]);
  }
  // floor lamp
  const L=LY.LAMP;const G=new THREE.Group();G.position.set(L.x,0,L.z);
  const amber=M({color:0x8f6530,rough:.22,tex:'wood',nrm:0,alb:.35,scale:3,key:'amber',phys:{clearcoat:.8,clearcoatRoughness:.12},emissive:0xff9a3a,emI:0,frag:`float an=atan(op.x,op.z);float rb=abs(sin(an*44.));float hz=abs(sin(op.y*3.14159/.0165));float dep=.55+.45*pow(hz,.5);diffuseColor.rgb*=dep*(.72+.4*rb);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.1,.8),pow(1.-abs(dot(normalize(cameraPosition-vWP),normalize(vWN))),2.));ro_=1.+(1.-hz)*.8;`,
    nfrag:`{float an=atan(op.x,op.z);vec3 tg=normalize(normalMatrix*vec3(cos(an),0.,-sin(an)));normal=normalize(normal+tg*cos(an*44.)*sign(sin(an*44.))*.28);}`});
  const bar=[];const rib=(y0,h,r)=>{const p=[[.0,y0]],n=18;p.push([r*.62,y0]);for(let i=0;i<=n*4;i++){const t=i/(n*4),bul=Math.pow(Math.sin(Math.PI*clamp(t*.94+.03)),.32);p.push([r*bul+.0032*Math.abs(Math.sin(t*n*Math.PI)),y0+.006+t*(h-.012)])}p.push([r*.62,y0+h],[.0,y0+h]);return lathe(p,72)};
  bar.push(rib(.045,.285,.094),rib(.345,.285,.091),rib(.645,.285,.094));const b=new THREE.Mesh(merge(bar),amber);
  const met=new THREE.Mesh(merge([lathe([[0,0],[.110,0],[.112,.004],[.112,.018],[.108,.024],[.05,.026],[.05,.048],[0,.048]],56),cyl([0,.325,0],[0,.35,0],.05,.05,32),cyl([0,.625,0],[0,.65,0],.05,.05,32),cyl([0,.925,0],[0,.965,0],.045,.045,32),lathe([[.0,.955],[.060,.955],[.063,.960],[.06,.966],[0,.968]],40)]),M({color:0x3a2c1d,rough:.32,metal:.9,tex:'brushed',tri:1,scale:4,nrm:.1}));
  const shp=[[.0,.968],[.058,.968],[.078,.978],[.092,.998],[.100,1.03],[.108,1.12],[.118,1.21],[.1255,1.292],[.1262,1.298],[.1245,1.3005],[.1225,1.298],[.115,1.21],[.105,1.12],[.097,1.03],[.088,1.002],[.07,.986],[.0,.984]];
  const shade=new THREE.Mesh(lathe(shp,72),W.shadeMat=M({color:0xf0ead9,rough:.34,emissive:0xffc787,emI:0,tex:'plaster',tri:1,scale:2,nrm:.12,alb:.4,key:'shade',phys:{clearcoat:.5,clearcoatRoughness:.2},defs:{SHADOW_PUSH:'0.02'},irr:'irradiance=E*.72+giEval(gi,-wN)*.34;'}));
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.036,24,16),W.bulbMat=M({color:0xf4efe4,rough:.4,emissive:0xffc98c,emI:0}));bulb.position.y=1.055;
  G.add(b,met,shade,bulb);G.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData={sound:o===shade?'glass':o===b?'resin':'metal',occ:o!==shade&&o!==bulb}}});W.root.add(G);W.lamp=G;W.amberMat=amber;
  const lampT=W.thing({name:'floor lamp',obj:G,kind:'light',target:'lamp',sound:'metal',grab:1,big:1,breaks:'glass',mass:4,shape:{cyl:[.095,.65]}});const c8=[];for(let i=0;i<10;i++)c8.push([L.x+Math.cos(i*.628)*.12,L.z+Math.sin(i*.628)*.12]);lampT.walk={poly:c8,y0:0,y1:1.3};W.walk.push(lampT.walk);
  // easel
  const E=LY.EASEL,T={r:[0,E.yaw,0],p:[E.x,0,E.z]},w=[];const stick=(a,b2,t,wd2)=>{const A=V3(...a),B=V3(...b2),l=A.distanceTo(B),g=wbox(l,t,wd2,.0025,[0,0,0],0);const X=V3().subVectors(B,A).normalize(),Y=V3(0,0,1).cross(X);if(Y.length()<.1)Y.set(0,1,0);Y.normalize();const Z=V3().crossVectors(X,Y);g.applyMatrix4(new THREE.Matrix4().makeBasis(X,Y,Z));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);w.push(xf(g,T))};
  stick([-.30,0,.17],[-.075,1.62,-.07],.034,.022);stick([.30,0,.17],[.075,1.62,-.07],.034,.022);stick([0,0,-.46],[0,1.50,-.09],.034,.022);stick([-.262,.27,.135],[.262,.27,.135],.036,.018);stick([0,.27,.128],[0,1.86,-.098],.040,.020);stick([-.105,1.52,-.048],[.105,1.52,-.048],.05,.02);
  stick([-.29,.862,.085],[.29,.862,.085],.022,.052);stick([-.10,.835,.082],[.10,.835,.082],.04,.03);stick([-.075,1.80,-.055],[.075,1.80,-.055],.040,.040);stick([-.03,1.835,-.060],[.03,1.835,-.060],.034,.034);
  W.fix('easel',w,M({color:0x4a2a18,rough:.42,tex:'wood',scale:1.2,nrm:.3,alb:.95,ro:.3,baked:1,key:'walnut'}),{sound:'wood'});
  W.fix('easel hardware',[cyl([-.0,1.02,.02],[0,1.02,-.05],.010),cyl([0,1.75,-.05],[0,1.75,-.12],.009),cyl([-.018,.29,.10],[.018,.29,.10],.006)].map(g=>xf(g,T)),mats.brassB||(mats.brassB=M({color:0xa88245,rough:.3,metal:1,baked:1,key:'brb'})),{sound:'metal',occ:false});
  // framed print, leaning back with the mast
  const F=new THREE.Group(),fw=.77,fh=.87,fb=[];const bar2=(ww,hh,x,y,gr)=>fb.push(wbox(ww,hh,.026,.003,[x,y,0],gr));bar2(fw,.024,0,fh/2-.012,0);bar2(fw,.024,0,-fh/2+.012,0);bar2(.024,fh-.048,-fw/2+.012,0,1);bar2(.024,fh-.048,fw/2-.012,0,1);
  const fm=new THREE.Mesh(merge(fb),M({color:0x4b2b1c,rough:.36,tex:'wood',scale:1.4,nrm:.25,alb:.9,ro:.3,key:'fr'}));const pr=new THREE.Mesh(new THREE.PlaneGeometry(fw-.046,fh-.046),M({map:paint.riderPrint(),rough:.7,gain:[1.15,1.15,1.15],color:0xffffff,phys:{clearcoat:1,clearcoatRoughness:.035},key:'print'}));pr.position.z=.004;
  const bk=new THREE.Mesh(merge([rbox(fw-.05,fh-.05,.005,.001,1,[0,0,-.0085]),cyl([-.25,.2,-.013],[.25,.2,-.013],.0012,.0012,6)]),M({color:0x8a7352,rough:.9,tex:'plaster',tri:1,scale:3}));F.add(fm,pr,bk);
  const N=new THREE.Matrix4().makeRotationY(E.yaw);const lean=-.143;F.rotation.set(lean,E.yaw,0,'YXZ');const o=V3(0,.875+fh/2*Math.cos(lean),.098-.062+.0).applyMatrix4(N);F.position.set(E.x+o.x,o.y,E.z+o.z);F.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=true;q.userData={sound:'wood',occ:true}}});pr.userData.sound='glass';W.root.add(F);W.thing({name:'framed print',obj:F,kind:'art',sound:'wood',grab:1,big:1,breaks:'glass',mass:3,shape:{box:[.385,.435,.014]}});
  W.walk.push({poly:[[-.34,.2],[.34,.2],[.12,-.5],[-.12,-.5]].map(p=>{const v=V3(p[0],0,p[1]).applyMatrix4(N);return[E.x+v.x,E.z+v.z]}),y0:0,y1:1.8});
  // large painting in its recess: canvas wrapped over a stretcher with a slim gilt tray frame
  const A=new THREE.Group(),aw=1.28,ah=2.46;const cv=new THREE.Mesh(new THREE.PlaneGeometry(aw,ah,1,1),M({map:paint.ribbonPainting(),gain:[1.12,1.12,1.12],rough:.62,tex:'linen',scale:9,nrm:.35,alb:.25,key:'canvas',frag:`float gl=smoothstep(.02,.35,distance(texture2D(map,vMapUv).rgb,vec3(.40,.235,.075)));ro_=1.-.45*gl;`,color:0xffffff}));cv.position.z=.0405;
  const sd=new THREE.Mesh(merge([rbox(aw,ah,.036,.002,1,[0,0,.022])]),M({color:0x8d6230,rough:.8,tex:'linen',tri:1,scale:6,nrm:.4}));const st=new THREE.Mesh(merge([wbox(aw-.02,.05,.02,.002,[0,ah/2-.04,.0],0),wbox(aw-.02,.05,.02,.002,[0,-ah/2+.04,0],0),wbox(.05,ah-.12,.02,.002,[-aw/2+.04,0,0],1),wbox(.05,ah-.12,.02,.002,[aw/2-.04,0,0],1),wbox(.05,ah-.12,.018,.002,[0,0,0],1)]),M({color:0xb79565,rough:.7,tex:'wood',scale:1,key:'fr'}));
  A.add(cv,sd,st);A.position.set(.03,4.175,LY.MARBLE.recess.z+.012);A.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=true;q.userData={sound:'canvas',occ:true}}});W.root.add(A);W.thing({name:'painting',obj:A,kind:'art',sound:'canvas',far:4});
  // practical objects behind the sofa
  const pu=[rbox(.44,.44,.15,.03,3,[-.78,.30,.66])];W.fix('air purifier',pu,M({color:0xdedfdd,rough:.35,baked:1,key:'pur'}),{sound:'plastic'});W.fix('air purifier grille',[rbox(.30,.012,.09,.003,1,[-.78,.521,.66]),rbox(.36,.36,.004,.002,1,[-.78,.29,.735])],M({color:0x9b9d9c,rough:.5,baked:1,key:'pur2',frag:'diffuseColor.rgb*=.55+.45*step(.35,fract(op.x*110.));'}),{sound:'plastic'});
  W.fix('power cable',[tube([[-.62,.47,.60],[-.60,.56,.63],[-.585,.50,.735],[-.60,.30,.76],[-.56,.06,.77],[-.40,.006,.80],[0,.005,.86],[.55,.005,.78],[1.02,.006,.62],[1.17,.10,.50],[1.18,.24,.468]],.0032,{seg:120,rad:7}),rbox(.035,.03,.03,.006,2,[1.18,.24,.472])],M({color:0x101012,rough:.5,baked:1,key:'cable'}),{sound:'plastic',occ:false});
  buildRug(W)}
function buildRug(W){
  const o=roundPoly(LY.RUG.map(p=>[p[0],p[1],.35]),.05),H=.017;const c=paint.rugCanvas(LY.RUG);
  const sh=new THREE.ShapeGeometry(new THREE.Shape(inset(o,.010).map(p=>new THREE.Vector2(p[0],-p[1]))));sh.rotateX(-Math.PI/2);sh.translate(0,H,0);
  const n=o.length,pf=[[0,0],[-.0015,.007],[.001,.013],[.0045,.0162],[.010,.017]];const ed=grid(n,pf.length-1,(u,v)=>{const i=Math.round(u*n)%n,q=pf[Math.round(v*(pf.length-1))];const k=1+.0;return[o[i][0]-o.nrm[i][0]*q[0]*k+.0012*noise(i*.9),q[1],o[i][1]-o.nrm[i][1]*q[0]*k]});
  const g=merge([sh,ed]);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-c.x0)/c.w,1-(p.getZ(i)-c.z0)/c.h);
  const pu=pressUniforms(.12);const m=W.fix('rug',g,M({map:c.tex,color:0xffffff,gain:[1.62,1.51,1.50],bakeColor:0xc4ab96,rough:.88,tex:'rug',tri:1,scale:.9,nrm:.75,alb:.62,ro:.35,fuzz:.45,key:'rug',defs:{FLOORGI:''},uniforms:{hv:pu.prs},fpars:'uniform vec4 hv;',
    frag:`{vec4 bg=texture2D(dTex,vWP.xz*.23+.37);diffuseColor.rgb*=.93+.13*smoothstep(.25,.70,bg.b);float d=length(vWP.xz-hv.xz);float hm=exp(-d*d*42.)*hv.w;diffuseColor.rgb*=1.-.20*hm*(.6+.8*gDet.b);}`}),{sound:'rug',cast:false,rug:true});
  W.rug=m;W.rugOutline=o;W.rugPress=pu;W.thing({name:'rug',obj:m,kind:'rug',press:pu,sound:'rug'});W.rugAt=(x,z)=>inPoly(o,x,z);
}
