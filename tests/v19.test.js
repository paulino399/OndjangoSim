import test from 'node:test';
import assert from 'node:assert/strict';
import {templateModules} from '../src/core/templates.js';
import {createProject,validateProject} from '../src/core/project.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {createObject,validateFactory,factoryOwnedInputs,factoryInputs} from '../src/modules/factory/index.js';
import {CAMPUS_ZONES,CAMPUS_INPUTS} from '../src/modules/factory/campus.js';
import {industrialMesh} from '../src/ui/workbench/factory-models.js';
import * as T from '../public/vendor/three/three.module.js';

const plant=()=>{const m=templateModules('factory-campus'),p=initPlant(m);return {m,p,s:p.factory,c:p.factory.campus}};
const scan=(m,p,n,inputs={})=>{for(let i=0;i<n;i++)stepPlant(m,p,inputs,100);};
const start=(m,p)=>{scan(m,p,1,{'I2.0':true,'I2.1':false});scan(m,p,1,{'I2.0':false,'I2.1':false});};
const sum=(s,keys)=>keys.reduce((a,k)=>a+s.levels['campus-'+k],0);
const food=['water','syrup','mix','buffer'],diesel=['rawDiesel','cleanDiesel','wasteDiesel','loadDiesel'];
const almost=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);

test('V1.9 · complexo de 73 equipamentos, seis áreas, PLC, HMI e rede válidos',()=>{
 const {m}=plant(),p=createProject({name:'IL-901',type:'plc'});p.modules=m;
 assert.equal(validateProject(p),true);assert.equal(validateSimulation(m).valid,true);
 assert.equal(m.factory.objects.length,73);assert.equal(m.factory.width*m.factory.depth,1824);
 assert.equal(CAMPUS_ZONES.length,6);assert.equal(m.factory.fluidLinks.length,5);
 assert.equal(m.factory.objects.filter(o=>o.type==='tank').length,8);
 assert.ok(m.hmi.widgets.length>=28);assert.equal(m.network.nodes.length,5);
 assert.ok(CAMPUS_INPUTS.every(([a])=>factoryOwnedInputs(m.factory).includes(a)));
});

test('V1.9 · fábrica integrada: entrega, balanços conservados e grades contabilizadas',()=>{
 const {m,p,s,c}=plant(),initialFood=sum(s,food),initialDiesel=sum(s,diesel);
 start(m,p);scan(m,p,2000);
 assert.ok(s.packedBottles>400);assert.ok(c.shipped>=1);assert.ok(c.transfers['campus-link-diesel']>1000);
 assert.equal(s.grades,Math.floor(s.packedBottles/24));
 const parts=Object.values(s.pieces);
 assert.equal(s.produced,s.packedBottles+s.rejected+parts.filter(o=>o.type==='bottle').length);
 assert.equal(s.grades,c.pendingGrades+parts.filter(o=>o.grade).length+s.palletLoads['campus-pallet']+12*(c.warehouse+c.shipped+Number(c.agv.carrying)+Number(c.truck.carrying)));
 almost(sum(s,food)+c.liquidUsed,initialFood);almost(sum(s,diesel),initialDiesel);
 almost(c.rejectedLiquid,c.transfers['campus-link-diesel']*.09);
 assert.ok(m.factory.objects.filter(o=>o.type==='tank').every(o=>s.levels[o.id]>=0&&s.levels[o.id]<=o.capacity));
 assert.equal(factoryInputs(m.factory,s).AI15,c.shipped);
});

test('V1.9 · paragem central congela movimentos e produção; retoma por HMI',()=>{
 const {m,p,s,c}=plant();start(m,p);scan(m,p,300);
 scan(m,p,1,{'I2.1':true});scan(m,p,1,{'I2.1':false});const old=[s.produced,c.liquidUsed,s.materialMoved,c.shipped,JSON.stringify(s.motion)];
 scan(m,p,40);assert.deepEqual([s.produced,c.liquidUsed,s.materialMoved,c.shipped,JSON.stringify(s.motion)],old);
 start(m,p);scan(m,p,100);assert.ok(s.produced>old[0]);
});

test('V1.9 · falhas reais de simulação e receitas em litros',()=>{
 const {m,p,s,c}=plant();start(m,p);scan(m,p,250,{'AI0':1,'I3.4':true});
 assert.equal(c.dose,.5);assert.ok(s.rejected>0);assert.ok(c.liquidUsed>0);
 const moved=c.transfers['campus-link-diesel'];
 scan(m,p,400,{'AI0':1,'I3.0':true,'I3.1':true});assert.equal(c.transfers['campus-link-diesel'],moved);
 assert.ok(c.air<3.8);assert.equal(p.plc.values['Q0.0'],false);
 const n=s.produced;scan(m,p,40,{'I3.0':true,'I3.1':true});assert.equal(s.produced,n);
 scan(m,p,120,{'AI0':2,'I3.0':false,'I3.1':false,'I3.4':false});assert.equal(c.dose,.75);assert.ok(s.produced>n);
});

test('V1.9 · circuitos separados, entradas reservadas e links inválidos',()=>{
 const {m}=plant(),f=m.factory;
 f.fluidLinks.push(null);assert.equal(validateFactory(f).valid,false);f.fluidLinks.pop();
 // Cross-connection through an intermediate third-party tank must also be rejected.
 const aux={...createObject('tank'),x:28,z:11};f.objects.push(aux);
 f.fluidLinks[0].to=aux.id;f.fluidLinks[3].from=aux.id;
 assert.match(validateFactory(f).errors.join(' '),/permanecer separados/);
 const n=plant().m;n.network.nodes[0].direction='read';n.network.nodes[0].tag='AI10';
 assert.match(validateSimulation(n).errors.join(' '),/duas fontes/);
});

test('V1.9 · movimento gira rolos; visual do enchimento e quatro modelos novos',()=>{
 const model=(type,props={})=>industrialMesh(T,{...createObject(type),...props});
 const conveyor=model('conveyor'),roller=conveyor.children.filter(v=>v.isInstancedMesh).at(-1);
 assert.ok(roller);const a=roller.instanceMatrix.array.slice();
 conveyor.userData.animate(.91,.2,true,{});
 assert.notDeepEqual(roller.instanceMatrix.array,a);
 const bottle=model('bottle');bottle.userData.bottleState({fillFraction:.5,recipe:1});
 assert.ok(bottle.children.some(v=>v.isMesh&&v.visible&&Math.abs(v.scale.y-.5)<.001));
 for(const type of ['mixer','agv','truck','dock'])assert.ok(!new T.Box3().setFromObject(model(type)).isEmpty());
});
