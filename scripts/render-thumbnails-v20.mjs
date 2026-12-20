import * as T from '../public/vendor/three/three.module.js';
import {industrialMesh} from '../src/ui/workbench/factory-models.js';
import {createObject} from '../src/modules/factory/index.js';
import {campusZones} from '../src/modules/factory/campus.js';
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
 const path=join(dir,'tris.bin'),data=triangles(g,campus);await writeFile(path,Buffer.from(data.buffer));
 execFileSync('python',['scripts/render-thumbnails-v20.py',path,out+file,campus?'campus':'model']);console.log(file,data.length/12,'triangles');
}
try{
 for(const id of ['filter','heat-exchanger','forklift','transformer'])await render(industrialMesh(T,createObject(id)),'factory/'+id+'.webp');
 for(const id of ['pump-skid','smart-valve','servo-motor']){
  const b=await readFile(out+'models/'+id+'.glb');const {gltf}=await parseModel(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),id+'.glb');
  await render(gltf.scene,'models/'+id+'.webp');
 }
 const meshIcon=new T.Group();const ico=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x5ca7b9}));meshIcon.add(ico);await render(meshIcon,'models/mesh-icon.webp');
 const f=templateModules('factory-campus-v2').factory,group=new T.Group();
 function box(w,h,d,x,y,z,c){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);group.add(m);}
 box(f.width,.2,f.depth,f.width/2,-.25,f.depth/2,0x354752);
 for(const z of campusZones(f))box(z.w,.06,z.d,z.x+z.w/2,-.08,z.z+z.d/2,z.color);
 for(const o of f.objects){const g=industrialMesh(T,o);g.position.set(o.x,0,o.z);g.rotation.y=-o.rotation*Math.PI/180;group.add(g);}
 await render(group,'campus-v2-preview.webp',true);
}finally{await rm(dir,{recursive:true,force:true});}
