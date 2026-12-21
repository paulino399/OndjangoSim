import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {templateModules} from '../src/core/templates.js';
import {createProject,validateProject} from '../src/core/project.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {FACTORY_TYPES,createObject,validateFactory,factoryOwnedInputs,factoryInputs,newFactory,initFactory,stepFactory} from '../src/modules/factory/index.js';
import {campusZones} from '../src/modules/factory/campus.js';
import {V2_INPUTS} from '../src/modules/factory/campus-v2.js';
import {BUILTIN_MODELS,inspectModel,validateAssetRef} from '../src/modules/models/format.js';
import {parseModel,fitModel,disposeModel} from '../src/modules/models/render.js';
import * as T from '../public/vendor/three/three.module.js';

const plant=()=>{const m=templateModules('factory-campus-v2'),p=initPlant(m);return {m,p,s:p.factory,c:p.factory.campus,v:p.factory.campus.v2};};
const scan=(m,p,n,inputs={})=>{for(let i=0;i<n;i++)stepPlant(m,p,inputs,100);};
const start=(m,p)=>{scan(m,p,1,{'I2.0':true,'I2.1':false});scan(m,p,1,{'I2.0':false,'I2.1':false});};
const sum=(s,keys)=>keys.reduce((a,k)=>a+s.levels['campus-'+k],0);
const food=['water','syrup','mix','buffer','waterRaw','waterWaste'],diesel=['rawDiesel','cleanDiesel','wasteDiesel','loadDiesel'],cip=['cipFeed','cipReturn'];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);

test('V2.0 · campus integrado, projeto PLC e HMI válidos',()=>{
 const {m}=plant(),p=createProject({name:'IL-2000',type:'plc'});p.modules=m;
 assert.equal(validateProject(p),true);assert.equal(validateSimulation(m).valid,true);
 assert.equal(m.factory.objects.length,113);assert.equal(m.factory.width*m.factory.depth,3456);assert.equal(campusZones(m.factory).length,10);
 assert.equal(m.factory.fluidLinks.length,8);assert.equal(m.factory.objects.filter(o=>o.type==='tank').length,12);
 assert.equal(m.plc.variables.length,103);assert.equal(m.hmi.widgets.length,43);assert.ok(Object.keys(FACTORY_TYPES).length>=39);
 assert.ok(V2_INPUTS.every(([a])=>factoryOwnedInputs(m.factory).includes(a)));
});

test('V2.0 · 320s de produção conservam os fluidos e contabilizam materiais e receção',()=>{
 const {m,p,s,c,v}=plant(),f0=sum(s,food),d0=sum(s,diesel),cip0=sum(s,cip);
 start(m,p);scan(m,p,3200);
 assert.ok(s.produced>700);assert.ok(s.packedBottles>650);assert.ok(c.shipped>=1);assert.ok(v.deliveries>=1);
 assert.equal(v.emptyBottles,720+v.bottleReceipts-s.produced);
 assert.equal(v.emptyCrates,40+v.crateReceipts-v.cratesUsed);assert.equal(v.cratesUsed,Math.ceil(s.packedBottles/24));
 assert.equal(s.grades,Math.floor(s.packedBottles/24));near(sum(s,food)+c.liquidUsed,f0);near(sum(s,diesel),d0);near(sum(s,cip),cip0);
 assert.ok(v.energy>0);assert.ok(c.transfers['campus-link-water-treatment']>0);assert.equal(factoryInputs(m.factory,s).AI40,v.deliveries);
});

test('V2.0 · CIP interbloqueado com a produção, ida/retorno e balanço',()=>{
 const {m,p,s,c,v}=plant(),initial=sum(s,cip);start(m,p);
 scan(m,p,600,{'I4.0':true});assert.equal(s.produced,0);assert.equal(p.plc.values['Q0.0'],false);assert.equal(v.cip,true);
 assert.ok(c.transfers['campus-link-cip-out']>0);assert.ok(c.transfers['campus-link-cip-return']>0);near(sum(s,cip),initial);
 scan(m,p,150,{'I4.0':false});assert.ok(s.produced>0);assert.equal(v.cip,false);assert.equal(p.plc.values['Q3.3'],false);assert.equal(p.plc.values['Q3.5'],false);
});

test('V2.0 · falta de stock, receção avariada, recuperação e bancada',()=>{
 const {m,p,s,c,v}=plant();v.emptyBottles=2;v.emptyCrates=1;start(m,p);scan(m,p,150,{'I4.1':true,'I4.2':true,'I4.3':true});
 assert.equal(s.produced,2);assert.equal(v.emptyBottles,0);assert.equal(v.deliveries,0);assert.equal(p.plc.values['Q4.1'],true);assert.equal(p.plc.values['Q3.0'],false);
 const old=c.transfers['campus-link-water-treatment']||0;
 scan(m,p,300,{'I4.1':false,'I4.2':false,'I4.3':false});
 assert.ok(v.deliveries>=1);assert.ok(s.produced>2);assert.ok(c.transfers['campus-link-water-treatment']>old);assert.equal(p.plc.values['Q4.1'],false);
});

test('V2.0 · referências, circuitos e física são validados',()=>{
 const {m}=plant(),f=m.factory;const obj=f.objects.find(o=>o.asset);assert.ok(validateAssetRef(obj.asset));
 const original=obj.asset;obj.asset={...original,id:'../modelo.glb'};assert.equal(validateFactory(f).valid,false);obj.asset=original;
 f.physics.acceleration=-1;assert.equal(validateFactory(f).valid,false);f.physics.acceleration=5;
 f.fluidLinks.find(l=>l.id==='campus-link-cip-out').to='campus-water';assert.equal(validateFactory(f).valid,false);
});

test('V2.0 · aceleração e paragem imediata do transportador virtual',()=>{
 const f=newFactory();f.enabled=true;f.physics={acceleration:1,congestionSeconds:1};const belt={...createObject('conveyor'),x:6,z:5,width:10,speed:2,tag:'Q0.0'},piece={...createObject('crate'),x:3,z:5};
 f.objects=[belt,piece];assert.equal(validateFactory(f).valid,true);const s=initFactory(f);stepFactory(f,s,{'Q0.0':true},1000);
 assert.ok(s.driveSpeed[belt.id]>.95&&s.driveSpeed[belt.id]<1.05);assert.ok(s.pieces[piece.id].x>3.4&&s.pieces[piece.id].x<3.65);
 const x=s.pieces[piece.id].x;stepFactory(f,s,{'Q0.0':false},1000);assert.equal(s.pieces[piece.id].x,x);
});

test('V2.0 · três GLB originais parseados pelo carregador real, geometria e animações',async()=>{
 for(const a of BUILTIN_MODELS){const buf=await readFile(new URL('../public/models/'+a.file,import.meta.url)),bytes=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);const meta=inspectModel(bytes,a.file);assert.ok(meta.vertices>5000);assert.equal(meta.clips.length,1);
 const {gltf}=await parseModel(bytes,a.file);assert.equal(gltf.animations.length,1);assert.ok(gltf.animations[0].duration>0);
 const ref={id:a.id,name:a.name,fit:'uniform',rotation:90,clip:0,mode:a.mode},o=createObject(a.type),model=fitModel(gltf.scene,o,ref),b=new T.Box3().setFromObject(model),sz=b.getSize(new T.Vector3());
 assert.ok(sz.x<=o.width+1e-6&&sz.y<=o.height+1e-6&&sz.z<=o.depth+1e-6);near(b.min.y,0);disposeModel(model);
 await access(new URL('../public/models/'+a.file.replace('.glb','.webp'),import.meta.url));}
 await access(new URL('../public/campus-v2-preview.webp',import.meta.url));
});

test('V2.0 · glTF bloqueia recursos externos, extensões incompatíveis e hierarquias cíclicas',()=>{
 const enc=x=>new TextEncoder().encode(JSON.stringify(x));
 const base={asset:{version:'2.0'},nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],accessors:[{count:3,type:'VEC3'}],buffers:[]};
 assert.throws(()=>inspectModel(enc({...base,buffers:[{byteLength:20,uri:'https://example.com/a.bin'}]}),'test.gltf'),/externos/);
 assert.throws(()=>inspectModel(enc({...base,extensionsRequired:['KHR_draco_mesh_compression']}),'test.gltf'),/Extensão/);
 assert.throws(()=>inspectModel(enc({...base,nodes:[{mesh:0,children:[0]}]}),'test.gltf'),/cíclica/);
 assert.throws(()=>inspectModel(enc(base),'test.step'),/GLB/);
});
