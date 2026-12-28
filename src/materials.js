import * as THREE from 'three';
import { SUN } from './layout.js';
// ------------------------------------------------------------------ shared state
const blank3D=new THREE.Data3DTexture(new Uint16Array(4*9).fill(0),1,1,9);blank3D.format=THREE.RGBAFormat;blank3D.type=THREE.HalfFloatType;blank3D.needsUpdate=true;
const dummy=new THREE.DataTexture(new Uint8Array([128,128,128,128]),1,1);dummy.needsUpdate=true;
export const U={ giVol:{value:blank3D},giMin:{value:new THREE.Vector3()},giSize:{value:new THREE.Vector3(1,1,1)},giNz:{value:1},giK:{value:new THREE.Vector4(0,0,0,0)}, // closed, lamp, chandelier, sconce
  giFloorA:{value:dummy},giFloorB:{value:dummy},giFloorRect:{value:new THREE.Vector4(0,0,1,1)},uBaked:{value:0},
  bxMin:{value:new THREE.Vector3(-4.36,0,0)},bxMax:{value:new THREE.Vector3(4.8,7.6,13.6)},bxPos:{value:new THREE.Vector3(.2,1.7,5)},envRef:{value:.8},
  uTime:{value:0},uFrame:{value:0},shSize:{value:18},shDepth:{value:30},sunL:{value:new THREE.Vector3(...SUN.dir).normalize()},sunC:{value:new THREE.Color(1,.93,.82)},
  reflTex:{value:dummy},reflMat:{value:new THREE.Matrix4()},reflOn:{value:0},uCheap:{value:0},reflRes:{value:new THREE.Vector2(1,1)} };
export const TEX={};
const NOISE=/*glsl*/`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const GIPARS=/*glsl*/`
precision highp sampler3D;
uniform sampler3D giVol;uniform vec3 giMin,giSize;uniform float giNz;uniform vec4 giK;
uniform sampler2D giFloorA,giFloorB;uniform vec4 giFloorRect;uniform float uBaked;
uniform vec3 bxMin,bxMax,bxPos;uniform float envRef,uTime,uFrame,shSize,shDepth;uniform vec3 sunL;uniform float uCheap;bool gSkip=false;
varying vec3 vWP,vWN,vOP,vON;
#ifdef BAKED
varying vec3 vGI,vGIL;
#endif
${NOISE}
vec4 giB(vec3 q,float b){return texture(giVol,vec3(q.xy,(b*giNz+clamp(q.z*giNz,.5,giNz-.5))/(9.*giNz)));}
const vec3 LAMPC=vec3(1.0,.66,.36),CHANC=vec3(1.0,.80,.58),SCONC=vec3(1.0,.74,.46);
struct Gi{vec4 r,g,b;};
Gi giFetch(vec3 P){vec3 q=clamp((P-giMin)/giSize,0.,1.);Gi g;g.r=giB(q,0.);g.g=giB(q,1.);g.b=giB(q,2.);
 if(giK.x>.001){g.r=mix(g.r,giB(q,3.),giK.x);g.g=mix(g.g,giB(q,4.),giK.x);g.b=mix(g.b,giB(q,5.),giK.x);}
 if(giK.y>.001){vec4 l=giB(q,6.)*giK.y;g.r+=l*LAMPC.r;g.g+=l*LAMPC.g;g.b+=l*LAMPC.b;}
 if(giK.z>.001){vec4 l=giB(q,7.)*giK.z;g.r+=l*CHANC.r;g.g+=l*CHANC.g;g.b+=l*CHANC.b;}
 if(giK.w>.001){vec4 l=giB(q,8.)*giK.w;g.r+=l*SCONC.r;g.g+=l*SCONC.g;g.b+=l*SCONC.b;}
 return g;}
vec3 giEval(Gi g,vec3 n){vec3 e0=vec3(g.r.x,g.g.x,g.b.x);vec3 e=e0+vec3(dot(g.r.yzw,n),dot(g.g.yzw,n),dot(g.b.yzw,n));return max(e,e0*.12);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 giBakedMix(vec3 d,vec3 l,vec3 P){ if(giK.x>.001){vec3 q=clamp((P-giMin)/giSize,0.,1.);
  vec3 o=vec3(giB(q,0.).x,giB(q,1.).x,giB(q,2.).x),c=vec3(giB(q,3.).x,giB(q,4.).x,giB(q,5.).x);d*=mix(vec3(1.),clamp(c/max(o,1e-3),0.,3.),giK.x);}
 return d+l.x*giK.y*LAMPC+l.y*giK.z*CHANC+l.z*giK.w*SCONC;}
float canopy(vec3 P){vec2 q=P.xz-sunL.xz/sunL.y*(P.y-9.);float n=vn(q*1.1+3.7)*.6+vn(q*2.7+uTime*.03)*.28+vn(q*7.)*.12;vec2 f=P.xz-sunL.xz/sunL.y*P.y;float k=smoothstep(3.25,3.55,f.x)*smoothstep(2.9,3.4,f.y)*(1.-smoothstep(5.5,6.1,f.y));return mix(.35,1.,smoothstep(.24,.40,n))*mix(1.,.55*smoothstep(.55,.68,vn(f*2.1+vec2(1.3,uTime*.02))),k);}
`;
const SHADOW=/*glsl*/`
float sunShadow(sampler2D m,vec2 sz,float I,float bias,float rad,vec4 sc){
 vec3 c=sc.xyz/sc.w;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;
 vec3 dx=dFdx(c),dy=dFdy(c);float det=dx.x*dy.y-dx.y*dy.x;vec2 gr=abs(det)>1e-12?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det:vec2(0.);gr=clamp(gr,-1.6*shSize/shDepth,1.6*shSize/shDepth);
 c.z+=bias;
 #ifdef SHADOW_PUSH
 c.z-=SHADOW_PUSH/shDepth;
 #endif
 if(gSkip)return 0.;if(uCheap>.5)return step(c.z-.0006,unpackRGBAToDepth(texture2D(m,c.xy)));
 float a0=ign(gl_FragCoord.xy+5.588238*mod(uFrame,64.))*6.2831853;float sr=.10/shSize;float z=0.,n=0.;
 for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*sr,a=a0+float(i)*2.3999632;vec2 o=vec2(cos(a),sin(a))*r;float d=unpackRGBAToDepth(texture2D(m,c.xy+o));if(d<c.z+min(dot(o,gr),0.)-.0006){z+=d;n++;}}
 if(n<.5)return 1.;if(n>7.5&&c.z-z/n>.9/shDepth)return 0.;z/=n;float pen=clamp((c.z-z)*shDepth*.0125,.0055,.10)/shSize;float s=0.;
 for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*pen,a=a0+1.7+float(i)*2.3999632;vec2 o=vec2(cos(a),sin(a))*r;s+=step(c.z+dot(o,gr)-.00012,unpackRGBAToDepth(texture2D(m,c.xy+o)));}
 return s/10.;}
`;
const DETAIL=/*glsl*/`
uniform sampler2D dTex;uniform float dScale,dNrm,dAlb,dRough,fuzz;
vec4 gDet;vec3 gOn;
void detailTri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;p*=dScale;
 vec4 a=texture2D(dTex,p.zy),b=texture2D(dTex,p.xz),c=texture2D(dTex,p.xy);gDet=a*w.x+b*w.y+c*w.z;
 vec3 na=vec3(0.,(a.g-.5),(a.r-.5)),nb=vec3((b.r-.5),0.,(b.g-.5)),nc=vec3((c.r-.5),(c.g-.5),0.);gOn=normalize(n+(na*w.x+nb*w.y+nc*w.z)*2.*dNrm);}
`;
let uid=0;
/** Physically based material running on the baked light field. Snippets: vert (after transform), frag (albedo stage), rough_, emis. */
export function M(o={}){
  const P=o.phys?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
  const m=new P({color:o.color??0xffffff,roughness:o.rough??.8,metalness:o.metal??0,map:o.map||null,side:o.side??THREE.FrontSide,...(o.phys||{})});
  if(o.gain)m.color.setRGB(...o.gain);
  if(o.emissive){m.emissive=new THREE.Color(o.emissive);m.emissiveIntensity=o.emI??1}
  m.defines={...(m.defines||{}),USE_UV:'',...(o.baked?{BAKED:''}:{}),...(o.tri?{TRI:''}:{}),...(o.defs||{})};
  m.userData={albedo:new THREE.Color(o.bakeColor??o.color??0xffffff),opts:o};
  const own={dTex:{value:dummy},dScale:{value:o.scale??1},dNrm:{value:o.nrm??1},dAlb:{value:o.alb??1},dRough:{value:o.ro??0},fuzz:{value:o.fuzz??0},...(o.uniforms||{})};
  m.userData.own=own;m.userData.tex=o.tex;const key='M'+(o.key||uid++)+JSON.stringify(m.defines);
  m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=s=>{ if(o.tex&&TEX[o.tex])own.dTex.value=TEX[o.tex];
    Object.assign(s.uniforms,U,own);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP,vWN,vOP,vON;
uniform float uTime;
#ifdef BAKED
attribute vec3 aGI,aGIL;varying vec3 vGI,vGIL;
#endif
${o.vpars||''}`)
     .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${o.vnorm||''}`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>\nvOP=position;vON=normal;${o.vert||''}`)
     .replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wp_=vec4(transformed,1.);vec3 wn_=objectNormal;
 #ifdef USE_INSTANCING
 wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
 #endif
 vWP=(modelMatrix*wp_).xyz;vWN=normalize(mat3(modelMatrix)*wn_);
 #ifdef BAKED
 vGI=aGI;vGIL=aGIL;
 #endif`);
    let f=s.fragmentShader;
    f=f.replace('#include <common>','#include <common>\n#define GI_ON\n'+GIPARS+DETAIL+'uniform mat3 normalMatrix;\n'+(o.fpars||''));
    f=f.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n'+SHADOW+'\n#endif');
    f=f.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 op=vOP,on=normalize(vON);float fs=gl_FrontFacing?1.:-1.;float ro_=1.;vec3 em_=vec3(0.);gDet=vec4(.5);gOn=on;
 ${o.tex?(o.tri?'detailTri(op,on);':'gDet=texture2D(dTex,(vUv+vec2('+(o.off||'0.')+'))*dScale);'):''}
 ${o.tex?'diffuseColor.rgb*=1.+(gDet.b-.5)*2.*dAlb;':''}
 ${o.frag||''}`);
    f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor*ro_+(gDet.a-.5)*dRough,.03,1.);${o.metalCode||''}`);
    f=f.replace('#include <normal_fragment_maps>',o.tex?(o.tri?'normal=normalize(normalMatrix*gOn)*(gl_FrontFacing||'+(o.side===THREE.DoubleSide?'false':'true')+'?1.:-1.);':`{
 vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float dd=max(dot(T,T),dot(B,B));float sc=dd==0.?0.:faceDirection*inversesqrt(dd);
 vec2 nn=(gDet.rg-.5)*2.*dNrm;normal=normalize(normal+(T*sc*nn.x+B*sc*nn.y));}`)+(o.nfrag||''):(o.nfrag||''));
    // sun: penumbra-correct shadow + dappled canopy
    f=f.replace('#include <lights_fragment_begin>','\n#if NUM_DIR_LIGHTS>0\n gSkip=dot(normal,directionalLights[0].direction)<=0.;\n#endif\n'+THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ]','canopy(vWP)*sunShadow( directionalShadowMap[ i ]')+`
 ${o.sunCode||''}`);
    f=f.replace('#include <lights_fragment_maps>',`
 vec3 wN=inverseTransformDirection(normal,viewMatrix);vec3 wG=normalize(vWN)*fs;
 #ifdef FLOORGI
  vec2 fq=(vWP.xz-giFloorRect.xy)/giFloorRect.zw;vec3 E;{vec3 d=texture2D(giFloorA,fq).rgb,l=texture2D(giFloorB,fq).rgb;E=giBakedMix(d,l,vWP+vec3(0,.12,0));}
  if(uBaked<.5)E=vec3(.8);
 #else
  Gi gi=giFetch(vWP+wG*GI_OFF);vec3 E=giEval(gi,wN);
  #ifdef BAKED
  if(uBaked>.5){vec3 b=giBakedMix(vGI,vGIL,vWP+wG*.1);
#ifdef TRI
E=b;}
#else
E=b*clamp(lum(E)/max(lum(giEval(gi,wG)),1e-3),.55,1.7);}
#endif

  #endif
 #endif
 irradiance+=E;
 ${o.irr||''}
 { vec3 wV=normalize(cameraPosition-vWP);vec3 R=reflect(-wV,wN);R=normalize(mix(R,wN,material.roughness*material.roughness));
  vec3 iv=1./(R+vec3(equal(R,vec3(0.)))*1e-5);vec3 t2=max((bxMin-vWP)*iv,(bxMax-vWP)*iv);float t=max(min(min(t2.x,t2.y),t2.z),0.);vec3 Rb=normalize(vWP+R*t-bxPos);
  #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
  float occ=clamp(lum(E)/envRef,.06,1.25);
  radiance+=textureCubeUV(envMap,Rb,material.roughness).rgb*mix(occ,1.,.25*(1.-material.roughness));
  #ifdef USE_CLEARCOAT
  vec3 Rc=reflect(-wV,wG);vec3 ic=1./(Rc+1e-5);vec3 tc=max((bxMin-vWP)*ic,(bxMax-vWP)*ic);clearcoatRadiance+=textureCubeUV(envMap,normalize(vWP+Rc*max(min(min(tc.x,tc.y),tc.z),0.)-bxPos),material.clearcoatRoughness).rgb*mix(occ,1.,.3);
  #endif
  #endif
  if(fuzz>0.){float nv=clamp(dot(wN,wV),0.,1.);reflectedLight.indirectDiffuse+=E*RECIPROCAL_PI*diffuseColor.rgb*fuzz*pow(1.-nv,3.);}
 }
 ${o.spec||''}`);
    f=f.replace('#include <opaque_fragment>',`outgoingLight+=em_;${o.out||''}\n#include <opaque_fragment>`);
    if(!m.defines.GI_OFF)f='#define GI_OFF .10\n'+f;
    s.fragmentShader=f;m.userData.shader=s};
  return m}

// ------------------------------------------------------------------ GPU-generated, tileable detail textures
const GENLIB=/*glsl*/`
float h1(vec2 p,vec2 per){p=mod(p,per);vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 u,vec2 per){vec2 p=u*per,i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i,per),h1(i+vec2(1,0),per),f.x),mix(h1(i+vec2(0,1),per),h1(i+vec2(1,1),per),f.x),f.y);}
float fb(vec2 u,vec2 per){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*pn(u,per);per*=2.;a*=.5;}return s;}
vec3 wor(vec2 u,vec2 per){vec2 p=u*per,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=g+vec2(h1(i+g,per),h1(i+g+37.,per))-f;float d=length(c);if(d<a){b=a;a=d;id=h1(i+g+11.,per);}else if(d<b)b=d;}return vec3(a,b,id);}
`;
const GEN={ // vec3 H(u): height, albedo(.5 neutral), rough(.5 neutral)
 linen:[1024,2.2,`vec3 H(vec2 u){vec2 q=u*128.;q+=(vec2(fb(u+.2,vec2(9)),fb(u+.7,vec2(9)))-.5)*1.1;vec2 c=floor(q),f=fract(q)-.5;float o=mod(c.x+c.y,2.);
  float wa=cos(f.x*3.1416)*(.62+.38*(o>.5?cos(f.y*3.1416):.25)),we=cos(f.y*3.1416)*(.62+.38*(o<.5?cos(f.x*3.1416):.25));float h=max(wa,we);
  float t=wa>we?pn(vec2(u.x,u.y),vec2(128,14)):pn(vec2(u.x,u.y)+.3,vec2(14,128));float fib=pn(u,vec2(620));
  return vec3(h*.8+t*.45+fib*.18,.40+.13*t+.09*h+.05*fib-.02,.5);}`],
 boucle:[1024,3.2,`vec3 H(vec2 u){vec2 w=u+(vec2(pn(u,vec2(40)),pn(u+.4,vec2(40)))-.5)*.022;vec3 a=wor(w,vec2(46)),b=wor(w+.37,vec2(71));
  float ra=1.-smoothstep(.0,.5,abs(a.x-.30)),rb=1.-smoothstep(.0,.5,abs(b.x-.3));float h=max(ra*(.7+.3*a.z),rb*.8);h=h*.8+.25*pn(u,vec2(420));return vec3(h,.35+.17*h+.05*a.z,.5);}`],
 knit:[1024,4.6,`vec3 H(vec2 u){vec2 n=vec2(26.,40.);u.y+=(pn(u,vec2(7))-.5)*.008;vec2 q=u*n;float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 c=vec2(floor(q.x),row),f=fract(q)-.5;
  f+= (vec2(h1(c,n),h1(c+9.,n))-.5)*.16;float d=length(f*vec2(.92,1.12));float h=sqrt(max(0.,1.-d*d*3.6));float ply=.5+.5*sin((f.x*1.4+f.y)*21.);
  float g=h1(c+3.,n);float fz=pn(u,vec2(500));return vec3(h*.95+ply*.12*h+fz*.12,.16+.34*h+.05*g+.05*fz-(1.-h)*.06,.5);}`],
 jersey:[1024,1.2,`vec3 H(vec2 u){vec2 q=u*vec2(150.,170.);float cx=floor(q.x);vec2 f=vec2(fract(q.x)-.5,fract(q.y+abs(fract(q.x)-.5)*1.1)-.5);float h=1.-min(1.,length(f*vec2(1.5,1.))*1.7);return vec3(h+.3*pn(u,vec2(400)),.45+.08*h,.5);}`],
 rug:[1024,2.0,`vec3 H(vec2 u){vec2 w=u+(vec2(fb(u,vec2(5)),fb(u+.5,vec2(5)))-.5)*.10;float a=fb(w,vec2(7,5)),b=fb(w+.3,vec2(24,17));float tuft=pn(w,vec2(260)),f2=pn(w,vec2(480,300));float row=.5+.5*sin(u.x*6.28318*150.);
  float brush=smoothstep(.35,.65,a*.65+b*.35);return vec3(tuft*.7+f2*.5+row*.10+b*1.2,.33+brush*.24+.09*(tuft-.5)+.06*f2,.5+.2*(brush-.5));}`],
 plaster:[1024,.9,`vec3 H(vec2 u){float a=fb(u,vec2(20)),b=pn(u,vec2(300));return vec3(a*1.4+b*.2,.5+.03*(fb(u+.4,vec2(3))-.5),.5+.25*(a-.5));}`],
 leather:[1024,1.8,`vec3 H(vec2 u){vec2 w=u+(vec2(pn(u,vec2(30)),pn(u+.3,vec2(30)))-.5)*.02;vec3 a=wor(w,vec2(110));float e=smoothstep(.0,.22,a.y-a.x);return vec3(e*.8+.3*a.z,.44+.06*e+.10*(fb(u,vec2(4))-.5),.5-.2*(e-.5)+.2*(fb(u,vec2(12))-.5));}`],
 wood:[1024,1.1,`vec3 H(vec2 u){float wv=(fb(u+.13,vec2(2,3))-.5)*.10;float v=u.y+wv;float ring=fb(vec2(u.x,v),vec2(1,34));float r2=.5+.5*sin(6.28318*(v*11.+fb(u,vec2(2,4))*2.6));float pore=smoothstep(.66,.8,pn(vec2(u.x,v+.2),vec2(20,420)));float fine=pn(vec2(u.x,v),vec2(6,300));
  return vec3(.7-pore*.8+fine*.2,.30+.22*ring+.13*r2+.10*fine-.13*pore,.5+.3*pore+.15*(ring-.5));}`],
 marble:[2048,.25,`float rdg(float n,float p){return pow(clamp(1.-abs(2.*n-1.)*1.9,0.,1.),p);}
  vec3 H(vec2 u){vec2 s=vec2(u.x+u.y,u.y);vec2 w=s+(vec2(fb(s+.13,vec2(2,3)),fb(s+.57,vec2(3,2)))-.5)*.34+(vec2(fb(s+.31,vec2(9)),fb(s+.77,vec2(9)))-.5)*.020;
  float cl=fb(w+.2,vec2(2,3)),cl2=fb(w*1.+.6,vec2(5,6));float gate=smoothstep(.36,.56,fb(s+.42,vec2(2,2))),g2=smoothstep(.40,.56,fb(s+.83,vec2(3,4)));
  float n1=fb(w,vec2(2,4)),n2=fb(w+.37,vec2(4,7)),n3=fb(w+.71,vec2(9,13));float wd=fb(s+.5,vec2(6));
  float main=rdg(n1,mix(40.,110.,wd))*mix(.25,1.,gate),halo=rdg(n1,5.)*gate,sec=rdg(n2,mix(34.,90.,wd))*g2,hair=rdg(n3,110.)*gate*g2;
  float k=.05+.20*smoothstep(.42,.70,cl)+.07*(cl2-.5)+.12*halo+.50*main+.40*sec+.30*hair+.035*(fb(u,vec2(60))-.5);return vec3(.5,clamp(k,0.,1.),.5+.35*(cl-.5)+.18*(main-.2));}`],
 floor:[2048,.22,`vec3 H(vec2 u){vec2 w=u+(vec2(fb(u,vec2(3)),fb(u+.4,vec2(3)))-.5)*.28;float a=fb(w,vec2(5)),r=abs(fb(w+.31,vec2(4))-.5)*2.;float vein=pow(1.-clamp(r*3.2,0.,1.),5.);float cl=smoothstep(.35,.7,a);
  return vec3(fb(u,vec2(30))*.3,.22+.35*cl+.22*vein*smoothstep(.45,.6,fb(u+.8,vec2(4)))+.06*(pn(u,vec2(700))-.5),.5+.35*(fb(u,vec2(9))-.5)+.1*(pn(u,vec2(200))-.5));}`],
 brushed:[1024,.8,`vec3 H(vec2 u){float s=pn(u,vec2(3,700))*.6+pn(u+.2,vec2(9,420))*.4;float sc=smoothstep(.86,.95,pn(u,vec2(14,260)));return vec3(s*.6-sc*.4,.47+.06*s,.5+.35*(s-.5)+.25*(fb(u,vec2(5))-.5));}`],
 smudge:[1024,.3,`vec3 H(vec2 u){float a=smoothstep(.52,.75,fb(u,vec2(4,3))),st=pn(u+.02*fb(u,vec2(5)),vec2(6,90));float p=0.;for(int i=0;i<7;i++){float k=float(i);vec2 c=vec2(h1(vec2(k,3.),vec2(99)),h1(vec2(k,8.),vec2(99)));vec2 d=(u-c)*vec2(1.25,1.);float r=length(d);float an=k*1.7;float rid=.5+.5*sin(length(d+vec2(.006,.01))*3100.+3.*sin(atan(d.y,d.x)*2.+an));p=max(p,smoothstep(.013,.009,r)*rid*.9);}
  float dust=smoothstep(.90,.96,pn(u,vec2(300)))*.25;return vec3(0.,p,a*.5*st+dust);}`],
};
export function buildTextures(renderer){
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geo=new THREE.PlaneGeometry(2,2),sc=new THREE.Scene(),mesh=new THREE.Mesh(geo);sc.add(mesh);
  const an=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  for(const k in GEN){const[size,st,src]=GEN[k];const rt=new THREE.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:an,depthBuffer:false});
    mesh.material=new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 v;${GENLIB}${src}
     void main(){float e=1./${size}.;vec3 c=H(v);float x=H(v+vec2(e,0.)).x-H(v-vec2(e,0.)).x,y=H(v+vec2(0.,e)).x-H(v-vec2(0.,e)).x;vec3 n=normalize(vec3(-vec2(x,y)*${st.toFixed(2)},1.));gl_FragColor=vec4(n.xy*.5+.5,c.y,c.z);}`,depthTest:false});
    renderer.setRenderTarget(rt);renderer.render(sc,cam);mesh.material.dispose();TEX[k]=rt.texture}
  renderer.setRenderTarget(null)}

// ------------------------------------------------------------------ glass
/** Thin glazing: only its reflection is drawn, over whatever is behind. */
export function glassMat({tint=[.90,.96,.93],alpha=.0,smudge=.5,strength=.8,scale=.6,edge=0}={}){
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,premultipliedAlpha:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    uniforms:{...U,envT:{value:null},sm:{value:null},tint:{value:new THREE.Vector3(...tint)},P:{value:new THREE.Vector4(alpha,smudge,strength,scale)},edge:{value:edge},pulse:{value:new THREE.Vector4(0,0,0,0)}},
    defines:{ENVMAP_TYPE_CUBE_UV:'',CUBEUV_TEXEL_WIDTH:'0.0013020833333333333',CUBEUV_TEXEL_HEIGHT:'0.0009765625',CUBEUV_MAX_MIP:'8.0'},
    vertexShader:`varying vec3 w,n;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`precision highp float;varying vec3 w,n;varying vec2 u;uniform sampler2D envT,sm;uniform vec3 tint,bxMin,bxMax,bxPos,sunL;uniform vec4 P,pulse;uniform float edge,uTime;
     #include <common>
     #define envMap envT
     #include <cube_uv_reflection_fragment>
     void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);vec3 iv=1./(R+1e-5);vec3 t2=max((bxMin-w)*iv,(bxMax-w)*iv);float t=max(min(min(t2.x,t2.y),t2.z),0.);
      float nv=clamp(dot(N,V),0.,1.);float F=.04+.96*pow(1.-nv,5.);F=2.*F/(1.+F);vec2 q=abs(N.y)>.6?w.xz:(abs(N.x)>.6?w.zy:w.xy);vec4 s=texture2D(sm,q*P.w);
      vec3 rc=textureCubeUV(envT,normalize(w+R*t-bxPos),.02+.16*s.a*P.y).rgb;rc=rc/(1.+lum3(rc)*.9);
      float hz=(s.a*.05+s.b*.10)*P.y;float pd=length(w-pulse.xyz);hz+=pulse.w*.12*exp(-pd*pd*5000.);
      vec3 col=rc*F*P.z+rc*hz*.6;float a=clamp(F*P.z+hz*.35+P.x,0.,1.);col+=tint*P.x*lum3(rc);gl_FragColor=vec4(col+edge*tint*.15*lum3(rc),a);}`.replace('void main(){vec3 V','float lum3(vec3 c){return dot(c,vec3(.33));}\nvoid main(){vec3 V')})}
