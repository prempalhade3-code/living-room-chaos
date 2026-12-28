import * as THREE from 'three';
import { U, buildTextures } from './materials.js';
import { World } from './world.js';
import { PHOTO, ROOM } from './layout.js';
import { buildArchitecture } from './architecture.js';
import { buildCurtains } from './curtains.js';
import { buildExterior } from './exterior.js';
import { buildSofas, buildChair, buildTable, buildSmallFurniture } from './furniture.js';
import { buildCushions, buildThrows, buildObjects } from './decor.js';
import { Pipeline } from './render.js';
import { applyBake } from './bake.js';
import { start } from './play.js';
const Q=new URLSearchParams(location.search),btn=document.getElementById('go'),gate=document.getElementById('gate'),canvas=document.getElementById('c');
const step=async(t,f)=>{btn.textContent=t;await new Promise(r=>setTimeout(r));const a=performance.now();const v=await f();console.log(t,(performance.now()-a).toFixed(0)+'ms');return v};
const fail=e=>{console.error(e);btn.textContent='This room needs WebGL 2 with hardware acceleration';window.ERR=String(e.stack||e)};
async function boot(){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('dev')});renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.setPixelRatio(1);
  const scene=new THREE.Scene(),W=new World();scene.add(W.root);
  await step('Preparing materials',()=>buildTextures(renderer));
  await step('Raising the walls',()=>buildArchitecture(W));
  await step('Planting the garden',()=>buildExterior(W));
  await step('Upholstering the sofas',()=>{buildSofas(W);buildChair(W)});
  await step('Placing the furniture',()=>{buildTable(W);buildSmallFurniture(W);buildCurtains(W)});
  await step('Laying out the objects',()=>{buildThrows(W);buildCushions(W);buildObjects(W)});
  const pipe=new Pipeline(renderer,scene,W);W.pipe=pipe;W.scene=scene;W.renderer=renderer;Object.assign(window,{W,THREE,U,pipe,renderer});
  const cam=new THREE.PerspectiveCamera(PHOTO.fov,1,.045,120);W.cam=cam;
  await step('Letting the light in',async()=>{ if(Q.has('nobake')){for(const m of W.baked){const c=m.geometry.attributes.position.count;m.geometry.setAttribute('aGI',new THREE.BufferAttribute(new Float32Array(c*3).fill(.8),3));m.geometry.setAttribute('aGIL',new THREE.BufferAttribute(new Float32Array(c*3),3))}return}
    const b=window.BAKE_DATA?window.BAKE_DATA():await(await fetch('./data/bake.bin')).arrayBuffer();applyBake(b,W,U)});
  for(const t of W.things)if(t.breaks)t.obj.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.material.side=THREE.DoubleSide}); // pieces show their inside
  await step('Opening the curtains',async()=>{pipe.size(640,400);pipe.probe();pipe.probe()});
  window.bake=async(o={})=>{const{bake}=await import('./bake.js');return bake(renderer,W,o,s=>{window.BSTAT=s})};
  // development capture: renders n accumulated frames off the animation loop and posts a PNG
  window.shoot=async({pos,look,yaw,pitch,fov=60,w=1280,h=800,n=40,name='s',photo=false,q=.92}={})=>{W.pause=true;const c=new THREE.PerspectiveCamera(fov,w/h,.045,120);if(photo){c.position.set(...PHOTO.pos);c.rotation.set(PHOTO.pitch,PHOTO.yaw,0,'YXZ');c.fov=PHOTO.fov}else{c.position.set(...pos);if(look)c.lookAt(...look);else c.rotation.set(pitch,yaw,0,'YXZ')}
    renderer.setSize(w,h,false);pipe.size(w,h);pipe.valid=false;pipe.shadows();for(let i=0;i<n;i++){pipe.frame(c,{still:i>0})}const b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));await fetch('/shot/'+name+'.jpg',{method:'POST',body:b});W.pause=false;return{name,tris:renderer.info.render.triangles,calls:renderer.info.render.calls}};
  start(W,{gate,btn,canvas,Q});window.READY=true}
boot().catch(fail);
