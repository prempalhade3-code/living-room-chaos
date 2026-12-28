import * as THREE from 'three';
import { ROOM as R, MARBLE as MB, TILE, RINGS } from './layout.js';
import { tbox, rbox, cyl, lathe, xf, merge, tube, V3, rng } from './lib.js';
import { M, glassMat, TEX } from './materials.js';
export const mats={};
export function makeArchMats(){
  mats.plaster=M({color:0xeeede6,rough:.92,tex:'plaster',tri:1,scale:.8,nrm:.35,alb:.6,ro:.2,baked:1,key:'plaster'});
  mats.ceil=M({color:0xf0eeea,rough:.95,tex:'plaster',tri:1,scale:.8,nrm:.2,alb:.4,baked:1,key:'plaster'});
  mats.trim=M({color:0xe8e4da,rough:.5,baked:1,key:'trim'});
  mats.frame=M({color:0x17181a,rough:.42,metal:.35,tex:'plaster',tri:1,scale:5,nrm:.10,ro:.25,baked:1,key:'frame'});
  mats.rubber=M({color:0x0a0a0b,rough:.85,baked:1,key:'trim'});
  // honed white marble in large slabs; the veins run on from slab to slab, joints line up with the niche and the recess
  mats.marble=M({color:0xffffff,bakeColor:0xe6e3dc,rough:.25,tex:'marble',nrm:0,alb:0,ro:.45,baked:1,key:'marble',frag:`
   vec3 an=abs(on);vec2 q=an.z>.5?vec2(vWP.x,vWP.y):(an.x>.5?vec2(vWP.z*sign(on.x)+vWP.x,vWP.y):vec2(vWP.x,vWP.y+vWP.z));
   float y=vWP.y,jy=min(min(abs(y-1.16),abs(y-1.76)),min(abs(y-2.40),min(abs(y-3.60),min(abs(y-4.80),min(abs(y-6.0),abs(y-7.15))))));if(an.y>.5)jy=1.;
   float row=step(1.16,y)+step(1.76,y)+step(2.40,y)+step(3.60,y)+step(4.80,y)+step(6.,y)+step(7.15,y),col=step(-.83,vWP.x)+step(.83,vWP.x);vec2 rnd=vec2(h21(vec2(row,col)+2.),h21(vec2(col+7.,row+3.)));
   vec2 tq=q*vec2(.235,.118)+vec2(.31,.07)+(rnd-.5)*vec2(.010,.006);gDet=texture2D(dTex,tq);float k=gDet.b;float fine=texture2D(dTex,q*vec2(1.07,.93)+rnd).b;
   k=clamp(k+(fine-.14)*.16,0.,1.);vec3 c=mix(vec3(.915,.905,.882),vec3(.815,.798,.768),smoothstep(.05,.36,k));c=mix(c,vec3(.475,.455,.435),smoothstep(.32,.86,k)*.88);
   c=mix(c,c*vec3(1.035,1.,.935),smoothstep(.40,.62,vn(q*1.3+4.))*.55);c*=.985+.03*rnd.y;
   float jx=an.z>.5?min(abs(vWP.x+.83),abs(vWP.x-.83)):1.;if(y>1.16&&y<1.76||y>2.4&&y<6.)jx=1.;
   float w=max(fwidth(vWP.y),fwidth(vWP.x))*.7;float j=1.-smoothstep(.0007,.0007+w+.0005,min(jy,jx));c*=1.-j*.38*clamp(.0018/max(w,.0008),.16,1.);diffuseColor.rgb=c;ro_=1.+j*1.4;`});
  mats.floor=M({color:0xffffff,bakeColor:0xe3e2dc,rough:.13,tex:'floor',nrm:0,alb:0,ro:.10,key:'floor',defs:{FLOORGI:''},fpars:'uniform sampler2D reflTex;uniform mat4 reflMat;uniform float reflOn;uniform vec2 reflRes;',frag:FLOORFRAG,spec:FLOORSPEC});
  mats.walnut=M({color:0x6b4427,rough:.46,tex:'wood',nrm:.35,alb:1.15,ro:.4,scale:.55,baked:1,key:'walnut'});
  mats.metalDark=M({color:0x24211e,rough:.38,metal:.85,tex:'brushed',tri:1,scale:2,nrm:.12,ro:.4,baked:1,key:'mdark'});
  mats.brass=M({color:0xb98a45,rough:.24,metal:1,tex:'brushed',tri:1,scale:4,nrm:.10,ro:.35,alb:.6,key:'brass'});
  mats.white=M({color:0xe9e8e4,rough:.45,key:'wh'});
}
const FLOORFRAG=`
 vec2 tl=(vWP.xz-vec2(${TILE.x0},${TILE.z0}))/${TILE.s.toFixed(2)};vec2 id=floor(tl),tf=fract(tl);float r1=h21(id+5.),r2=h21(id+17.),r3=h21(id+31.);
 vec2 tq=tf-.5;if(r1>.5)tq=vec2(-tq.y,tq.x);if(r2>.5)tq=-tq;vec2 sq=tq*.264+vec2(r2,r3)*7.;gDet=texture2D(dTex,sq);
 vec3 c=mix(vec3(.80,.785,.745),vec3(.655,.635,.59),gDet.b*.9);c*=.975+.045*r3;c=mix(c,c*vec3(1.015,1.,.97),r1);
 vec2 jd=(.5-abs(tf-.5))*${TILE.s.toFixed(2)};float w=max(fwidth(vWP.x),fwidth(vWP.z))*.7;float j=1.-smoothstep(.0011,.0018+w,min(jd.x,jd.y));j*=clamp(.0034/max(w,.0014),.12,1.);
 c=mix(c,vec3(.33,.32,.30),j*.85);diffuseColor.rgb=c*vec3(1.02,1.03,1.03);ro_=1.+j*4.;`;
const FLOORSPEC=`{
 vec4 rp=reflMat*vec4(vWP,1.);vec2 ru=rp.xy/rp.w*.5+.5;vec2 wob=(vec2(r3f(vWP.xz*.9),r3f(vWP.zx*.9+7.))-.5)*.0035;ru+=wob;
 if(reflOn>.5){float a0=ign(gl_FragCoord.xy+5.588238*mod(uFrame,64.))*6.2831853;vec3 s=vec3(0.);float rr=.0009+.0065*(1.-abs(wN.y*normalize(cameraPosition-vWP).y))*.6;rr*=.6+1.2*gDet.a;
  for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*rr,a=a0+float(i)*2.3999632;s+=min(textureLod(reflTex,ru+vec2(cos(a),sin(a)*1.6)*r,.7).rgb,vec3(6.));}s/=6.;radiance=s*1.25/(1.+.45*dot(s,vec3(.33)));}
 }`.replaceAll('r3f(','vn(');
const T=R.wallT;
/** Glazed wall. map(s,y,d): s along the wall, d depth from the inner face outward. */
function glazing(W,name,map,s0,s1,mull,handleAt){
  const fr=[],rub=[],gl=[];const bx=(a,ya,da,b,yb,db)=>{const p=map(a,ya,da),q=map(b,yb,db);return tbox(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.min(p[2],q[2]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),Math.max(p[2],q[2]),.35)};
  const d0=.03,d1=.15;
  for(const[y0,y1,trans]of[[0,R.sp0,[R.transom]],[R.sp1,R.winTop,[]]]){
    fr.push(bx(s0,y0,d0,s1,y0+.055,d1),bx(s0,y1-.06,d0,s1,y1,d1),bx(s0,y0,d0,s0+.06,y1,d1),bx(s1-.06,y0,d0,s1,y1,d1));
    for(const m of mull)fr.push(bx(m-.04,y0,d0-.015,m+.04,y1,d1));
    for(const t of trans)fr.push(bx(s0,t-.036,d0,s1,t+.036,d1));
    const S=[s0+.03,...mull,s1-.03],Y=[y0+.03,...trans,y1-.03];
    for(let i=0;i<S.length-1;i++)for(let j=0;j<Y.length-1;j++){
      const a=S[i]+(i?.04:.03),b=S[i+1]-(i<S.length-2?.04:.03),c=Y[j]+(j?.036:.028),d=Y[j+1]-(j<Y.length-2?.036:.03);
      for(const e of[[a,c,a+.009,d],[b-.009,c,b,d],[a,c,b,c+.009],[a,d-.009,b,d]])rub.push(bx(e[0],e[1],.062,e[2],e[3],.112)); // gasket
      for(const dd of[.074,.098]){const p=[map(a,c,dd),map(b,c,dd),map(b,d,dd),map(a,d,dd)];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();gl.push(g)}
      for(const[ha,hb,hc,hd]of[[a,c,b,c+.004]])rub.push(bx(ha,hb,.080,hc,hd,.092));
    }}
  if(handleAt!=null){ // tilt handle on a slim backplate
    const h=1.05;fr.push(bx(handleAt-.014,h-.075,-.0,handleAt+.014,h+.075,.02),bx(handleAt-.009,h-.012,-.045,handleAt+.009,h+.012,.0),bx(handleAt-.010,h-.135,-.052,handleAt+.010,h+.012,-.038));
    fr.push(bx(handleAt-.03,.9,.0,handleAt+.03,.903,.03))}
  W.fix(name+' frame',fr,mats.frame,{sound:'metal'});W.fix(name+' gasket',rub,mats.rubber,{sound:'metal',cast:false,occ:false});
  const gm=glassMat({smudge:.55,scale:.32,strength:.38});const g=W.fix(name+' glass',gl,gm,{sound:'glass',cast:false,occ:false,glass:true});g.receiveShadow=false;g.renderOrder=5;W.glass.push(g);
}
export function buildArchitecture(W){
  makeArchMats();const p=[],bxs=(...a)=>{p.push(tbox(...a,.28))};const top=7.95;
  // left wall
  const L=R.x0,Lo=L-T,Rr=R.x1,Ro=Rr+T;
  bxs(Lo,R.sp0,-T,L,R.sp1,R.winZ1);bxs(Lo,R.winTop,-T,L,top,R.winZ1);bxs(Lo,0,R.winZ1,L,top,R.bay2[0]);
  bxs(Lo,R.sp0,R.bay2[0],L,R.sp1,R.bay2[1]);bxs(Lo,R.winTop,R.bay2[0],L,top,R.bay2[1]);bxs(Lo,0,R.bay2[1],L,top,R.z1+T);
  // right wall
  bxs(Rr,R.sp0,-T,Ro,R.sp1,R.winZ1);bxs(Rr,R.winTop,-T,Ro,top,R.winZ1);bxs(Rr,0,R.winZ1,Ro,top,R.z1+T);
  // back wall around the marble, corner posts
  for(const[a,b]of[[L,-MB.hx],[MB.hx,Rr]]){bxs(a,R.sp0,-T,b,R.sp1,0);bxs(a,R.winTop,-T,b,top,0)}
  bxs(-MB.hx,0,-T,MB.hx,top,-.12);
  // front wall
  bxs(L,0,R.z1,Rr,top,R.z1+T);
  W.fix('plaster walls',p,mats.plaster,{sound:'plaster'});
  // ceiling with a curtain pocket along the glazed walls
  const c=[],k=.44;c.push(tbox(L+k,R.h,k+.02,Rr-k,R.h+.12,R.z1,.3),tbox(L,R.h,R.winZ1+.25,L+k,R.h+.12,R.bay2[0]-.2,.3),tbox(L,R.h,R.bay2[1]+.2,L+k,R.h+.12,R.z1,.3),tbox(Rr-k,R.h,R.winZ1+.25,Rr,R.h+.12,R.z1,.3),tbox(Lo,top,-T,Ro,top+.15,R.z1+T,.5));
  W.fix('ceiling',c,mats.ceil,{sound:'plaster'});
  // curtain tracks in the pocket
  W.fix('curtain tracks',[tbox(L+.20,7.88,.12,L+.235,7.92,3.7,1),tbox(Rr-.235,7.88,.12,Rr-.20,7.92,3.7,1),tbox(L+.1,7.88,.235,-MB.hx-.03,7.92,.27,1),tbox(MB.hx+.03,7.88,.235,Rr-.1,7.92,.27,1),tbox(L+.20,7.88,7.05,L+.235,7.92,10.35,1)],mats.frame,{sound:'metal'});
  // marble wall
  const h=MB.hx,z=MB.z,r=.83,m=[],mb=(...a)=>m.push(tbox(...a,.12));
  mb(-h,0,-.12,-r,7.9,z);mb(r,0,-.12,h,7.9,z);mb(-r,0,-.12,r,1.16,z);mb(-r,1.76,-.12,r,2.40,z);mb(-r,6.0,-.12,r,7.9,z);mb(-r,2.40,-.12,r,6.0,MB.recess.z);mb(-r,1.16,-.12,r,1.76,MB.niche.z);
  W.fix('marble wall',m,mats.marble,{sound:'stone'});
  // niche strip light (hidden behind a lip)
  W.nicheStrip=W.fix('niche strip',[tbox(-.80,1.744,.075,.80,1.752,.10,1)],M({color:0xffffff,emissive:0xffd9a8,emI:0}),{cast:false,occ:false});
  // skirting, two-step profile as on the left pier
  const sk=[],sb=(x0,z0,x1,z1,dx,dz)=>{const f=(t,y0,y1)=>sk.push(tbox(Math.min(x0,x1+(dx?dx*t:0)),y0,Math.min(z0,z1+(dz?dz*t:0)),Math.max(x0,x1+(dx?dx*t:0)),y1,Math.max(z0,z1+(dz?dz*t:0)),.4));f(.020,0,.095);f(.012,.095,.135)};
  sb(L,R.winZ1,L,R.bay2[0],1,0);sb(L,R.bay2[1],L,R.z1,1,0);sb(Rr,R.winZ1,Rr,R.z1,-1,0);
  W.fix('skirting',sk,mats.trim,{sound:'wood'});
  // raised plaster panels with shadow gaps on the long right wall and left pier
  const pn=[];const zs=[4.36,6.62,8.88,10.92];for(let i=0;i<3;i++)for(const[y0,y1]of[[.30,3.30],[3.36,4.00],[4.06,7.36]])pn.push(rbox(.022,y1-y0,zs[i+1]-zs[i]-.05,.004,1,[Rr-.010,(y0+y1)/2,(zs[i]+zs[i+1])/2]));
  W.fix('wall panels',pn.map(g=>g),mats.plaster,{sound:'plaster'});
  // glazing
  glazing(W,'left bay',(s,y,d)=>[L-d,y,s],0.02,R.winZ1,[.96,2.32],2.41);
  glazing(W,'left far bay',(s,y,d)=>[L-d,y,s],R.bay2[0],R.bay2[1],[8.2,9.2],9.29);
  glazing(W,'right bay',(s,y,d)=>[Rr+d,y,s],0.02,R.winZ1,[.96,2.32],2.41);
  glazing(W,'back left',(s,y,d)=>[s,y,-d],L,-MB.hx,[-3.98,-2.75],-2.66);
  glazing(W,'back right',(s,y,d)=>[s,y,-d],MB.hx,Rr,[2.80,4.10],2.89);
  // solid boundaries
  W.box(Lo-1,-.2,-2,L,9,16);W.box(Rr,-.2,-2,Ro+1,9,16);W.box(-7,-.2,-1.5,7,9,0);W.box(-7,-.2,R.z1,7,9,15.4);
  // floor
  const fg=new THREE.PlaneGeometry(R.x1-L+.2,R.z1+.2,1,1);fg.rotateX(-Math.PI/2);fg.translate((R.x1+L)/2,0,R.z1/2-.05);
  W.floor=W.fix('stone floor',fg,mats.floor,{sound:'stone',cast:false,occ:true,floor:true});W.box(-7,-1,-2,7,0,16,{floor:1});
  // floor grille by the easel
  W.fix('floor grille',[xf(lathe([[0,.004],[.052,.004],[.056,.0025],[.060,.0025],[.0615,0]].reverse(),40),{p:[-2.02,.0,1.38]})],M({color:0x8b8b88,rough:.4,metal:.8,key:'grille',frag:`float gr=step(.5,fract(vWP.x*110.));float rd=length(vWP.xz-vec2(-2.02,1.38));diffuseColor.rgb*=mix(1.,.12,gr*step(rd,.048));`}),{sound:'metal',cast:false,occ:false});
  buildMezz(W);buildOutlets(W);buildSconces(W);buildChandelier(W);
}
function buildMezz(W){
  const L=R.x0,X=R.x1,z=R.mezzZ,y1=R.mezzY,y0=y1-R.mezzT;
  W.fix('mezzanine slab',[tbox(L,y0,z,X,y1-.02,R.z1,.35)],mats.plaster,{sound:'plaster'});
  W.fix('mezzanine floor',[tbox(L,y1-.02,z-.012,X,y1,R.z1,.35)],M({color:0xffffff,bakeColor:0xe3e2dc,rough:.22,tex:'floor',nrm:0,alb:0,baked:1,frag:FLOORFRAG}),{sound:'stone'});W.box(L,y0,z,X,y1,R.z1,{floor:1,up:1});
  const g=glassMat({smudge:.4,scale:.4,alpha:.03,edge:.1});const n=6,w=(X-L-.06)/n,gg=[];for(let i=0;i<n;i++)gg.push(rbox(w-.014,1.02,.017,.003,1,[L+.03+w*(i+.5),y1+.53,z+.07]));
  const m=W.fix('balustrade glass',gg,g,{sound:'glass',cast:false,occ:false});m.renderOrder=6;W.glass.push(m);
  W.fix('balustrade rail',[rbox(X-L,.032,.052,.006,2,[(X+L)/2,y1+1.055,z+.07]),rbox(X-L,.085,.05,.003,1,[(X+L)/2,y1+.03,z+.07])],mats.metalDark,{sound:'metal'});
  // walnut wall and double doors beneath
  const pn=[],Z=R.z1,inv=[];const dw=1.05,cx=.22;const xs=[];for(let x=L;x<cx-dw-.01;){const q=Math.min(cx-dw,x+.70);xs.push([x,q]);x=q}for(let x=cx+dw;x<X-.01;){const q=Math.min(X,x+.70);xs.push([x,q]);x=q}
  const pan=(a,b,y,h,d)=>{const g=rbox(b-a-.008,h,d,.003,1,[(a+b)/2,y+h/2,Z-d/2]);const uv=g.attributes.uv,ps=g.attributes.position;const o=a*3.7;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getY(i)+o,ps.getX(i)+o);return g};
  for(const[a,b]of xs)pn.push(pan(a,b,.0,y0,.035));pn.push(pan(cx-dw,cx+dw,3.0,y0-3.0,.035));pn.push(pan(cx-dw+.03,cx-.002,.01,2.97,.05),pan(cx+.002,cx+dw-.03,.01,2.97,.05));
  W.fix('walnut wall',pn,mats.walnut,{sound:'wood'});
  const h=[];for(const s of[-1,1]){const x=cx+s*.10;h.push(cyl([x,.75,Z-.115],[x,1.95,Z-.115],.011,.011,16),cyl([x,.95,Z-.115],[x,.95,Z-.045],.007),cyl([x,1.75,Z-.115],[x,1.75,Z-.045],.007))}
  W.fix('door pulls',h,M({color:0x8d6b3e,rough:.28,metal:1,tex:'brushed',tri:1,scale:3,nrm:.1,baked:1}),{sound:'metal'});
  // upper door and downlights
  const ud=pan(cx-.5,cx+.5,y1,2.5,.045);W.fix('mezzanine door',[ud],mats.walnut,{sound:'wood'});
  W.fix('mezzanine door lever',[cyl([cx+.40,y1+1.02,Z-.085],[cx+.28,y1+1.02,Z-.085],.008,.008,12),cyl([cx+.40,y1+1.02,Z-.09],[cx+.40,y1+1.02,Z-.04],.010)],mats.metalDark,{sound:'metal'});
  const dl=[],dh=[];const add=(x,y,z)=>{dl.push(xf(lathe([[.034,-.001],[.043,-.004],[.047,-.002],[.048,.001]],28),{p:[x,y,z]}));dh.push(xf(new THREE.CircleGeometry(.035,20),{r:[Math.PI/2,0,0],p:[x,y+.0-.0012,z]}))};
  for(let i=0;i<5;i++)add(L+1.1+i*1.74,y0,12.3);for(const x of[-2.4,2.9])for(const z of[1.6,4.2,6.8,9.4])add(x,R.h,z);
  W.fix('downlight trims',dl,mats.trim,{cast:false,occ:false});W.downlights=W.fix('downlight lenses',dh,M({color:0x6a665e,rough:.3,emissive:0xffd6a0,emI:0}),{cast:false,occ:false});
}
function buildOutlets(W){
  const g=[],d=[];const plate=(p,ry)=>{const a=[rbox(.146,.082,.008,.003,2)],b=[];for(const s of[-1,1]){a.push(rbox(.058,.058,.011,.004,2,[s*.034,0,0]));b.push(xf(cyl([0,0,0],[0,0,.0063],.019,.019,20),{p:[s*.034,0,0]}))}
    a.forEach(q=>g.push(xf(q,{p,r:[0,ry,0]})));b.forEach(q=>d.push(xf(q,{p,r:[0,ry,0]})))};
  plate([1.21,.24,MB.z+.004],0);plate([R.x0+.004,.30,4.02],Math.PI/2);plate([R.x1-.004,.30,4.1],-Math.PI/2);
  W.fix('outlets',g,mats.white,{sound:'plastic',cast:false,occ:false});W.fix('outlet wells',d,M({color:0x77756f,rough:.6}),{sound:'plastic',cast:false,occ:false});
  // wall switch for the chandelier, brushed brass toggles
  const sw=new THREE.Group();const pl=new THREE.Mesh(merge([rbox(.012,.115,.080,.002,2)]),mats.brass);sw.add(pl);const tg=new THREE.Mesh(merge([rbox(.016,.034,.012,.004,2,[-.008,.0,0])]),mats.brass);tg.position.set(-.004,0,0);sw.add(tg);
  sw.position.set(R.x1-.030,1.12,5.0);sw.traverse(o=>{o.castShadow=o.receiveShadow=true});W.root.add(sw);W.chSwitch=tg;
  W.thing({name:'chandelier switch',obj:sw,kind:'switch',target:'chandelier',sound:'metal'});
}
function buildSconces(W){
  W.sconces=[];const rod=M({color:0xe9f0ee,rough:.06,emissive:0xffd9a6,emI:0,phys:{clearcoat:1,clearcoatRoughness:.05},frag:'float fr=pow(1.-abs(dot(normalize(vWN),normalize(cameraPosition-vWP))),1.5);diffuseColor.rgb*=.35+.75*fr;',nfrag:''});W.rodMat=rod;
  const mk=(p,ry)=>{const G=new THREE.Group(),b=[],r=[];const rn=rng(p[0]*100+5);const n=9;
    b.push(rbox(.10,.10,.012,.003,2,[0,0,.006]));for(const y of[-.022,.022]){const pts=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+Math.PI*i/16;pts.push([Math.sin(a)*.112,y,.012+Math.cos(a)*.062])}b.push(tube(pts,.0045,{seg:40,rad:8}))}
    b.push(xf(new THREE.CylinderGeometry(.106,.106,.034,40,1,true,-Math.PI/2,Math.PI),{p:[0,0,.012],s:[1,1,.5]}));b.push(cyl([0,-.01,.01],[0,-.01,.04],.012));
    for(let i=0;i<n;i++){const a=-Math.PI/2+Math.PI*(i+.5)/n,x=Math.sin(a)*.116,z=.012+Math.cos(a)*.070,o=(rn()-.5)*.03;r.push(cyl([x,-.175+o,z],[x,.115+o*.6,z],.0062,.0062,10));b.push(cyl([x,-.004,z-.002],[x,.004,z-.002],.0085,.0085,10))}
    for(let i=0;i<n-1;i++){const a=-Math.PI/2+Math.PI*(i+1)/n,x=Math.sin(a)*.098,z=.012+Math.cos(a)*.052;r.push(cyl([x,-.13,z],[x,.075,z],.005,.005,8))}
    const B=new THREE.Mesh(merge(b),W.sconceBrass||(W.sconceBrass=M({color:0xc2923f,rough:.2,metal:1,side:THREE.DoubleSide,tex:'brushed',tri:1,scale:5,nrm:.08,ro:.3}))),Q=new THREE.Mesh(merge(r),rod);G.add(B,Q);G.position.set(...p);G.rotation.y=ry;G.traverse(o=>{o.castShadow=o.receiveShadow=true});W.root.add(G);
    W.sconces.push(G);W.thing({name:'wall sconce',obj:G,kind:'light',target:'sconces',sound:'crystal'})};
  mk([-1.22,1.72,MB.z],0);mk([1.24,1.72,MB.z],0);mk([R.x0,1.72,3.95],Math.PI/2);mk([R.x1,1.72,4.02],-Math.PI/2);
}
function buildChandelier(W){
  const g=new THREE.Group();const met=M({color:0xc9b183,rough:.30,metal:1,tex:'brushed',tri:1,scale:2.5,nrm:.08,ro:.4,alb:.5}),dif=M({color:0xe9e4d8,rough:.55,emissive:0xffe2b8,emI:0});W.ringMat=dif;
  const mt=[],df=[],cb=[];const rn=rng(4);
  RINGS.list.forEach(([y,d],i)=>{const r=d/2,h=.040,w=.018,b=.0025;
    mt.push(xf(lathe([[r-w,-h/2+b],[r-w+b,-h/2],[r-b,-h/2],[r,-h/2+b],[r,h/2-b],[r-b,h/2],[r-w+b,h/2],[r-w,h/2-b],[r-w,-h/2+b]],144),{p:[0,y,0]}));
    df.push(xf(lathe([[r-w-.0025,-h/2+.006],[r-w-.0025,h/2-.006]].reverse(),144),{p:[0,y,0]}),xf(lathe([[r-w+.003,-h/2-.0012],[r-.003,-h/2-.0012]],144),{p:[0,y,0]}));
    for(let k=0;k<3;k++){const a=k*2.0944+i*.55+.3,x=Math.cos(a)*(r-w/2),z=Math.sin(a)*(r-w/2);mt.push(cyl([x,y+h/2-.002,z],[x,y+h/2+.022,z],.0055,.004,12));const s=.17+i*.02;cb.push(cyl([x,y+.02,z],[Math.cos(a)*s,R.h-.028,Math.sin(a)*s],.0011,.0011,5,false))}
    cb.push(cyl([-(r-w),y+.012,0],[-.02,R.h-.03,.0],.0016,.0016,5,false))});
  mt.push(xf(lathe([[0,-.03],[.235,-.03],[.25,-.024],[.25,0],[0,0]],64),{p:[0,R.h,0]}));
  for(const[q,m,c]of[[mt,met,1],[df,dif,1],[cb,M({color:0x8a8272,rough:.35,metal:1}),0]]){const o=new THREE.Mesh(merge(q),m);o.castShadow=!!c;o.receiveShadow=true;g.add(o)}
  g.position.set(RINGS.x,0,RINGS.z);W.root.add(g);W.chandelier=g;W.thing({name:'chandelier',obj:g,kind:'light',target:'chandelier',sound:'metal',far:7});
}
