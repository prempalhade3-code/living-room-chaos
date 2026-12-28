// Records one continuous first-person take, frame by frame, with its own clock. film({preview:true}) for a quick look.
import * as THREE from 'three';
import RAPIER from 'rapier';
import { TABLE as T, RINGS, PHOTO, ROOM } from '../src/layout.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const END=40.2,FPS=30,SUB=8,DT=1/(FPS*SUB);
// time, eye x y z, looks at x y z, field of view
const KEYS=[
 [0.0, 2.95,4.75, 9.70, .10,1.0,3.7, 60],
 [1.6, 2.70,4.55, 9.45, .10,1.0,3.7, 57],
 [2.7, 2.55,4.60, 9.50, .10,1.0,3.8, 58],
 [3.15,2.45,4.85, 9.60, .15,.8,4.0, 62],
 [3.55,2.10,4.30, 9.62, .20,.8,4.4, 68],
 [4.05,1.70,1.60, 9.50, .10,1.0,4.6, 70],
 [4.22,1.62,1.12, 9.40, .05,.75,4.8, 70],
 [4.60,1.45,1.62, 9.05,-.10,.70,5.0, 68],
 [5.55, .85,1.66, 7.60,-.25,.55,5.6, 68],
 [5.95, .72,1.64, 7.35,-.75,.85,4.6, 68],
 [6.60, .85,1.66, 7.20,-1.9,1.05,2.6, 66],
 [7.40,1.35,1.66, 6.75,2.55,.75,4.6, 68],
 [8.10,1.50,1.66, 6.45,2.80,.75,4.3, 68],
 [8.70,1.50,1.66, 6.30, .30,3.3,1.5, 68],
 [9.30,1.50,1.66, 6.20,2.70,.80,4.4, 68],
 [9.85,1.52,1.66, 6.00,-.90,2.2,1.2, 68],
 [10.4,1.54,1.66, 5.40,2.30,1.0,2.4, 68],
 [11.3,1.56,1.66, 3.75,2.35,1.05,1.9, 68],
 [12.0,1.50,1.66, 3.50,2.10,1.15,1.7, 68],
 [12.45,1.35,1.66,3.42,-1.5,.90,2.6, 68],
 [13.1, .85,1.66, 3.36,-1.6,.60,2.8, 68],
 [13.8, .25,1.66, 3.36, .20,1.40,.30, 68],
 [14.5, .15,1.66, 3.36,-.05,1.45,.30, 68],
 [14.95,.12,1.66, 3.38,-2.6,1.7,1.2, 68],
 [15.5, .10,1.66, 3.38, .50,1.45,.30, 68],
 [16.05,.05,1.66, 3.40, .15,3.7,.30, 72],
 [16.7,-.45,1.62, 3.62, .10,3.5,.30, 74],
 [17.5,-1.05,1.60,4.75, .10,2.2,.60, 74],
 [18.3,-.95,1.64, 5.75, .45,1.9,1.0, 72],
 [19.2, .55,1.66, 6.35,2.10,2.2,1.4, 72],
 [20.2,1.15,1.66, 7.50, .40,2.2,1.6, 70],
 [21.4,1.10,1.66, 7.95, .05,1.7,3.6, 68],
 [23.4, .85,1.66, 7.45, .20,1.6,3.6, 64],
 [25.2, .75,1.66, 7.20, .25,1.7,3.6, 60],
 [25.7, .80,1.60, 7.45, .25,1.6,3.6, 74],
 [27.0,1.40,1.66, 7.90, .10,2.0,3.6, 72],
 [29.0,2.10,1.66, 7.60,-.30,2.2,3.6, 72],
 [30.6,1.50,1.66, 8.10, .20,2.9,3.8, 72],
 [31.6,1.00,1.66, 8.35, .28,3.9,4.2, 72],
 [32.5, .85,1.60, 8.50, .28,2.3,4.3, 72],
 [33.2, .80,1.42, 8.75, .28,.60,4.4, 74],
 [34.2, .78,1.60, 8.65, .10,.70,4.3, 70],
 [35.0, .70,1.66, 8.20, .30,.75,4.4, 66],
 [36.2, .68,1.66, 8.05, .95,.55,5.9, 64],
 [37.6, .66,1.66, 8.00, .80,.75,5.9, 60],
 [38.9, .66,1.66, 8.02, .75,1.50,6.0, 56],
 [39.6, .66,1.66, 8.05, .70,1.60,6.1, 60],
 [41.0, .66,1.66, 8.05, .70,1.60,6.1, 60]];
const track=(()=>{const n=KEYS.length,t=KEYS.map(k=>k[0]),ch=[];let py=null;const rows=KEYS.map(k=>{const dx=k[4]-k[1],dy=k[5]-k[2],dz=k[6]-k[3];let y=Math.atan2(-dx,-dz);if(py!==null){while(y-py>Math.PI)y-=2*Math.PI;while(y-py<-Math.PI)y+=2*Math.PI}py=y;return[k[1],k[2],k[3],y,Math.atan2(dy,Math.hypot(dx,dz)),k[7]]});
  for(let c=0;c<6;c++){const v=rows.map(r=>r[c]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((v[i+1]-v[i])/(t[i+1]-t[i]));m.push(d[0]);for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m.push(0);else{const a=t[i]-t[i-1],b=t[i+1]-t[i],w1=2*b+a,w2=b+2*a;m.push((w1+w2)/(w1/d[i-1]+w2/d[i]))}}m.push(d[n-2]);ch.push([v,m])}
  return s=>{let i=0;while(i<n-2&&s>=t[i+1])i++;const h=t[i+1]-t[i],u=clamp((s-t[i])/h),u2=u*u,u3=u2*u;return ch.map(([v,m])=>(2*u3-3*u2+1)*v[i]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*v[i+1]+(u3-u2)*h*m[i+1])}})();
const noise=(t,s)=>Math.sin(t*1.3+s)*.5+Math.sin(t*2.9+s*2.1)*.3+Math.sin(t*5.3+s*3.7)*.2;
export async function film({preview=false,from=0,to=END,w=1920,h=1080,every=1,name='f',post='/shot/',K=1.10}={}){
  const W=window.W,P=W.phys,S=P.S,pipe=W.pipe,st=W.st,cam=W.cam,r=W.renderer,canvas=r.domElement,F=window.FILM={t:0,frame:0,done:false,err:null,log:[],cam:[],stop:false};
  W.pause=true;document.getElementById('gate').classList.add('off');
  // own clock, own dice: the take is the same every time
  let vt=1e6,seed=77777;const now0=performance.now.bind(performance),rnd0=Math.random;performance.now=()=>vt;Math.random=()=>{seed=(seed+0x6D2B79F5)|0;let a=Math.imul(seed^seed>>>15,1|seed);a=a+Math.imul(a^a>>>7,61|a)^a;return((a^a>>>14)>>>0)/4294967296};const R=(a=1,b)=>b===undefined?(Math.random()-.5)*2*a:a+Math.random()*(b-a);
  const log=(type,o={})=>F.log.push({t:+F.t.toFixed(4),type,...o});const pp=p=>p?[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]:null;
  S.hit=(m,v=1,p)=>log('hit',{m,v:+v.toFixed(3),p:pp(p)});S.shatter=(m,v=1,p)=>log('shatter',{m,v:+v.toFixed(3),p:pp(p)});S.step=(m,v)=>log('step',{m,v});S.click=p=>log('click',{p:pp(p)});S.sit=()=>{};S.slide=()=>null;S.listener=()=>{};
  try{
  P.maxShards=520;P.w.timestep=DT;P.acc=0;P.restore();for(const t of P.items)if(t.breaks){t.cut=new Map();t.obj.updateMatrixWorld(true);for(const m of P.cuts(t))t.cut.set(m,P.cutMesh(t,m))}P.ready=true;
  const L=W.lights;const snap=(k,v)=>{L[k].on=v>0?1:0;L[k].k=v;L[k].on=v};for(const k in L)snap(k,0);for(const c of W.curtains){c.target=0}
  const it=n=>P.items.filter(t=>t.name===n&&!t.broken),one=(n,i=0)=>it(n)[i],near=(kind,x,z)=>P.items.filter(t=>t.kind===kind&&!t.used).sort((a,b)=>Math.hypot(a.obj.position.x-x,a.obj.position.z-z)-Math.hypot(b.obj.position.x-x,b.obj.position.z-z))[0];
  const free=t=>{if(!t||t.broken)return;P.loosen(t);P.free(t);t.loose=true;if(t.target==='lamp'){t.moved=true}if(t.walk){const i=W.walk.indexOf(t.walk);if(i>=0)W.walk.splice(i,1)}};
  const aim=(t,p,q,time)=>{const k=t.body.linearDamping(),e=1-Math.exp(-k*time),g=9.81;return{x:(q.x-p.x)*k/e,y:(q.y-p.y+g*time/k)*k/e-g/k,z:(q.z-p.z)*k/e}};
  const launch=(t,q,time,spin=7)=>{if(!t||t.broken)return;free(t);t.held=false;t.body.setGravityScale(1,true);const p=t.body.translation();t.body.setLinvel(aim(t,p,q,time),true);t.body.setAngvel({x:R(spin),y:R(spin),z:R(spin)},true);t.pv=0};
  const fwd=()=>V(0,0,-1).applyQuaternion(cam.quaternion),right=()=>V(1,0,0).applyQuaternion(cam.quaternion),up=()=>V(0,1,0).applyQuaternion(cam.quaternion);
  const fromCam=(t,q,time,ox=.25,oy=-.28,of=.55)=>{if(!t||t.broken)return;free(t);const p=cam.position.clone().addScaledVector(fwd(),of).addScaledVector(right(),ox).addScaledVector(up(),oy);t.body.setTranslation(p,true);t.obj.position.copy(p);launch(t,q,time);log('whoosh',{v:1})};
  let held=null;const grab=t=>{if(!t||t.broken)return;free(t);t.held=true;t.used=true;t.body.setGravityScale(0,true);held={t,c:t.shape?.c||(t.shape?.cyl?[0,t.shape.cyl[1],0]:[0,0,0]),a:0};log('grab',{m:t.sound})};
  const toss=(q,time,spin=9)=>{if(!held)return;const t=held.t;held=null;launch(t,q,time,spin);shake(.10);log('whoosh',{v:t.big?1.5:1})};
  let sh=0,shT=0;const shake=a=>{sh=Math.min(1.6,sh+a)};let kick=0,kickV=0;
  // ---------------------------------------------- the glass table top, broken like a real pane
  const tq=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),T.rot);
  const breakTable=(ix,iz)=>{for(const n of['table glass','table glass edge']){const m=W.root.children.find(o=>o.name===n);if(m)m.visible=false}P.w.forEachCollider(c=>{const p=c.translation();if(Math.abs(p.y-(T.h-.02))<.004&&c.shape.halfExtents&&Math.abs(c.shape.halfExtents.x-T.w/2)<.01)F.dead=c});if(F.dead){P.w.removeCollider(F.dead,true);F.dead=null}
    const mat=new THREE.MeshPhysicalMaterial({color:0x1b2825,roughness:.05,metalness:0,transparent:true,opacity:.36,side:THREE.DoubleSide,envMapIntensity:1.0});const sd=[];for(let i=0;i<150;i++){const a=R(Math.PI),d=Math.pow(Math.random(),1.5)*1.25;const x=ix+Math.cos(a)*d,z=iz+Math.sin(a)*d;if(Math.abs(x)<T.w/2&&Math.abs(z)<T.d/2)sd.push([x,z])}
    for(const s of sd){let poly=[[-T.w/2,-T.d/2],[T.w/2,-T.d/2],[T.w/2,T.d/2],[-T.w/2,T.d/2]];for(const o of sd){if(o===s)continue;const mx=(s[0]+o[0])/2,mz=(s[1]+o[1])/2,nx=o[0]-s[0],nz=o[1]-s[1],f=p=>(p[0]-mx)*nx+(p[1]-mz)*nz,q=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa<=0)q.push(a);if(fa*fb<0){const u=fa/(fa-fb);q.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}}poly=q;if(poly.length<3)break}
      if(poly.length<3)continue;let cx=0,cz=0;for(const p of poly){cx+=p[0]/poly.length;cz+=p[1]/poly.length}const sp=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0]-cx,-(p[1]-cz))));const g=new THREE.ExtrudeGeometry(sp,{depth:.011,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.castShadow=false;m.receiveShadow=false;m.name='shard';m.renderOrder=4;const p=V(...W.toTable(cx,T.h-.01,cz));m.position.copy(p);m.quaternion.copy(tq);W.root.add(m);W.noMirror?.push(m);
      const d=Math.hypot(cx-ix,cz-iz),k=3.5*Math.exp(-d*1.05),b=P.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(tq).setLinvel((cx-ix)*2.2*k+R(.4),R(.6,1)*k*1.5,(cz-iz)*2.2*k+R(.4)).setAngvel({x:R(9),y:R(5),z:R(9)}).setLinearDamping(.2).setAngularDamping(.7));const pts=[];for(const q of poly)pts.push((q[0]-cx)*.95,0,(q[1]-cz)*.95,(q[0]-cx)*.95,.011,(q[1]-cz)*.95);const cd=RAPIER.ColliderDesc.convexHull(new Float32Array(pts));if(!cd){P.w.removeRigidBody(b);W.root.remove(m);continue}P.w.createCollider(cd.setMass(.05).setFriction(.5).setRestitution(.15).setCollisionGroups(0x0002fffd),b);
      const e={kind:'shard',obj:m,body:b,sound:'glass',mass:.06,pv:0,born:vt,home:{p:p.clone(),q:tq.clone()}};P.items.push(e);P.shards=P.shards||[];P.shards.push(e)}
    log('boom',{k:'glass',p:pp(V(T.x,T.h,T.z))})};
  // ---------------------------------------------- chandelier: swings, then its rings come down one by one
  const ch=W.chandelier,sw={x:0,z:0,vx:0,vz:0},rings=[];const swing=()=>{if(rings.length)return;const top=V(RINGS.x,ROOM.h,RINGS.z),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(sw.x,0,sw.z));ch.quaternion.copy(q);ch.position.copy(top).sub(V(0,ROOM.h,0).applyQuaternion(q))};
  const dropRings=()=>{ch.updateMatrixWorld(true);const ms=[...ch.children],Y=RINGS.list.map(q=>q[0]);ms.forEach(m=>m.visible=false);
    RINGS.list.forEach(([y,d],i)=>{const G=new THREE.Group();for(const m of ms.slice(0,2)){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),p=g.attributes.position,keep=[];for(let k=0;k<p.count;k+=3)if(Math.abs(p.getY(k)-y)<.06)keep.push(k,k+1,k+2);const o=new THREE.BufferGeometry();for(const n in g.attributes){const a=g.attributes[n],b=new Float32Array(keep.length*a.itemSize);keep.forEach((k,j)=>{for(let c=0;c<a.itemSize;c++)b[j*a.itemSize+c]=a.array[k*a.itemSize+c]});o.setAttribute(n,new THREE.BufferAttribute(b,a.itemSize))}o.translate(0,-y,0);const q=new THREE.Mesh(o,m.material);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;G.add(q)}
      const p=V(0,y,0).applyMatrix4(ch.matrixWorld);G.position.copy(p);G.quaternion.copy(ch.quaternion);W.root.add(G);const b=P.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(G.quaternion).setLinvel(R(.25),-.4-R(0,.5),R(.25)).setAngvel({x:R(.8),y:R(.5),z:R(.8)}).setLinearDamping(.05).setAngularDamping(.35).setCcdEnabled(true));const n=20;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,rr=d/2-.01;P.w.createCollider(RAPIER.ColliderDesc.cuboid(.012,.02,rr*Math.PI/n).setTranslation(Math.cos(a)*rr,0,Math.sin(a)*rr).setRotation(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-a)).setMass(.55).setFriction(.5).setRestitution(.18),b)}
      rings.push({G,b,pv:0,last:0})});
    // what stays above: the ceiling plate
    const m=ms[0],g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),p=g.attributes.position,keep=[];for(let k=0;k<p.count;k+=3)if(p.getY(k)>7.4)keep.push(k,k+1,k+2);const o=new THREE.BufferGeometry();for(const n in g.attributes){const a=g.attributes[n],b=new Float32Array(keep.length*a.itemSize);keep.forEach((k,j)=>{for(let c=0;c<a.itemSize;c++)b[j*a.itemSize+c]=a.array[k*a.itemSize+c]});o.setAttribute(n,new THREE.BufferAttribute(b,a.itemSize))}const q=new THREE.Mesh(o,m.material);q.position.set(RINGS.x,0,RINGS.z);W.root.add(q);log('snap',{p:[RINGS.x,6,RINGS.z]})};
  // ---------------------------------------------- painting
  let art=null;const relight=()=>{ // the wall behind the painting was lit with the painting on it; give it the light of the wall around it
    W.root.traverse(m=>{const g=m.geometry,a=g?.attributes?.aGI;if(!m.isMesh||!a)return;const p=g.attributes.position,q=V(0,0,0),inn=[],bins={};m.updateMatrixWorld();if(!g.boundingSphere)g.computeBoundingSphere();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(Math.abs(q.x)>.815||q.y<2.41||q.y>5.99||Math.abs(q.z-.2)>.03)continue;inn.push([i,q.x,q.y])}if(inn.length<20)return;F.relit=(F.relit||0)+inn.length;
      for(const n of['aGI','aGIL']){const A=g.attributes[n];if(!A)continue;const top=[0,0,0,0];for(const[i,x,y]of inn)if(Math.abs(x)>.70||y<2.6||y>5.8){top[0]+=A.getX(i);top[1]+=A.getY(i);top[2]+=A.getZ(i);top[3]++}if(!top[3])continue;const c=top.map(v=>v/top[3]);for(const[i,x,y]of inn){const e=sm(.62,.80,Math.abs(x));const f=n==='aGI'?1.05:1;A.setXYZ(i,A.getX(i)*e+c[0]*f*(1-e),A.getY(i)*e+c[1]*f*(1-e),A.getZ(i)*e+c[2]*f*(1-e))}A.needsUpdate=true}})};
  const dropArt=()=>{relight();const A=W.things.find(t=>t.name==='painting').obj;A.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(A),s=bb.getSize(V(0,0,0)),c=bb.getCenter(V(0,0,0)),off=c.clone().sub(A.position);const b=P.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(A.position.x,A.position.y,A.position.z+.04).setLinvel(0,.2,.5).setAngvel({x:.35,y:.05,z:.18}).setAngularDamping(.25).setCcdEnabled(true));P.w.createCollider(RAPIER.ColliderDesc.cuboid(s.x/2-.01,s.y/2-.01,Math.max(.012,s.z/2)).setTranslation(off.x,off.y,off.z).setMass(9).setFriction(.35).setRestitution(.05),b);art={A,b,pv:0};log('creak',{p:pp(c)})};
  const ball=P.items.find(t=>t.kind==='ball');const cush=()=>P.items.filter(t=>t.kind==='cushion'&&!t.held),loose=()=>P.items.filter(t=>!t.broken&&!t.held&&(t.loose||t.kind==='shard'||t.kind==='cushion'));
  const wake=t=>{if(t.body.bodyType()!==RAPIER.RigidBodyType.Dynamic)t.body.setBodyType(RAPIER.RigidBodyType.Dynamic,true);t.body.wakeUp();t.born=vt;t.pv=0};
  let mode='',fast=0,ballMode='',expo=1,flick=0;
  // ---------------------------------------------- the script
  const E=[
   [-.55,()=>fromCam(one('striped cushion'),V(-.6,.6,5.4),1.15,-.3,-.1,.9)],[-.35,()=>fromCam(one('fern cushion'),V(1.4,.5,5.6),1.1,.35,.05,.9)],[-.36,()=>fromCam(one('green glass head'),V(T.x+.15,T.h,T.z+.05),.90,.12,-.2,.8)],
   [.53,()=>{const hd=one('green glass head');if(hd)P.shatter(hd,6,{x:0,y:-2,z:-2});breakTable(.12,.05);shake(.55);for(const t of cush()){if(t.loose)continue;free(t);t.body.setLinvel({x:R(1.7),y:R(3.6,6.4),z:R(1.5)+.5},true);t.body.setAngvel({x:R(8),y:R(8),z:R(8)},true);t.loose=true;t.pv=0}const cs=cush().sort((a,b)=>b.obj.position.z-a.obj.position.z);[[0,1.15,-1.1,.5],[2,1.3,.75,.1],[4,1.0,-.2,-.75],[6,1.45,1.3,-.3]].forEach(([i,tm,ox,oy])=>{const c=cs[i];if(c)launch(c,cam.position.clone().addScaledVector(right(),ox).addScaledVector(up(),oy),tm,6)});const v=one('ruffled vessel');launch(v,V(1.9,.0,6.6),.95,8);for(const n of['wave jar','pink glass vase','ribbed cup','red lacquer pot','pale blue jar']){const t=one(n);if(t){free(t);t.body.setLinvel({x:R(1.6),y:R(3.2,4.8),z:R(1.6)},true);t.pv=0}}sw.vx+=.25;sw.vz+=.2}],
   [1.25,()=>fromCam(one('relief plate'),V(-1.0,.0,6.2),.95,.2,-.25)],[1.7,()=>fromCam(one('porcelain bud'),V(1.2,.1,6.1),.9,-.2,-.25)],[2.05,()=>fromCam(one('monograph'),V(.0,.4,4.4),.95,.25,-.25)],[2.45,()=>fromCam(one('checkered dish'),V(1.6,0,7.3),.8,.1,-.3)],
   [3.12,()=>log('jump')],[4.06,()=>{log('land');shake(.8);for(const t of cush()){const p=t.body.translation();if(p.y<1.2){wake(t);const l=t.body.linvel();t.body.setLinvel({x:l.x+R(.4),y:R(1,2.2),z:l.z+R(.4)},true)}}}],
   [5.88,()=>{const p=ball.body.translation();log('kick',{p:pp(p)});shake(.45);launch(ball,V(-1.98,1.28,2.55),.52,14)}],
   [6.40,()=>{const t=one('framed print');if(t){free(t);t.body.setLinvel({x:-1.2,y:1.2,z:-2.2},true);t.body.setAngvel({x:-5,y:2,z:3},true);P.shatter(t,7,{x:-1,y:1,z:-2})}for(const n of['gilt figure','opal figure','crystal figure','gold votive']){const q=one(n);if(q){free(q);q.body.setLinvel({x:R(1.4),y:R(1.5,2.8),z:R(.4,1.8)},true)}}shake(.3)}],
   [7.55,()=>grab(near('cushion',2.4,5.2))],[8.38,()=>toss(V(.35,4.3,3.9),.55)],[8.93,()=>{sw.vx-=.75;sw.vz+=.45;log('chime',{p:[.3,4.3,4.2],v:1})}],[8.95,()=>grab(near('cushion',2.4,4.6))],[9.62,()=>toss(V(-.9,2.6,.55),.6)],
   [10.35,()=>{W.toggle('lamp',V(2.35,1.2,1.9))}],[11.35,()=>grab(one('floor lamp'))],[12.33,()=>{toss(V(-1.75,.75,2.6),.55,8)}],
   [12.90,()=>{const l=P.items.find(t=>t.target==='lamp');if(l&&!l.broken){const v=l.body.linvel();P.shatter(l,7,{x:v.x,y:v.y,z:v.z});shake(.4)}}],[13.45,()=>grab(one('painted face plate'))],[14.72,()=>toss(V(-4.0,1.9,1.9),.42)],[14.95,()=>grab(one('reclining figure'))],[15.78,()=>toss(V(.12,4.0,.3),.42)],
   [16.18,()=>{log('hit',{m:'canvas',v:1.2,p:[.1,4,.3]});dropArt();shake(.25)}],
   [17.55,()=>log('growl')],[17.7,()=>{for(const c of W.curtains)c.target=1;fast=2.6;log('curtains',{d:2.2});flick=1}],
   [18.2,()=>{snap('chandelier',1);log('buzz',{d:2.4})}],
   [20.6,()=>{mode='lift';flick=2;log('lift');for(const t of P.items)if(!t.broken&&t.kind!=='ball'&&t.kind!=='art'){if(t.kind!=='shard')free(t);wake(t);t.ly=R(.75,3.3);t.lx=R(.18);t.lz=R(.18);t.body.setAngvel({x:R(1.1),y:R(1.1),z:R(1.1)},true)}wake(ball);ball.ly=1.7;ball.lx=ball.lz=0}],
   [25.05,()=>{flick=3;log('dark')}],
   [25.45,()=>{mode='';flick=0;log('scare');shake(1.4);for(const c of W.curtains)c.target=0;fast=4.5;for(const t of loose().concat([ball])){wake(t);t.body.setGravityScale(1,true);const p=t.body.translation(),a=Math.atan2(p.z-4.2,p.x-.3)+R(.5),v=t.kind==='shard'?R(1.5,4):R(3,6.5);t.body.setLinvel({x:Math.cos(a)*v,y:t.breaks?-8:R(-3,3.5),z:Math.sin(a)*v*(p.z>5.5?.35:1)},true);t.body.setAngvel({x:R(10),y:R(10),z:R(10)},true)}sw.vx+=1.1;sw.vz-=.8}],
   [25.95,()=>{mode='storm';log('storm',{d:6});for(const t of loose().concat([ball]))if(t.kind!=='shard'||Math.random()<.45){wake(t);t.storm=true;t.sr=R(1.3,3.1);t.sy=R(.7,4.4);t.sv=R(4.2,6.6)}}],
   [29.2,()=>{sw.vx-=.8;sw.vz+=1.0;log('chime',{p:[.3,4.3,4.2],v:1.2})}],[30.7,()=>{sw.vx+=1.2;log('creak',{p:[.3,5,4.2]});log('chime',{p:[.3,4.3,4.2],v:1.3});flick=2}],
   [31.95,()=>{mode='';flick=0;for(const t of P.items){if(t.storm&&!t.broken){const p=t.body.translation();t.body.setGravityScale(1,true);t.body.setLinvel({x:(.3+R(1.2)-p.x)*1.1,y:R(1),z:(4.5+R(1.3)-p.z)*1.1},true)}t.storm=false}snap('chandelier',0);dropRings()}],
   [35.2,()=>{ballMode='roll';wake(ball);ball.body.setGravityScale(1,true);ball.body.setTranslation({x:4.1,y:.30,z:6.35},true);ball.body.setLinvel({x:-1.6,y:0,z:0},true);log('roll',{d:2.1})}],
   [37.75,()=>{ballMode='rise';log('rise',{d:1.4})}],[39.42,()=>{ballMode='lunge';log('lunge')}]].sort((a,b)=>a[0]-b[0]);
  let ei=0,stride=0,lp=null,bob=0,ringHit=false,prev=null;const near2=[];
  const control=t=>{
    if(held){const b=held.t.body,p=b.translation(),big=held.t.big;held.a=Math.min(1,held.a+DT*3);const tg=cam.position.clone().addScaledVector(fwd(),big?1.0:.80).addScaledVector(right(),big?.30:.26).addScaledVector(up(),big?-.55:-.26);const cq=new THREE.Quaternion().copy(b.rotation());tg.sub(V(...held.c).applyQuaternion(cq));const d=tg.sub(V(p.x,p.y,p.z)),v=d.multiplyScalar(16);if(v.length()>8)v.setLength(8);b.setLinvel(v,true);b.setAngvel({x:Math.sin(t*3)*.8,y:1.1,z:Math.cos(t*2.3)*.7},true);if(held.t.target==='lamp'){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-.35)),dq=q.multiply(cq.invert());b.setAngvel({x:dq.x*14,y:dq.y*14,z:dq.z*14},true)}}
    if(mode==='lift'){const k=sm(20.6,22.6,t);for(const q of loose().concat([ball])){const b=q.body,p=b.translation(),l=b.linvel(),ty=q.ly??1.5;b.setGravityScale(0,true);const vy=clamp((ty-p.y)*.9,-.8,1.15)*k+Math.sin(t*1.7+ty*9)*.05;b.setLinvel({x:l.x+(q.lx-l.x)*.02,y:l.y+(vy-l.y)*.03,z:l.z+(q.lz-l.z)*.02},true);if(q.kind==='shard')q.born=vt}}
    if(mode==='storm'){const k=sm(25.95,26.8,t);for(const q of P.items){if(!q.storm||q.broken)continue;const b=q.body,p=b.translation(),l=b.linvel(),dx=p.x-.3,dz=p.z-4.1,d=Math.hypot(dx,dz)||.1,s=q.sv,rr=(q.sr-d)*2.2,ty=q.sy+Math.sin(t*2+q.sr*7)*.5;b.setGravityScale(0,true);const vx=-dz/d*s+dx/d*rr,vz=dx/d*s+dz/d*rr,vy=clamp((ty-p.y)*2,-3,3),g=.035*k;b.setLinvel({x:l.x+(vx-l.x)*g,y:l.y+(vy-l.y)*g,z:l.z+(vz-l.z)*g},true);if(q.kind==='shard')q.born=vt}}
    if(ballMode==='roll'){const p=ball.body.translation(),v=-1.75*(1-sm(36.2,37.5,t));ball.body.setLinvel({x:p.x>.78?v:0,y:ball.body.linvel().y,z:0},true);ball.body.setAngvel({x:0,y:0,z:-v/.285},true)}
    if(ballMode==='rise'){const p=ball.body.translation(),u=sm(37.75,39.1,t);ball.body.setGravityScale(0,true);ball.body.setLinvel({x:(.70-p.x)*2,y:(.30+1.28*u-p.y)*7,z:(6.1-p.z)*2},true);ball.body.setAngvel({x:R(1)*u*9,y:1.2+u*7,z:R(1)*u*9},true)}
    if(ballMode==='lunge'){const p=ball.body.translation(),d=cam.position.clone().sub(V(p.x,p.y,p.z));d.setLength(7.5);ball.body.setLinvel(d,true)}
    // fast things knock over what they pass
    if((++control.n%8)===0){const fastOnes=P.items.filter(q=>!q.broken&&q.kind!=='shard'&&q.loose&&!q.held&&(()=>{const l=q.body.linvel();return l.x*l.x+l.y*l.y+l.z*l.z>5})());if(ball&&!ball.body.isSleeping())fastOnes.push(ball);for(const o of P.items){if(o.broken||o.held||!o.body.isFixed()||o.kind==='shard')continue;const p=o.body.translation(),c=o.shape?.cyl?.[1]||0;for(const f of fastOnes){if(f===o)continue;const q=f.body.translation();if(Math.hypot(p.x-q.x,p.y+Math.min(c,.3)-q.y,p.z-q.z)<(o.big?.5:.32)){free(o);const l=f.body.linvel();o.body.setLinvel({x:l.x*.45,y:1.2,z:l.z*.45},true);break}}}}
  };control.n=0;
  const advance=()=>{const t=F.t;vt=1e6+t*1000;while(ei<E.length&&E[ei][0]<=t)E[ei++][1]();
    const[x,y,z,yaw,pitch,fov]=track(Math.max(0,t));st.mode='film';st.fly=null;st.hold=null;st.level=t<4.05?1:0;const air=t<4.05;if(lp&&!air){const d=Math.hypot(x-lp[0],z-lp[1]);stride+=d;const sp=d/DT;bob+=(clamp(sp/2)-bob)*DT*8;if(stride>.78){stride-=.78;S.step(W.rugAt(x,z)?'rug':'stone',.6+.3*clamp(sp/3))}}lp=[x,z];
    st.pos.set(x,0,z);st.eye=y;st.bob=0;st.yaw=yaw;st.pitch=pitch;
    control(t);W.tick(DT);if(fast>0&&W.curtains.some(c=>c.moving)){for(let i=1;i<fast;i++)for(const c of W.curtains)c.update(DT)}
    // chandelier pendulum
    for(const[a,b]of[['x','vx'],['z','vz']]){sw[b]+=(-sw[a]*5.2-sw[b]*.32)*DT;sw[a]+=sw[b]*DT}swing();
    for(const o of rings){const p=o.b.translation(),q=o.b.rotation(),l=o.b.linvel(),s=Math.hypot(l.x,l.y,l.z);o.G.position.set(p.x,p.y,p.z);o.G.quaternion.set(q.x,q.y,q.z,q.w);if(o.pv-s>.7&&t-o.last>.07){o.last=t;log('ring',{v:+clamp((o.pv-s)/5,.1,1).toFixed(2),p:pp(p)});if(!ringHit){ringHit=true;log('crash',{p:pp(p)});shake(1.5);for(const c of loose().concat([ball])){const a=c.body.translation(),dx=a.x-.3,dz=a.z-4.2,d=Math.hypot(dx,dz)||.2;if(d<3.2){wake(c);const k=(3.4-d)*(c.kind==='shard'?.9:.8);c.body.setLinvel({x:dx/d*k,y:R(1.2,3)*(1.2-d/3.4)+.4,z:dz/d*k},true)}}}else shake(.18*clamp((o.pv-s)/4))}o.pv=s}
    if(art){const p=art.b.translation(),q=art.b.rotation(),l=art.b.linvel(),s=Math.hypot(l.x,l.y,l.z);art.A.position.set(p.x,p.y,p.z);art.A.quaternion.set(q.x,q.y,q.z,q.w);if(art.pv-s>.8&&t-(art.last||0)>.12){art.last=t;log('thud',{v:+clamp((art.pv-s)/3,.2,1).toFixed(2),p:pp(p)});shake(.35)}art.pv=s}
    if(rings.some(o=>!o.b.isSleeping())||art&&!art.b.isSleeping()||Math.abs(sw.vx)+Math.abs(sw.vz)>.01)st.active=.4;
    // lights
    if(flick===1&&t>18.2){const n=Math.sin(t*61)+Math.sin(t*37.3)+Math.sin(t*13.1);snap('chandelier',n>-.35?1:.12);snap('sconces',n>.2?1:.1)}
    if(flick===2){const n=Math.sin(t*43)+Math.sin(t*29.3)+Math.sin(t*7.1);const v=n>-1.5?1:.25;snap('chandelier',v);snap('sconces',v)}
    if(flick===3){snap('chandelier',.03);snap('sconces',.02)}
    if(flick===0&&t>25.4&&t<31.9){snap('chandelier',1);snap('sconces',1)}
    // camera: footsteps, breath, hits
    sh*=Math.exp(-DT*3.4);const s2=sh*sh*.5+sh*.35,sc=t>20.6&&t<25.1?.35:1,b1=Math.sin(stride/.78*Math.PI);cam.position.y+=(b1*b1-.5)*.030*bob+noise(t*1.1,4)*.006;cam.position.x+=noise(t,1)*.008+s2*.05*Math.sin(t*71);
    cam.rotation.set(pitch+noise(t*.9,2)*.007*sc+s2*.035*Math.sin(t*83+1),yaw+noise(t*.8,9)*.008*sc+s2*.03*Math.sin(t*67),noise(t*.7,5)*.006+Math.sin(stride/.78*Math.PI)*.004*bob+s2*.035*Math.sin(t*59),'YXZ');cam.fov=fov+s2*2.2*Math.sin(t*47);cam.updateMatrixWorld();
    const p=ball.body.translation();F.black=ballMode==='lunge'&&(F.black||Math.hypot(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z)<.40)};
  // ---------------------------------------------- picture
  r.setSize(w,h,false);cam.aspect=w/h;pipe.valid=false;pipe.size(w,h,preview?'move':'still');pipe.probeHide=[];
  const A=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
  // smooth blur along each pixel's own path since the last frame; what is held close stays sharp
  const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:null},now:{value:new THREE.Matrix4()},was:{value:new THREE.Matrix4()},eye:{value:cam.position},k:{value:1},f:{value:0}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t,d;uniform mat4 now,was;uniform vec3 eye;uniform float k,f;varying vec2 v;
    vec2 vel(vec2 u){vec4 w=now*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);w/=w.w;vec4 h=was*w;vec2 m=(u-(h.xy/h.w*.5+.5))*.42;float l=length(m);m*=min(1.,.035/max(l,1e-5));return m*smoothstep(1.1,1.8,distance(w.xyz,eye));}
    void main(){vec2 m=vel(v);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588*mod(f,64.),vec2(.06711056,.00583715))))-.5;vec3 c=vec3(0.);float n=0.;for(int i=0;i<20;i++){vec2 u=v+m*((float(i)+.5+j)/20.-.5);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;float g=length(m)<4e-4?1.:step(length(m)*.25,length(vel(u)))+.001;c+=texture2D(t,u).rgb*g;n+=g;}gl_FragColor=vec4((n>0.?c/n:texture2D(t,v).rgb)*k,1.);}`});
  F.t=-.6;for(let i=0;i<Math.round(.6/DT);i++){F.t=-.6+i*DT;advance()}pipe.probe();
  const N=Math.round(END*FPS),t0=now0();
  for(let f=0;f<N&&!F.stop;f++){if(to<END&&f/FPS>=to)break;const want=f/FPS>=from&&f/FPS<to&&f%every===0,warm=!preview&&f/FPS>=from-.5&&f/FPS<to;
    for(let s=0;s<SUB;s++){F.t=(f*SUB+s)*DT;advance()}
    if(want||warm){const ex=pipe.mF.uniforms.ex,e0=ex.value,dim=1-.45*sm(17.9,19.2,F.t)*(1-sm(25.42,25.55,F.t));ex.value=e0*K*dim*(flick===3?.35:1)*(1+1.1*Math.exp(-Math.max(0,F.t-25.45)*5)*(F.t>=25.45));
      for(let q=0;q<3;q++)pipe.frame(cam,{active:true,out:A});ex.value=e0}
    const vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),mb=blur.uniforms;mb.now.value.copy(vp).invert();mb.was.value.copy(prev||vp);prev=vp;
    F.frame=f;F.cam.push([+F.t.toFixed(3),...[cam.position.x,cam.position.y,cam.position.z,cam.rotation.y].map(v=>+v.toFixed(3))]);
    if(want){mb.t.value=A.texture;mb.d.value=pipe.main.depthTexture;mb.k.value=F.black?0:1;mb.f.value=f;pipe.pass(blur,null);const b=await new Promise(q=>canvas.toBlob(q,'image/jpeg',preview?.85:.98));await fetch(post+name+String(f).padStart(4,'0')+'.jpg',{method:'POST',body:b});F.ms=(now0()-t0)/(f+1)}
    else if(f%10===0)await fetch('/tools/film.js',{method:'HEAD'})}
  await fetch(post+name+'log.json',{method:'POST',body:JSON.stringify({log:F.log,cam:F.cam})});F.done=true;F.ms=now0()-t0}catch(e){F.err=String(e.stack||e)}
  finally{performance.now=now0;Math.random=rnd0}
  return F.err||'ok'}
