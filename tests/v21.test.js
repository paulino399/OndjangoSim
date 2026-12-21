import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {templateModules} from '../src/core/templates.js';
import {createProject,validateProject} from '../src/core/project.js';
import {FACTORY_TYPES,createObject,validateFactory,factoryOwnedInputs,factoryInputs,newFactory,initFactory,stepFactory} from '../src/modules/factory/index.js';
import {CONSTRUCTION_TYPES,CATEGORIES,categoryOf,placeAt,installPreset,cellPresets,placementRect} from '../src/modules/factory/construction.js';
import {makeActuation} from '../src/modules/factory/actuation.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {validateHMI} from '../src/modules/hmi/index.js';
import {industrialMesh} from '../src/ui/workbench/factory-models.js';
import {builderView,actuationView,builderDefaults,floorPlan} from '../src/ui/workbench/construction.js';
import * as T from '../public/vendor/three/three.module.js';
const scan=(m,p,n,inputs={})=>{for(let i=0;i<n;i++)stepPlant(m,p,inputs,100);};
const start=(m,p)=>{scan(m,p,1,{'I20.0':true});scan(m,p,1,{'I20.0':false});};
test('V2.1: novo projeto vazio, catálogo categorizado e 12 novos tipos 3D',()=>{
 const m=templateModules('factory-builder'),p=createProject({name:'Nova fábrica',type:'plc'});p.modules=m;
 assert.equal(validateProject(p),true);assert.equal(validateSimulation(m).valid,true);assert.equal(m.factory.objects.length,0);assert.equal(m.factory.width*m.factory.depth,432);assert.equal(Object.keys(CONSTRUCTION_TYPES).length,12);assert.equal(Object.keys(FACTORY_TYPES).length,51);
 for(const t of Object.keys(FACTORY_TYPES))assert.ok(CATEGORIES.some(([id])=>id===categoryOf(t)));
});
test('V2.1: instalação em escala, grelha, rotação e prevenção de sobreposições',()=>{
 const f=templateModules('factory-builder').factory;
 const o=placeAt(f,createObject('conveyor'),5.23,4.62,{grid:.5,rotation:90});assert.equal(o.x,5);assert.equal(o.z,4.5);assert.equal(o.rotation,90);f.objects.push(o);
 assert.throws(()=>placeAt(f,createObject('crate'),5,4.5),/ocupado/);assert.throws(()=>placeAt(f,createObject('conveyor'),0,0),/ultrapassa/);
 assert.equal(placeAt(f,createObject('sensor'),5,4.5,{allowOverlap:true}).x,5);assert.equal(validateFactory(f).valid,true);
});
test('V2.1: instalação atómica dos quatro módulos, ligação de circuito e área livre',()=>{
 const f={...newFactory(),enabled:true,width:40,depth:30,actuation:[]};
 for(const [i,key] of Object.keys(cellPresets).entries()){const r=installPreset(f,key,i*3,1+i*6,createObject);f.objects.push(...r.objects);if(r.circuit)f.actuation.push(makeActuation(r.circuit));}
 assert.equal(f.actuation.length,2);assert.equal(f.objects.length,20);assert.equal(validateFactory(f).valid,true);
 const n=f.objects.length;assert.throws(()=>installPreset(f,'pneumatic',0,1,createObject),/área livre/);assert.equal(f.objects.length,n);
});
test('V2.1: bancada IL-2100, projeto, PLC, HMI, entradas automáticas e planta',()=>{
 const m=templateModules('factory-actuation'),p=createProject({name:'IL-2100',type:'plc'});p.modules=m;
 assert.equal(validateProject(p),true);assert.equal(validateSimulation(m).valid,true);assert.equal(validateHMI(m.hmi).valid,true);
 assert.equal(m.factory.objects.length,15);assert.equal(m.factory.actuation.length,2);assert.equal(m.hmi.widgets.length,20);
 for(const a of ['I21.0','I21.1','I21.2','I21.3','AI50','AI51','AI52','AI53'])assert.ok(factoryOwnedInputs(m.factory).includes(a));
 const s={builder:builderDefaults(),builderOpen:true,plant:initPlant(m)};
 assert.match(builderView(m.factory,s),/builder-plan/);assert.match(floorPlan(m.factory,s),/stroke-dasharray/);assert.match(actuationView(m.factory,s),/Avançar óleo/);
});
test('V2.1: PLC comanda as duas tecnologias, sensores de fim de curso e recuo',()=>{
 const m=templateModules('factory-actuation'),p=initPlant(m);start(m,p);
 scan(m,p,80,{'I20.2':true,'I20.3':true,'I20.4':true});
 assert.equal(p.plc.values['I21.0'],false);assert.equal(p.plc.values['I21.1'],true);assert.equal(p.plc.values['I21.3'],true);assert.equal(p.plc.values.AI51,100);assert.equal(p.plc.values.AI53,100);assert.ok(p.plc.values.AI50>5.9);assert.ok(p.plc.values.AI52>59);
 const o=m.factory.objects.find(o=>o.type==='gearbox');assert.ok(p.factory.motion[o.id]>0);
 scan(m,p,80,{'I20.2':false,'I20.3':false,'I20.4':false});assert.equal(p.plc.values['I21.0'],true);assert.equal(p.plc.values['I21.2'],true);assert.equal(p.plc.values.AI51,0);assert.equal(p.plc.values.AI53,0);assert.ok(Object.values(p.factory.actuation).every(a=>a.cycles===1));
});
test('V2.1: perda da fonte congela o curso e a pressão decai',()=>{
 const m=templateModules('factory-actuation'),p=initPlant(m);start(m,p);scan(m,p,12,{'I20.2':true,'I20.3':true});
 scan(m,p,1,{'I20.1':true});let before=Object.values(p.factory.actuation).map(a=>a.position),pressure=Object.values(p.factory.actuation).map(a=>a.pressure);
 scan(m,p,25,{'I20.1':false});assert.deepEqual(Object.values(p.factory.actuation).map(a=>a.position),before);assert.ok(Object.values(p.factory.actuation).every((a,i)=>a.pressure<pressure[i]));assert.equal(p.plc.values.M0,false);
});
test('V2.1: circuitos incompatíveis, sensores repetidos, curso fora de limites e visual inválido',()=>{
 const m=templateModules('factory-actuation'),f=m.factory,c=f.actuation[0],source=c.source; c.source=f.actuation[1].source;assert.equal(validateFactory(f).valid,false);c.source=source;
 const old=c.homeTag;c.homeTag=f.actuation[1].endTag;assert.equal(validateFactory(f).valid,false);c.homeTag=old;
 const stroke=c.stroke;c.stroke=2;assert.equal(validateFactory(f).valid,false);c.stroke=stroke;
 f.visualQuality='bad';assert.equal(validateFactory(f).valid,false);delete f.visualQuality;assert.equal(validateFactory(f).valid,true);
});
test('V2.1: modelos 3D originais, miniaturas e pose de atuação',async()=>{
 for(const type of Object.keys(CONSTRUCTION_TYPES)){
  const g=industrialMesh(T,createObject(type));assert.ok(g.children.length>5);assert.ok(!new T.Box3().setFromObject(g).isEmpty());g.userData.animate(1,.5,true,{actuatorPosition:1});
  await access(new URL('../public/factory/'+type+'.webp',import.meta.url));
 }
 const cylinder=industrialMesh(T,createObject('pneumatic-cylinder')),motion=cylinder.children.find(c=>c.isGroup);assert.ok(motion);cylinder.userData.animate(0,0,false,{actuatorPosition:0});let x=motion.position.x;cylinder.userData.animate(0,0,true,{actuatorPosition:1});assert.ok(motion.position.x>x);
});

test('V2.1: pré-visualização da planta e 3D coincide com a instalação real',()=>{
 const f=templateModules('factory-builder').factory;
 const v={mode:'place',type:'conveyor',grid:.5,rotation:90,allowOverlap:false};
 const result=placementRect(f,v,5.23,4.62,FACTORY_TYPES);
 assert.equal(result.valid,true);assert.equal(result.x,5);assert.equal(result.z,4.5);
 const o=placeAt(f,createObject(v.type),5.23,4.62,v);f.objects.push(o);
 assert.equal(placementRect(f,v,5.23,4.62,FACTORY_TYPES).valid,false);assert.equal(placementRect(f,{...v,allowOverlap:true},5.23,4.62,FACTORY_TYPES).valid,true);
 assert.equal(placementRect(f,{...v,mode:'preset',preset:'pneumatic'},23,17,FACTORY_TYPES).valid,false);
});
