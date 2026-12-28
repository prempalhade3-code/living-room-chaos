import * as THREE from 'three';
import { U, TEX } from './materials.js';
import { SUN, ROOM } from './layout.js';
import { V3 } from './lib.js';
const FS=(frag,uniforms)=>new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;\n'+frag});
const HF=THREE.HalfFloatType;
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export class Pipeline{
  constructor(renderer,scene,W){this.r=renderer;this.scene=scene;this.W=W;this.n=0;this.exposure=1;this.quality=1;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.BasicShadowMap;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.info.autoReset=false;
    // sun
    const d=V3(...SUN.dir).normalize(),s=this.sun=new THREE.DirectionalLight(0xffffff,1);s.color.setRGB(1,.915,.79);s.intensity=W.sunI=8.2;const c=V3(.2,3.2,5.2);s.position.copy(c).addScaledVector(d,-17);s.target.position.copy(c);s.castShadow=true;s.shadow.mapSize.set(4096,4096);
    const h=8.9;Object.assign(s.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:33});s.shadow.normalBias=.006;s.shadow.bias=-.00004;U.shSize.value=2*h;U.shDepth.value=32;scene.add(s,s.target);
    this.cube=new THREE.WebGLCubeRenderTarget(256,{type:HF,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});this.cc=new THREE.CubeCamera(.08,90,this.cube);this.cc.position.copy(U.bxPos.value);scene.add(this.cc);this.pm=new THREE.PMREMGenerator(renderer);
    this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.quad.frustumCulled=false;this.qs=new THREE.Scene();this.qs.add(this.quad);this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.rc=new THREE.PerspectiveCamera();this.rc.matrixAutoUpdate=false;this.rc.matrixWorldAutoUpdate=false;
    this.mAO=FS(`uniform sampler2D tD;uniform mat4 PI,P;uniform vec2 rs;uniform float fr;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
     // every position is taken at the centre of the depth pixel it was read from
     vec3 vp(vec2 u){vec2 z=vec2(textureSize(tD,0));ivec2 i=ivec2(clamp(floor(u*z+.01),vec2(0.),z-1.));vec2 c=(vec2(i)+.5)/z;vec4 q=PI*vec4(vec3(c,texelFetch(tD,i,0).r)*2.-1.,1.);return q.xyz/q.w;}
     void main(){float d=texelFetch(tD,ivec2(v*vec2(textureSize(tD,0))+.01),0).r;if(d>.99995){gl_FragColor=vec4(1.);return;}vec3 p=vp(v);vec2 e=1./rs;
      vec3 r=vp(v+vec2(e.x,0.))-p,l=p-vp(v-vec2(e.x,0.)),t=vp(v+vec2(0.,e.y))-p,b=p-vp(v-vec2(0.,e.y));vec3 dx=(abs(r.z)<abs(l.z)&&v.x<1.-e.x||v.x<e.x)?r:l,dy=(abs(t.z)<abs(b.z)&&v.y<1.-e.y||v.y<e.y)?t:b;vec3 n=normalize(cross(dx,dy));vec3 V=normalize(-p);
      float R=.42,a0=ign(gl_FragCoord.xy+5.588238*mod(fr,64.)),j=ign(gl_FragCoord.yx+vec2(17.,9.)+3.1*mod(fr,61.));float pr=min(R*P[1][1]*.5/max(-p.z,.1),.22);float occ=0.;
      for(int s=0;s<3;s++){float a=(float(s)+a0)*1.0471976;vec2 dir=vec2(cos(a),sin(a))*vec2(rs.y/rs.x,1.);
       vec3 sd=normalize(vec3(cos(a),sin(a),0.));vec3 od=sd-dot(sd,V)*V;vec3 ax=normalize(cross(sd,V));vec3 pn=n-ax*dot(n,ax);float ln=length(pn);float cn=clamp(dot(pn,V)/max(ln,1e-4),-1.,1.);float nn=sign(dot(od,pn))*acos(cn);
       vec2 hz=vec2(-1.);for(int k=0;k<2;k++){float sg=k==0?-1.:1.;float lo=cos(nn+sg*1.5708);float hh=lo;for(int i=0;i<5;i++){float q=(float(i)+j+.15)/5.;q*=q;vec3 w=vp(v+dir*sg*q*pr)-p;float L=length(w);float f=clamp(L*L/(R*R),0.,1.);f=f*f;hh=max(hh,mix(dot(w/max(L,1e-5),V)-.03,lo,f));}hz[k]=hh;}
       float h0=-acos(clamp(hz.x,-1.,1.)),h1=acos(clamp(hz.y,-1.,1.));h0=nn+max(h0-nn,-1.5708);h1=nn+min(h1-nn,1.5708);occ+=ln*.25*((cn+2.*h0*sin(nn)-cos(2.*h0-nn))+(cn+2.*h1*sin(nn)-cos(2.*h1-nn)));}
      gl_FragColor=vec4(clamp(occ/3.,0.,1.),-p.z,0.,1.);}`,{tD:{value:null},PI:{value:new THREE.Matrix4()},P:{value:new THREE.Matrix4()},rs:{value:new THREE.Vector2()},fr:U.uFrame});
    this.mC=FS(`uniform sampler2D tC,tA,tD;uniform mat4 PI;uniform vec2 rs;uniform float fr,dbg,aoK;float lz(vec2 u){float d=texture2D(tD,u).r;vec4 q=PI*vec4(0.,0.,d*2.-1.,1.);return -q.z/q.w;}
     void main(){vec3 c=texture2D(tC,v).rgb;c=min(max(c,vec3(0.)),vec3(40.));float z=lz(v);float s=0.,w=0.;for(int i=0;i<12;i++){float a=float(i)*2.39996+fr*1.7,r=sqrt((float(i)+.5)/12.)*4.2;vec4 q=texture2D(tA,v+vec2(cos(a),sin(a))*r/rs);float k=exp(-abs(q.g-z)*24./max(z*.4,.4))+1e-4;s+=q.r*k;w+=k;}float ao=z>40.?1.:s/w;
      float L=dot(c,vec3(.2126,.7152,.0722));float amt=mix(aoK,aoK*.4,smoothstep(.45,1.6,L));float A=mix(1.,ao,amt);vec3 al=c/(1.+L);vec3 A3=mix(vec3(A),pow(vec3(A),1./(1.+al*.9)),.7);gl_FragColor=vec4(dbg>.5?vec3(ao*.4):c*A3,1.);}`,{tC:{value:null},tA:{value:null},tD:{value:null},PI:{value:new THREE.Matrix4()},rs:{value:new THREE.Vector2()},fr:U.uFrame,dbg:{value:0},aoK:{value:.75}});
    this.mT=FS(`uniform sampler2D tC,tH,tD;uniform mat4 VPI,PVP;uniform vec2 rs;uniform float al,gm;vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 it(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),1e-3);}
     void main(){vec2 e=1./rs;vec3 m=vec3(0.),q=vec3(0.),c=tm(texture2D(tC,v).rgb);vec2 bo=vec2(0.);float bd=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y)*e;vec3 s=tm(texture2D(tC,v+o).rgb);m+=s;q+=s*s;float d=texture2D(tD,v+o).r;if(d<bd){bd=d;bo=o;}}
      m/=9.;q=sqrt(max(q/9.-m*m,0.));vec4 w=VPI*vec4(vec3(v+bo,bd)*2.-1.,1.);w/=w.w;vec4 h=PVP*w;vec2 u=h.xy/h.w*.5+.5-bo;float a=al;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))a=1.;
      // catmull-rom history
      vec2 sp=u*rs,t1=floor(sp-.5)+.5,f=sp-t1;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w12=w1+w2,o12=w2/w12;vec2 p0=(t1-1.)*e,p3=(t1+2.)*e,p12=(t1+o12)*e;
      vec3 H=(texture2D(tH,vec2(p12.x,p0.y)).rgb*w12.x*w0.y+texture2D(tH,vec2(p0.x,p12.y)).rgb*w0.x*w12.y+texture2D(tH,p12).rgb*w12.x*w12.y+texture2D(tH,vec2(p3.x,p12.y)).rgb*w3.x*w12.y+texture2D(tH,vec2(p12.x,p3.y)).rgb*w12.x*w3.y);H/=(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y);H=tm(max(H,0.));
      H=clamp(H,m-q*gm,m+q*gm);gl_FragColor=vec4(it(mix(H,c,a)),1.);}`,{tC:{value:null},tH:{value:null},tD:{value:null},VPI:{value:new THREE.Matrix4()},PVP:{value:new THREE.Matrix4()},rs:{value:new THREE.Vector2()},al:{value:.1},gm:{value:1.2}});
    this.mB=FS(`uniform sampler2D tC;uniform vec2 rs;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture2D(tC,v+(vec2(x,y)*2.-1.)/rs).rgb;s+=c/(1.+dot(c,vec3(.3))*.4);}gl_FragColor=vec4(s*.25,1.);}`,{tC:{value:null},rs:{value:new THREE.Vector2()}});
    this.mF=FS(`uniform sampler2D tC,tB;uniform vec2 rs,os;uniform float ex,fr,fade;
     vec3 cub(vec2 u){vec2 e=1./rs,sp=u*rs,t1=floor(sp-.5)+.5,f=sp-t1;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w12=w1+w2,o12=w2/w12;vec2 p0=(t1-1.)*e,p3=(t1+2.)*e,p12=(t1+o12)*e;
      vec3 H=texture2D(tC,vec2(p12.x,p0.y)).rgb*w12.x*w0.y+texture2D(tC,vec2(p0.x,p12.y)).rgb*w0.x*w12.y+texture2D(tC,p12).rgb*w12.x*w12.y+texture2D(tC,vec2(p3.x,p12.y)).rgb*w3.x*w12.y+texture2D(tC,vec2(p12.x,p3.y)).rgb*w12.x*w3.y;return H/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y);}
     vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
      c=A*max(c,1e-10);c=clamp((log2(c)+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
      float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.36));l=dot(c,vec3(.2126,.7152,.0722));c=l+1.10*(c-l);return clamp(B*c,0.,1.);}
     void main(){vec2 e=1./rs;vec3 c=max(cub(v),0.);vec3 n=texture2D(tC,v+vec2(0.,e.y)).rgb,s=texture2D(tC,v-vec2(0.,e.y)).rgb,w=texture2D(tC,v-vec2(e.x,0.)).rgb,q=texture2D(tC,v+vec2(e.x,0.)).rgb;vec3 mn=min(c,min(min(n,s),min(w,q))),mx=max(c,max(max(n,s),max(w,q)));c=clamp(c+(c*4.-n-s-w-q)*.16,mn,mx);
      vec3 b=(textureLod(tB,v,1.).rgb+textureLod(tB,v,2.5).rgb+textureLod(tB,v,4.).rgb)/3.;c=mix(c,b,.035);vec2 d=(v-.5)*vec2(rs.x/rs.y,1.);c*=1.-.16*dot(d,d);c=agx(c*ex*vec3(1.0,.995,.985));
      float g=fract(sin(dot(gl_FragCoord.xy+mod(fr,97.)*3.17,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.012;gl_FragColor=vec4(c*fade,1.);}`,{tC:{value:null},tB:{value:null},rs:{value:new THREE.Vector2()},os:{value:new THREE.Vector2()},ex:{value:7.5},fr:U.uFrame,fade:{value:1}});
    this.PVP=new THREE.Matrix4();this.lastCam=new THREE.Matrix4()}
  /** Two sets of buffers: 'move' while anything moves, 'still' at the screen's own sharpness. The picture so far is carried across. */
  size(w,h,slot='move'){w=Math.max(16,w|0);h=Math.max(16,h|0);if(this.slot===slot&&this.w===w&&this.h===h)return;const sets=this.sets=this.sets||{},K=['main','ao','comp','h0','h1','bl','refl'],prev=this.h0;let s=sets[slot],dead=null;
    if(!s||s.w!==w||s.h!==h){dead=s;const o={type:HF,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter},T=(a,b,q)=>new THREE.WebGLRenderTarget(a,b,q),mip={generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter};
      s=sets[slot]={w,h,main:T(w,h,{type:HF,samples:this.ms??0,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)}),ao:T(w>>1,h>>1,o),comp:T(w,h,o),h0:T(w,h,o),h1:T(w,h,o),bl:T(w>>2,h>>2,{...o,...mip}),refl:T(w>>1,h>>1,{type:HF,...mip,samples:0})}}
    for(const k of K)this[k]=s[k];this.slot=slot;this.w=w;this.h=h;if(prev&&this.valid){this.mK=this.mK||FS('uniform sampler2D tC;void main(){gl_FragColor=texture2D(tC,v);}',{tC:{value:null}});this.mK.uniforms.tC.value=prev.texture;this.pass(this.mK,this.h0);this.n=Math.min(this.n,slot==='still'?5:7)}else this.n=0;
    if(dead)for(const k of K){if(k==='main')dead.main.depthTexture?.dispose();dead[k].dispose()}U.reflTex.value=this.refl.texture}
  pass(m,t){this.quad.material=m;this.r.setRenderTarget(t);this.r.render(this.qs,this.qc)}
  shadows(){this.r.shadowMap.needsUpdate=true}
  probe(){const W=this.W,gl=W.glass.map(g=>[g,g.visible]);gl.forEach(g=>g[0].visible=false);U.reflOn.value=0;this.shadows();const hid=(this.probeHide||[]).map(o=>{const v=o.visible;o.visible=false;return[o,v]});
    this.cc.update(this.r,this.scene);const old=this.env;this.env=this.pm.fromCubemap(this.cube.texture);this.scene.environment=this.env.texture;for(const g of W.glass)if(g.material.uniforms?.envT){g.material.uniforms.envT.value=this.env.texture;g.material.uniforms.sm.value=TEX.smudge}
    old?.dispose();gl.forEach(g=>g[0].visible=g[1]);hid.forEach(([o,v])=>o.visible=v);this.n=Math.min(this.n,2)}
  mirror(cam){const c=this.rc,W=this.W;const S=new THREE.Matrix4().makeScale(1,-1,1);c.matrixWorld.copy(S).multiply(cam.matrixWorld).multiply(S);c.matrixWorldInverse.copy(c.matrixWorld).invert();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    U.reflMat.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);if(!W.noMirror){W.noMirror=[];W.root.traverse(m=>{if(m.isMesh&&m.visible&&/piping|gasket|outlet|cable|niche|hardware|^table|plinth|grille|downlight|trim/.test(m.name))W.noMirror.push(m)});for(const t of W.things)if(!/cushion|sofa|chair|curtain|ball|light|art|throw|rug/.test(t.kind))W.noMirror.push(t.obj)}const hide=[W.floor,W.rug,...W.glass,...W.noMirror],v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);U.reflOn.value=0;U.uCheap.value=1;this.r.setRenderTarget(this.refl);this.r.clear();this.r.render(this.scene,c);hide.forEach((o,i)=>o.visible=v[i]);U.reflOn.value=1;U.uCheap.value=0}
  frame(cam,{active=false,out=null,still=null}={}){const r=this.r,w=this.w,h=this.h;r.info.reset();U.uFrame.value=(U.uFrame.value+1)%4096;cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const moved=still===null?!cam.matrixWorld.elements.every((v,i)=>Math.abs(v-this.lastCam.elements[i])<1e-5):!still;this.lastCam.copy(cam.matrixWorld);this.n=moved?Math.min(this.n+1,8):active?Math.min(this.n+1,14):Math.min(this.n+1,95);if(!this.valid){this.n=0;this.valid=true}
    const base=cam.projectionMatrix.clone(),VP=new THREE.Matrix4().multiplyMatrices(base,cam.matrixWorldInverse),k=this.jx=((this.jx||0)+1)%96,jx=(halton(k+1,2)-.5)*2/w,jy=(halton(k+1,3)-.5)*2/h;
    cam.projectionMatrix.elements[8]+=jx;cam.projectionMatrix.elements[9]+=jy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    if(!this.lean||!moved&&!active||(this.mk=!this.mk)||this.n===0)this.mirror(cam);r.setRenderTarget(this.main);r.clear();r.render(this.scene,cam);
    const D=this.main.depthTexture,a=this.mAO.uniforms;a.tD.value=D;a.PI.value.copy(cam.projectionMatrixInverse);a.P.value.copy(cam.projectionMatrix);a.rs.value.set(w>>1,h>>1);this.pass(this.mAO,this.ao);
    const c=this.mC.uniforms;c.tC.value=this.main.texture;c.tA.value=this.ao.texture;c.tD.value=D;c.PI.value.copy(cam.projectionMatrixInverse);c.rs.value.set(w>>1,h>>1);this.pass(this.mC,this.comp);
    const t=this.mT.uniforms;t.tC.value=this.comp.texture;t.tH.value=this.h0.texture;t.tD.value=D;t.VPI.value.multiplyMatrices(base,cam.matrixWorldInverse).invert();t.PVP.value.copy(this.PVP);t.rs.value.set(w,h);t.al.value=this.n===0?1:1/(this.n+1);t.gm.value=moved?1.15:active?1.35:Math.min(1.6+this.n*.12,5);this.pass(this.mT,this.h1);this.PVP.copy(VP);
    this.mB.uniforms.tC.value=this.h1.texture;this.mB.uniforms.rs.value.set(w,h);this.pass(this.mB,this.bl);const f=this.mF.uniforms;f.tC.value=this.h1.texture;f.os.value.copy(this.r.getDrawingBufferSize(new THREE.Vector2()));f.tB.value=this.bl.texture;f.rs.value.set(w,h);this.pass(this.mF,out);[this.h0,this.h1]=[this.h1,this.h0];const S=this.sets[this.slot];S.h0=this.h0;S.h1=this.h1;cam.projectionMatrix.copy(base)}
}
