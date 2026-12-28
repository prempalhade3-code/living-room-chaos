// Shows pre-rendered Unreal pictures around you. Draws only when something moves, so the Mac stays cool.
const cv=document.querySelector('canvas'),tip=document.querySelector('#tip'),gl=cv.getContext('webgl2',{antialias:false,powerPreference:'low-power'});
const D=await(await fetch('spots.json')).json(),S=Object.fromEntries(D.spots.map(s=>[s.id,s])),F=['px','nx','py','ny','pz','nz'];
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}`));
gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform samplerCube A,B;uniform vec3 pa,pb,eye,lo,hi,X,Y,Z;uniform vec2 f;uniform float k;uniform vec4 rg[24];uniform int n;
// a box the size of the room gives the pictures depth while walking between two spots
vec3 dirTo(vec3 d,vec3 c){if(k<=0.)return d;vec3 i=1./(d+vec3(equal(d,vec3(0)))*1e-6),t=max((lo-eye)*i,(hi-eye)*i);return eye+d*min(min(t.x,t.y),t.z)-c;}
void main(){vec3 d=normalize(X*v.x*f.x+Y*v.y*f.y+Z);vec3 a=dirTo(d,pa),b=dirTo(d,pb);vec3 c=mix(texture(A,a*vec3(-1,1,1)).rgb,k>0.?texture(B,b*vec3(-1,1,1)).rgb:vec3(0),k);
 for(int i=0;i<n;i++){float t=(rg[i].y-eye.y)/d.y;if(t>0.){float r=length(eye.xz+d.xz*t-rg[i].xz),w=fwidth(r)+.004;float g=smoothstep(w,0.,abs(r-.17)-.012)*.75+smoothstep(.16,.0,r)*.10;c=mix(c,vec3(1.,.97,.9),g*rg[i].w);}}
 o=vec4(c,1);}`));
gl.linkProgram(P);gl.useProgram(P);const u=n=>gl.getUniformLocation(P,n),L={};for(const n of['A','B','pa','pb','eye','lo','hi','X','Y','Z','f','k','rg','n'])L[n]=u(n);gl.uniform1i(L.A,0);gl.uniform1i(L.B,1);gl.uniform3fv(L.lo,D.box[0]);gl.uniform3fv(L.hi,D.box[1]);
const cache=new Map();
function load(state,id){const key=state+'/'+id;if(cache.has(key)){const c=cache.get(key);cache.delete(key);cache.set(key,c);return c.p}
  const t=gl.createTexture(),e={t};e.p=Promise.all(F.map(async f=>{const r=await fetch(`pano/${state}/${id}_${f}.jpg`);if(!r.ok)throw Error('missing picture '+key);return createImageBitmap(await r.blob())})).then(im=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);
    im.forEach((b,i)=>{gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+(i<2?1-i:i),0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,b);b.close()});gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t});
  e.p.catch(()=>cache.delete(key));cache.set(key,e);while(cache.size>7){const k=[...cache.keys()].find(k=>k!==key&&!hold.has(k));if(!k)break;const x=cache.get(k);cache.delete(k);x.p.then(t=>gl.deleteTexture(t),()=>{})}return e.p}
const hold=new Set();let cur=D.start,state=D.states[0],yaw=D.yaw*Math.PI/180,pitch=D.pitch*Math.PI/180,vy=0,vp=0,fov=72,A,B,mv=null,eye=[...S[cur].p],dirty=true,busy=false;
const basis=()=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);return[[cy,0,-sy],[sy*sp,cp,cy*sp],[-sy*cp,sp,-cy*cp]]};
const ff=()=>{const t=Math.tan(fov*Math.PI/360),a=cv.width/cv.height;return a>1?[t*a,t]:[t*Math.max(a,.6),t*Math.max(a,.6)/a]};
const rings=()=>S[cur].links.map(id=>S[id]);
function draw(){const w=Math.round(innerWidth*Math.min(devicePixelRatio,2)),h=Math.round(innerHeight*Math.min(devicePixelRatio,2));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);const[X,Y,Z]=basis();
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,A.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_CUBE_MAP,mv?B.t:A.t);gl.uniform3fv(L.pa,A.p);gl.uniform3fv(L.pb,mv?B.p:A.p);gl.uniform3fv(L.eye,eye);gl.uniform3fv(L.X,X);gl.uniform3fv(L.Y,Y);gl.uniform3fv(L.Z,Z);gl.uniform2fv(L.f,ff());gl.uniform1f(L.k,mv?Math.max(mv.k,1e-4):0);
  const r=mv?[]:rings().flatMap(s=>[s.p[0],s.g,s.p[2],s.id===over?1:.55]);gl.uniform1i(L.n,r.length/4);if(r.length)gl.uniform4fv(L.rg,r);gl.drawArrays(gl.TRIANGLES,0,3)}
let last=0,over=null;function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000);last=t;if(!A)return;
  if(Math.abs(vy)+Math.abs(vp)>.002&&!dragging){yaw+=vy*dt;pitch=clampP(pitch+vp*dt);vy*=Math.exp(-dt*6);vp*=Math.exp(-dt*6);dirty=true}
  if(keys.size){yaw+=((keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0))*dt*1.3;pitch=clampP(pitch+((keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0))*dt);dirty=true}
  if(mv){mv.t+=dt/mv.d;const e=mv.t<1?mv.t*mv.t*(3-2*mv.t):1;eye=mv.a.map((x,i)=>x+(mv.b[i]-x)*e);mv.k=Math.min(1,Math.max(0,(e-.15)/.7));if(mv.t>=1){A=B;eye=[...A.p];mv=null;busy=false;hold.clear();hold.add(state+'/'+cur);near()}dirty=true}
  if(dirty){dirty=false;draw()}}
const clampP=x=>Math.max(-1.5,Math.min(1.5,x));const say=(s,ms=3500)=>{tip.textContent=s;tip.classList.remove('off');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>tip.classList.add('off'),ms)};
async function go(id,st=state){if(busy)return;busy=true;const slow=setTimeout(()=>say('One moment',0),500);try{const t=await load(st,id);clearTimeout(slow);if(!tip.classList.contains('off')&&tip.textContent==='One moment')tip.classList.add('off');hold.add(st+'/'+id);B={t,p:S[id].p};const a=[...eye],b=S[id].p,dist=Math.hypot(...a.map((x,i)=>x-b[i]));cur=id;state=st;mv={t:0,k:0,a,b,d:Math.max(.45,Math.min(1.5,.4+dist*.28))}}catch(e){clearTimeout(slow);busy=false;say('That picture could not be opened')}}
let nt;const near=()=>{clearTimeout(nt);nt=setTimeout(()=>rings().slice(0,3).forEach(s=>load(state,s.id).catch(()=>{})),400)};
const ray=e=>{const[X,Y,Z]=basis(),f=ff(),x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2,d=[0,1,2].map(i=>X[i]*x*f[0]+Y[i]*y*f[1]+Z[i]),l=Math.hypot(...d);return d.map(q=>q/l)};
const pick=e=>{const d=ray(e);let best=null,bd=1e9;for(const s of rings()){const t=(s.g-eye[1])/d[1];if(t>0){const r=Math.hypot(eye[0]+d[0]*t-s.p[0],eye[2]+d[2]*t-s.p[2]);if(r<.42&&t<bd){bd=t;best={go:s.id}}}}if(best)return best;for(const l of D.lamps||[]){const c=l.p.map((x,i)=>x-eye[i]),t=c[0]*d[0]+c[1]*d[1]+c[2]*d[2];if(t>0&&Math.hypot(...c.map((x,i)=>x-d[i]*t))<l.r)return{lamp:1}}return null};
const other=()=>D.states[(D.states.indexOf(state)+1)%D.states.length];
let dragging=false,mvd=0,lt=0;cv.onpointerdown=e=>{dragging=true;mvd=0;vy=vp=0;lt=e.timeStamp;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')};
cv.onpointermove=e=>{if(!dragging){const h=pick(e),o=h?.go||null;cv.classList.toggle('hit',!!h);if(o!==over){over=o;dirty=true}return}const f=ff(),a=e.movementX/innerWidth*2*Math.atan(f[0]),b=e.movementY/innerHeight*2*Math.atan(f[1]),dt=Math.max(.004,(e.timeStamp-lt)/1000);lt=e.timeStamp;mvd+=Math.abs(e.movementX)+Math.abs(e.movementY);yaw+=a;pitch=clampP(pitch+b);vy=vy*.6+a/dt*.4;vp=vp*.6+b/dt*.4;dirty=true};
cv.onpointerup=e=>{dragging=false;cv.classList.remove('drag');if(e.timeStamp-lt>80)vy=vp=0;if(mvd<6){const h=pick(e);if(h?.go)go(h.go);else if(h?.lamp&&D.states.length>1)go(cur,other())}};
cv.addEventListener('wheel',e=>{e.preventDefault();fov=Math.max(28,Math.min(90,fov+e.deltaY*.04));dirty=true},{passive:false});
const keys=new Set();const fwd=s=>{const[, ,Z]=basis();const h=Math.hypot(Z[0],Z[2]);let b=null,v=.55;for(const r of rings()){const x=r.p[0]-eye[0],z=r.p[2]-eye[2],l=Math.hypot(x,z);const c=s*(x*Z[0]+z*Z[2])/(l*h);if(c>v){v=c;b=r.id}}if(b)go(b)};
onkeydown=e=>{if(e.key.startsWith('Arrow')){keys.add(e.key);e.preventDefault()}else if(e.repeat)return;else if(e.key==='w'||e.key==='W')fwd(1);else if(e.key==='s'||e.key==='S')fwd(-1);else if((e.key==='l'||e.key==='L')&&D.states.length>1)go(cur,other())};onkeyup=e=>keys.delete(e.key);onblur=()=>keys.clear();onresize=()=>{dirty=true};
load(state,cur).then(t=>{A={t,p:S[cur].p};hold.add(state+'/'+cur);say('Drag to look. Click a ring to walk there. Click a lamp to switch it.',7000);near();requestAnimationFrame(tick)},()=>say('The pictures of the room are missing',0));
window.V={go,get state(){return{cur,state,yaw,pitch,busy}}};
