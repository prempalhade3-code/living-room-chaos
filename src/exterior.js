import * as THREE from 'three';
import { ROOM as R, SUN } from './layout.js';
import { rng, merge, tbox, rbox, cyl, xf, noise, V3, lathe, grid, tube } from './lib.js';
import { U } from './materials.js';
// Compact exterior: deck, water channel, coping wall, planting, drive, hedge trees, neighbour's roof.
const SUNV=V3(...SUN.dir).normalize();
const N2=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.1)*.08;}`;
const sky=`vec3 skyc(vec3 d){float t=clamp(d.y,0.,1.);vec3 c=mix(vec3(1.05,1.12,1.18),vec3(.36,.56,.95),pow(t,.55));float cl=smoothstep(.45,.75,fb(d.xz/(d.y+.25)*1.3));c=mix(c,vec3(1.5),cl*.5);float s=max(dot(d,-sunL),0.);return c+vec3(1.,.8,.55)*pow(s,40.)*1.2;}`;
function leafTex(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(kind*17+3);
  const leaf=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle='rgba(255,255,210,.22)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l*.95,0);g.stroke();g.restore()};
  if(kind<2){for(let i=0;i<(kind?74:60);i++){const a=r()*6.28,d=Math.pow(r(),.6)*92,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,s=.55+r()*.6;const L=60+r()*120|0;leaf(x,y,a+(r()-.5)*1.8,(kind?26:33)*s,(kind?9:8)*s,`rgb(${L},${L},${L})`)}}
  else{for(let i=0;i<26;i++){const a=-Math.PI/2+(r()-.5)*2.5;const L=80+r()*110|0;leaf(128,226,a,120+r()*95,7+r()*4,`rgb(${L},${L},${L})`)}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t}
function foliage(list,tex,col,colB,trans=1){ // list: [pos,size,quat]
  const g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;
  const n=list.length,o=new Float32Array(n*4),r=new Float32Array(n*4),k=new Float32Array(n*4);list.forEach((e,i)=>{o.set([e.p.x,e.p.y,e.p.z,e.s],i*4);r.set([e.q.x,e.q.y,e.q.z,e.q.w],i*4);k.set([e.n.x,e.n.y,e.n.z,e.o],i*4)});
  g.setAttribute('io',new THREE.InstancedBufferAttribute(o,4));g.setAttribute('iq',new THREE.InstancedBufferAttribute(r,4));g.setAttribute('ik',new THREE.InstancedBufferAttribute(k,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:tex},uTime:U.uTime,ca:{value:new THREE.Color(col)},cb:{value:new THREE.Color(colB)},L:{value:SUNV.clone().negate()},tr:{value:trans},gain:U.extGain},alphaToCoverage:true,
    vertexShader:`attribute vec4 io,iq,ik;uniform float uTime;varying vec2 u;varying vec4 k;varying float h;varying vec3 wp;vec3 rq(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
     void main(){u=uv;k=ik;h=fract(io.x*3.7+io.y*5.1+io.z*7.3);vec3 p=io.xyz+rq(position*io.w,iq);p+=vec3(sin(uTime*.9+io.x*.8+io.y*.5),.4*sin(uTime*1.3+io.z),cos(uTime*.8+io.z*.9))*.012*(1.+io.y*.12);wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D t;uniform vec3 ca,cb,L;uniform float tr,gain;varying vec2 u;varying vec4 k;varying float h;varying vec3 wp;
     void main(){vec4 s=texture2D(t,u);float a=(s.a-.42)/max(fwidth(s.a),.02)+.5;if(a<.5)discard;a=1.;vec3 n=normalize(k.xyz);float d=dot(n,L);float wrap=clamp(d*.6+.4,0.,1.);
      vec3 alb=mix(ca,cb,clamp(h*.7+s.r*.5-.1,0.,1.))*(.45+s.r*.9);float ao=k.w;
      vec3 V=normalize(cameraPosition-wp);float bk=pow(clamp(dot(-V,L)*.5+.5,0.,1.),2.)*tr;
      vec3 c=alb*(vec3(.62,.78,.95)*(.25+.35*n.y+.4)*ao*.62+vec3(1.,.90,.72)*(wrap*1.35*ao*ao+bk*.8*ao*vec3(.98,1.02,.42)));gl_FragColor=vec4(c*gain,clamp(a,0.,1.));}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;return me}
export function buildExterior(W){
  U.extGain={value:1.0};const G=W.exterior,r=rng(99),sunL=U.sunL;
  const simple=(col,o={})=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)},c2:{value:new THREE.Color(o.c2??col)},sunL,uTime:U.uTime,gain:U.extGain},side:o.side??THREE.FrontSide,
    vertexShader:`varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform vec3 c,c2,sunL;uniform float uTime,gain;varying vec3 w,n;${N2}
     float dap(vec3 p){vec2 q=p.xz-sunL.xz/sunL.y*(p.y-5.);return smoothstep(${o.dap??'.40,.52'},vn(q*.55)*.55+vn(q*1.7+4.)*.3+vn(q*5.)*.15);}
     void main(){vec3 N=normalize(n);vec2 q=abs(N.y)>.5?w.xz:(abs(N.x)>.5?w.zy:w.xy);vec3 a=mix(c,c2,fb(q*${o.f??'1.3'}));a*=.86+.28*vn(q*38.);${o.code||''}
      float d=max(dot(N,-sunL),0.);vec3 l=vec3(.55,.70,.92)*(.42+.30*N.y)+vec3(1.,.93,.80)*d*2.5*dap(w);gl_FragColor=vec4(a*l*gain,1.);}`});
  const add=(g,m,o={})=>{const x=new THREE.Mesh(Array.isArray(g)?merge(g):g,m);x.renderOrder=o.ro||0;G.add(x);return x};
  // stone deck, joints every 0.9 m
  const L=R.x0-R.wallT,X=R.x1+R.wallT,T=R.wallT;const jt=`vec2 jj=abs(fract(w.xz/.9)-.5);if(N.y>.5)a*=1.-.35*smoothstep(.488,.496,max(jj.x,jj.y));`;
  add([tbox(L-.95,-.35,-T-.95,X+.95,-.02,-T,9),tbox(L-.95,-.35,-T,L,-.02,15,9),tbox(X,-.35,-T,X+.95,-.02,15,9)],simple(0xb9b2a4,{c2:0xa59d8e,code:jt}));
  // water channel on three sides
  const water=new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,sunL,gain:U.extGain},vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform float uTime,gain;uniform vec3 sunL;varying vec3 w;${N2}${sky}
     float H(vec2 p){float t=uTime;return vn(p*2.3+vec2(t*.30,t*.13))*.55+vn(p*5.1-vec2(t*.33,-t*.4))*.28+vn(vec2(p.x*11.+t*.6,p.y*6.5-t*.3))*.13+vn(p*23.+t*.9)*.05;}
     float dap(vec3 p){vec2 q=p.xz-sunL.xz/sunL.y*(p.y-5.);return smoothstep(.42,.56,vn(q*.55)*.55+vn(q*1.7+4.)*.3+vn(q*5.)*.15);}
     void main(){vec3 V=normalize(cameraPosition-w);float ds=length(cameraPosition-w);float e=.015+ds*.0015;vec2 p=w.xz;float h=H(p);vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h)/e*.085,1.,-(H(p+vec2(0.,e))-h)/e*.085));
      float F=.02+.98*pow(1.-max(dot(n,V),0.),5.);vec3 rr=reflect(-V,n);rr.y=abs(rr.y);float tl=.36+.30*fb(vec2(atan(rr.x,rr.z)*7.,2.));vec3 tree=mix(vec3(.020,.030,.030),vec3(.055,.072,.070),fb(rr.xz*9.+rr.y*7.));vec3 rf=mix(tree,skyc(rr)*vec3(.62,.80,1.05),smoothstep(tl+.06,tl+.30,rr.y)*(.35+.65*smoothstep(.35,.62,fb(rr.xz*5.))));
      float ca=pow(1.-abs(vn(p*3.2+h*1.6+uTime*.12)*2.-1.),5.);float sh=dap(w);vec3 fl=mix(vec3(.004,.007,.011),vec3(.009,.014,.024),fb(p*1.4+n.xz*1.2));fl*=.5+sh*(.8+ca*.9);
      vec3 c=mix(fl,rf*1.05,clamp(F*1.5+.02,0.,1.));float sp=pow(max(dot(rr,-sunL),0.),420.);c+=vec3(1.,.93,.8)*min(sp*14.,3.)*sh;gl_FragColor=vec4(c*gain,1.);}`});
  const wp=(x0,z0,x1,z1)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,-.10,(z0+z1)/2);return g};
  add([wp(L-3.9,-4.3,X+3.6,-T-.95),wp(L-3.9,-T-.95,L-.95,15),wp(X+.95,-T-.95,X+3.6,15)],water);
  // coping wall round the water
  const co=[];const cw=(x0,z0,x1,z1)=>{co.push(tbox(x0,-.4,z0,x1,.27,z1,9),tbox(x0-.035,.27,z0-.035,x1+.035,.325,z1+.035,9))};
  cw(L-4.2,-4.6,X+3.9,-4.3);cw(L-4.2,-4.3,L-3.9,15);cw(X+3.6,-4.3,X+3.9,15);add(co,simple(0xa9a59b,{c2:0x8d897f,f:'2.2'}));
  // drive, soil and lawn
  const pl=(x0,z0,x1,z1,y)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);return g};
  add([pl(-26,-24,26,-6.1,-.06),pl(-26,-6.1,L-5.9,20,-.06),pl(X+5.4,-6.1,26,20,-.06)],simple(0x8b857b,{c2:0x6b665e,f:'.6',code:`vec2 b=w.xz/vec2(.44,.22);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);a*=.8+.35*h21(floor(b));a*=1.-.4*smoothstep(.44,.48,max(f.x,f.y));`}));
  add([pl(L-5.9,-6.1,X+5.4,-4.6,.10),pl(L-5.9,-4.6,L-4.2,20,.10),pl(X+3.9,-4.6,X+5.4,20,.10)],simple(0x3c3022,{c2:0x4e5a2a,f:'3.'}));
  // foliage
  const T0=leafTex(0),T1=leafTex(1),T2=leafTex(2);const dir=()=>{let v;do{v=V3(r()*2-1,r()*2-1,r()*2-1)}while(v.lengthSq()>1);return v.normalize()};
  const blob=(out,c,rad,n,s,floorAO=.3)=>{for(let i=0;i<n;i++){const d=dir();if(d.y<-.55)d.y*=-1;const k=.62+.42*Math.pow(r(),.5);const p=V3(c.x+d.x*rad.x*k,c.y+d.y*rad.y*k,c.z+d.z*rad.z*k);const f=d.clone().lerp(dir(),.55).normalize();
    const q=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),f).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),r()*6.28));out.push({p,s:s*(.7+r()*.7),q,n:d.clone().lerp(V3(0,1,0),.2).normalize(),o:Math.min(1,(floorAO+(k-.62)*1.6)*(.62+.5*(d.y*.5+.5)))})}};
  const dark=[],mid=[],yel=[],spk=[],tr=[];
  const tree=(x,z,h,w,out,sz)=>{const base=h*.16;tr.push(tube([[x,-.1,z],[x+(r()-.5)*.3,h*.35,z+(r()-.5)*.3],[x+(r()-.5)*.5,h*.8,z+(r()-.5)*.5]],.09+h*.008,{seg:10,rad:7}));const m=Math.round(h*.95);
    for(let i=0;i<m;i++){const t=(i+.5)/m,rw=w*(1-.62*t)*(.75+r()*.5);blob(out,V3(x+(r()-.5)*w*.8*(1-t*.6),base+(h-base)*t,z+(r()-.5)*w*.8*(1-t*.6)),V3(rw,h/m*1.25,rw),92,sz*.80)}};
  for(let i=0;i<13;i++)tree(-19+i*3.1+(r()-.5)*1.3,-14.5-r()*3.2,9+r()*5,1.9,i%3?dark:mid,1.05);
  for(let i=0;i<9;i++)tree(-15.5-r()*2.6,-11+i*3.1+(r()-.5),9+r()*5,1.9,i%3?dark:mid,1.05);
  for(let i=0;i<8;i++)tree(16.5+r()*2.4,-9+i*3.3+(r()-.5),8+r()*4,1.8,i%2?dark:mid,1.05);
  tree(-10.7,-7.6,5.2,1.2,mid,.62);tree(9.8,-8.2,4.6,1.1,mid,.6);
  for(let i=0;i<30;i++){const x=L-5.4+i*.60;if(x>-3.9&&x<-1.4)continue;blob(i%4===1?yel:mid,V3(x,.42+r()*.25,-5.35+(r()-.5)*.5),V3(.5,.42+r()*.25,.45),130,.30,.35)}
  for(let i=0;i<30;i++)blob(i%5<3&&i<18?yel:mid,V3(L-5.05+(r()-.5)*.5,.45+r()*.35,-4.5+i*.62),V3(.48,.45+r()*.3,.5),130,.30,.35);
  for(let i=0;i<30;i++)blob(i%4===2?yel:mid,V3(X+4.7+(r()-.5)*.4,.45+r()*.3,-4.5+i*.62),V3(.46,.45+r()*.25,.5),120,.30,.35);
  blob(yel,V3(L-5.6,2.3,1.6),V3(1.0,.8,1.1),420,.36,.4);tr.push(cyl([L-5.6,0,1.6],[L-5.5,1.8,1.6],.045,.03,8));blob(yel,V3(L-5.3,2.0,4.2),V3(.8,.65,.8),300,.34,.4);tr.push(cyl([L-5.3,0,4.2],[L-5.25,1.6,4.2],.04,.03,8));
  for(let i=0;i<9;i++){const x=-3.8+i*.31,z=-5.2+(r()-.5)*.5;for(let k=0;k<7;k++){const a=r()*3.14;spk.push({p:V3(x,.62,z),s:1.15+r()*.4,q:new THREE.Quaternion().setFromEuler(new THREE.Euler((r()-.5)*.5,a,(r()-.5)*.4)),n:V3((r()-.5),1,(r()-.5)).normalize(),o:.85})}}
  G.add(foliage(dark,T0,0x0f120b,0x272c18,.62),foliage(mid,T1,0x171b10,0x3e4425,.70),foliage(yel,T1,0x4c5220,0x9a934a,.7),foliage(spk,T2,0x34492b,0x7f9068,.6));
  add(tr,simple(0x4a3a2b,{c2:0x2e241b,f:'6.'}));
  // painted depth behind the trees, then sky
  const back=new THREE.Mesh(new THREE.CylinderGeometry(24,24,15,64,1,true),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{gain:U.extGain},vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float gain;varying vec3 w;${N2}void main(){float a=atan(w.x,w.z-4.)*24.;float n=fb(vec2(a*.55,w.y*.7));float n2=fb(vec2(a*2.6,w.y*2.8));vec3 c=mix(vec3(.006,.011,.006),vec3(.030,.045,.020),smoothstep(.35,.72,n*.45+n2*.55));c+=vec3(.07,.085,.035)*smoothstep(.60,.78,n2)*smoothstep(1.,9.,w.y)*.7;float top=9.5+3.5*fb(vec2(a*.35,1.))+1.6*(n2-.5);gl_FragColor=vec4(c*gain,smoothstep(top+.25,top-.25,w.y));}`}));back.position.set(0,7.4,4);back.renderOrder=-5;G.add(back);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(60,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sunL,gain:U.extGain},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 sunL;uniform float gain;varying vec3 d;${N2}${sky}void main(){vec3 q=normalize(d);gl_FragColor=vec4(skyc(vec3(q.x,abs(q.y),q.z))*1.15*gain,1.);}`}));dome.renderOrder=-10;G.add(dome);
  // neighbour: rendered wall and slate roof beyond the drive
  const hx=9.2,hz=-15.5;add([tbox(hx-1,-.1,hz-3,hx+9,3.1,hz+2.4,9)],simple(0xbdb5a6,{c2:0xa79f90}));
  const rf=grid(1,1,(u,v)=>[hx-1.6+u*11.4,3.0+v*2.1,hz+3.0-v*3.4]);add(rf,simple(0x5e5f63,{c2:0x43454a,side:THREE.DoubleSide,f:'2.',code:`vec2 b=vec2(w.x/.32,w.y/.105);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);a*=.75+.5*h21(floor(b));a*=1.-.5*smoothstep(.84,.97,f.y);a*=1.-.3*smoothstep(.93,.99,f.x);`}));
  // parked car, only ever glimpsed through planting and glass
  const car=new THREE.Group(),sec=(x,z)=>x;const body=grid(28,18,(u,v)=>{const x=(u-.5)*4.5,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u-.5)*2,7)),.35);const cab=Math.max(0,1-Math.pow(Math.abs((x+.25)/1.75),4.5));const h=.62+.30*e*.6+cab*.62;const a=v*Math.PI;const cz=Math.cos(a),sz=Math.sin(a);return[x,.30+h*Math.pow(sz,.42),Math.sign(cz)*Math.pow(Math.abs(cz),.35)*(.92-.16*cab*Math.pow(sz,3))*(.86+.14*e)]},{flip:true});
  const paint=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{sunL,gain:U.extGain},vertexShader:`varying vec3 w,n,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform vec3 sunL;uniform float gain;varying vec3 w,n,o;${N2}${sky}void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);float gl=step(1.12,o.y)*step(abs(o.x+.25),1.5);vec3 e=R.y>.25?skyc(R):vec3(.06,.09,.04);vec3 c=mix(vec3(.012,.014,.018),vec3(.005),gl)+e*F*(.8+gl*.5);gl_FragColor=vec4(c*gain,1.);}`});
  const cb=new THREE.Mesh(body,paint);car.add(cb);const wh=[];for(const x of[-1.38,1.42])for(const z of[-.80,.80])wh.push(cyl([x,.34,z-.11],[x,.34,z+.11],.35,.35,28));car.add(new THREE.Mesh(merge(wh),simple(0x15161a)));const hb=[];for(const x of[-1.38,1.42])for(const z of[-.92,.92])hb.push(cyl([x,.34,z-.01],[x,.34,z+.01],.21,.21,20));car.add(new THREE.Mesh(merge(hb),simple(0x8f9298)));car.position.set(6.6,-.06,-8.3);car.rotation.y=.28;G.add(car);
  W.root.add(G);
}
