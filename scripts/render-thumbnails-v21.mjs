import * as T from '../public/vendor/three/three.module.js';
import {industrialMesh} from '../src/ui/workbench/factory-models.js';
import {createObject} from '../src/modules/factory/index.js';
import {CONSTRUCTION_TYPES} from '../src/modules/factory/construction.js';
import {templateModules} from '../src/core/templates.js';
import {parseModel} from '../src/modules/models/render.js';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const dir=await mkdtemp(join(tmpdir(),'il-render-'));
const out=new URL('../public/',import.meta.url).pathname;
const vert=new T.Vector3(),size=new T.Vector3();
function triangles(g,campus=false){
 g.updateMatrixWorld(true);const res=[];
 g.traverse(n=>{
  if(!n.isMesh||!n.geometry||n.isInstancedMesh)return;
  for(let p=n;p;p=p.parent)if(!p.visible)return;
  const geo=n.geometry,attr=geo.attributes.position,idx=geo.index;if(!attr)return;
  if(campus){geo.computeBoundingBox();geo.boundingBox.getSize(size);size.multiply(n.getWorldScale(new T.Vector3()));if(Math.max(size.x,size.y,size.z)<.18)return;}
  const mat=Array.isArray(n.material)?n.material[0]:n.material;if(!mat?.color||mat.opacity<.25)return;
  const hex=mat.color.getHex(),rgb=[(hex>>16)&255,(hex>>8)&255,hex&255];
  for(let i=0;i<(idx?idx.count:attr.count)-2;i+=3){for(let j=0;j<3;j++){vert.fromBufferAttribute(attr,idx?idx.getX(i+j):i+j).applyMatrix4(n.matrixWorld);res.push(vert.x,vert.y,vert.z);}res.push(...rgb);}
 });return new Float32Array(res);
}
async function render(g,file,campus=false){
 const path=join(dir,'tris.bin'),data=triangles(g,false);await writeFile(path,Buffer.from(data.buffer));
 execFileSync('python',['scripts/render-thumbnails-v20.py',path,out+file,campus?'cell':'model']);console.log(file,data.length/12,'triangles');
}
try{
 for(const id of Object.keys(CONSTRUCTION_TYPES))await render(industrialMesh(T,createObject(id)),'factory/'+id+'.webp');
 const f=templateModules('factory-actuation').factory,group=new T.Group();
 function box(w,h,d,x,y,z,c){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);group.add(m);}
 box(f.width,.2,f.depth,f.width/2,-.25,f.depth/2,0x354752);
 for(const o of f.objects){const g=industrialMesh(T,o);g.position.set(o.x,0,o.z);g.rotation.y=-o.rotation*Math.PI/180;group.add(g);}
 for(const c of f.actuation){const pts=[c.source,c.regulator,c.valve,c.cylinder].filter(Boolean).map(id=>f.objects.find(o=>o.id===id));for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const start=new T.Vector3(a.x,.24,a.z),end=new T.Vector3(b.x,.24,b.z),delta=end.clone().sub(start);const m=new T.Mesh(new T.CylinderGeometry(.035,.035,delta.length(),12),new T.MeshStandardMaterial({color:c.kind==='pneumatic'?0x409db7:0xc79542}));m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());group.add(m);}}
 await render(group,'actuation-preview.webp',true);
}finally{await rm(dir,{recursive:true,force:true});}
