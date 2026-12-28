import * as THREE from 'three';
import { merge, tess } from './lib.js';
/** Registry shared by every builder. */
export class World{
  constructor(){this.root=new THREE.Group();this.baked=[];this.things=[];this.boxes=[];this.tri=[];this.walk=[];this.glass=[];this.exterior=new THREE.Group();this.exterior.name='exterior';this.updates=[]}
  /** static mesh, lit by baked irradiance per vertex */
  fix(name,geos,mat,o={}){let g=Array.isArray(geos)?merge(geos):geos;if(mat.defines&&'BAKED'in mat.defines&&!('FLOORGI'in mat.defines))g=tess(g,/wall|ceiling|slab|door$|mezzanine floor/.test(name)?.24:.6);const m=new THREE.Mesh(g,mat);m.name=name;m.castShadow=o.cast??true;m.receiveShadow=true;m.matrixAutoUpdate=false;
    m.userData={sound:o.sound||'stone',static:true,...o};if(mat.defines&&'BAKED'in mat.defines){this.baked.push(m)}if(o.occ!==false)m.userData.occ=true;this.root.add(m);return m}
  /** box collider for player (xz) and physics */
  box(x0,y0,z0,x1,y1,z1,o={}){this.boxes.push([x0,y0,z0,x1,y1,z1,o])}
  /** interactive thing */
  thing(t){this.things.push(t);t.obj.traverse(c=>{if(c.isMesh)c.userData.thing=t});return t}
}
