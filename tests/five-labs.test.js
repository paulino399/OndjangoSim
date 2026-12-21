import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/vendor/three/three.module.js';
import {emptyModules,createProject,exportProject,parseProject} from '../src/core/project.js';
import {referenceProgram,emptyLabProgram,trainingFactory,trainingControl,clearTrainingPulses,assessLab} from '../src/modules/training/index.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {academyOperator,academyInvariants} from '../src/modules/academy/index.js';
import {FIVE_LABS,WASH,PACK,STORE,DRILL,WEIGH} from '../src/modules/academy/five-labs.js';
import {washGrafcet} from '../src/modules/academy/five-grafcet.js';
import {buildFiveLab} from '../src/ui/workbench/five-labs-3d.js';
import {labView,labCatalog} from '../src/ui/workbench/training.js';
function setup(scenario,practice=false,graph=false){
 const m=emptyModules();m.training={scenario,mode:practice?'practice':'reference'};m.factory=trainingFactory(scenario);
 m.plc=graph?washGrafcet():practice?emptyLabProgram(m.training):referenceProgram(m.training);
 const p=initPlant(m),a=p.training.academy;
 const scan=(n=1)=>{for(let k=0;k<n;k++){stepPlant(m,p,{},100);clearTrainingPulses(p.training);}};
 const cmd=c=>{trainingControl(p.training,c);scan();};
 const until=(fn,max=400)=>{for(let k=0;k<max&&!fn();k++)scan();assert.ok(fn(),'Estado esperado não atingido ('+a.phase+')');};
 return {m,p,a,scan,cmd,until};
}
for(const {id,name} of FIVE_LABS){
 test(name+' · referência LD e montagem vazia são importáveis; critérios e invariantes',()=>{
  for(const practice of [false,true]){const {m,p,a,scan,cmd}=setup(id,practice);const proj=createProject({name,type:'plc'});proj.modules=m;const back=parseProject(exportProject(proj));assert.equal(validateSimulation(back.modules).valid,true);assert.match(labCatalog([proj]),new RegExp(id+':reference'));assert.match(labView(proj,{plant:p,labTab:'hmi'}),/Supervisão/);assert.match(labView(proj,{plant:p,labTab:'machine'}),/academy-machine/);if(practice){assert.equal(m.plc.networks.length,0);cmd('start');scan(200);assert.equal(a.count,0);assert.equal(a.p,0);assert.equal(a.x??0,0);}else{assert.equal(assessLab(m,initPlant,stepPlant).passed,9);cmd('start');for(let i=0;i<500;i++){scan();assert.ok(Object.values(academyInvariants(a)).every(Boolean));}assert.ok(a.count>=2);}}
 });
 test(name+' · STOP a meio do ciclo e emergência bloqueiam movimento até START',()=>{
  const {p,a,cmd,scan,until}=setup(id);cmd('start');until(()=>a.phase!=='feed'&&a.phase!=='dock');scan(2);cmd('stop');const state=()=>[a.p,a.x,a.y,a.fork,a.clamp,a.tool,a.mass,a.products,a.count];const before=state();scan(15);assert.deepEqual(state(),before);assert.equal(p.plc.values['M0.0'],false);cmd('start');scan(5);cmd('emergency');const cut=state();scan(10);assert.deepEqual(state(),cut);cmd('emergency');cmd('reset');scan(10);assert.deepEqual(state(),cut);cmd('start');until(()=>a.count>cut.at(-1),400);assert.equal(a.conflicts,0);
 });
}
test('Lavagem LD e GRAFCET: falta de água suspende tratamento; reposição retoma',()=>{
 for(const graph of [false,true]){const {m,a,cmd,scan,until}=setup(WASH,false,graph);assert.equal(assessLab(m,initPlant,stepPlant).passed,9);academyOperator(a,'water');cmd('start');until(()=>a.phase==='service');const p=a.p;scan(30);assert.equal(a.p,p);assert.equal(a.water,0);assert.equal(a.count,0);academyOperator(a,'water');until(()=>a.good>=1);assert.equal(a.wrong,0); }
});
test('Embalagem: 6 unidades, perda de um produto rejeitada, 3 unidades na receita seguinte',()=>{
 const {a,cmd,until}=setup(PACK);academyOperator(a,'recipe:6');academyOperator(a,'defect');cmd('start');until(()=>a.count===1);assert.equal(a.rejected,1);assert.equal(a.boxRejects,5);assert.equal(a.lost,1);academyOperator(a,'recipe:3');until(()=>a.count===2);assert.equal(a.shipped,3);assert.equal(a.good,1);assert.equal(a.wrong,0);assert.equal(a.totalProducts,9);
});
test('AS/RS: pedido manual, slot seis, recusa duplicada e recuperação com balanço',()=>{
 const {a,cmd,until,scan}=setup(STORE);academyOperator(a,'auto');academyOperator(a,'store:5');cmd('start');until(()=>a.count===1);assert.equal(a.slots.filter(Boolean).length,1);const id=a.slots[5].id;academyOperator(a,'store:5');scan(15);assert.equal(a.count,1);assert.equal(a.slots[5].id,id);academyOperator(a,'retrieve:5');until(()=>a.count===2);assert.equal(a.slots.filter(Boolean).length,0);assert.equal(a.departed,1);assert.equal(a.carry,null);assert.equal(a.conflicts,0);
});
test('Furação: tempo de trabalho, proteção contra descida sem fixação e ciclo sem memória',()=>{
 const {a,m,cmd,until}=setup(DRILL);cmd('start');until(()=>a.phase==='workcell'&&a.tool===1);assert.equal(a.clamp,1);until(()=>a.done);until(()=>a.count===1);assert.ok(a.good===1);assert.equal(a.tool,0);assert.equal(a.clamp,0);
 const b=setup(DRILL);b.m.plc.networks=b.m.plc.networks.filter(n=>n.action.address!=='Q0.1');b.cmd('start');b.scan(300);assert.equal(b.a.count,0);assert.equal(b.a.tool,0);
});
test('Dosagem: referência 3000 g e rejeição de excesso, próxima referência 1500 g',()=>{
 const {a,cmd,until}=setup(WEIGH);academyOperator(a,'recipe:3000');academyOperator(a,'defect');cmd('start');until(()=>a.count===1);assert.equal(a.rejected,1);assert.ok(a.lastMass>3060);academyOperator(a,'recipe:1500');until(()=>a.count===2);assert.equal(a.good,1);assert.ok(Math.abs(a.lastMass-1500)<=60);assert.ok(academyInvariants(a).conservation);assert.equal(a.wrong,0);
});
test('Cinco cenas 3D: malhas reais e posições finitas durante ciclos PLC',()=>{
 const scene=new T.Scene(),mat=(color,metalness=0,roughness=1,other={})=>new T.MeshStandardMaterial({color,metalness,roughness,...other});
 const mesh=(p,x,y,z,g,m)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a;};
 const grp=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const box=(p,x,y,z,w,h,d,m)=>mesh(p,x,y,z,new T.BoxGeometry(w,h,d),m);
 const cyl=(p,x,y,z,rt,rb,h,m,n=24)=>mesh(p,x,y,z,new T.CylinderGeometry(rt,rb,h,n),m);
 const steel=mat(0xbbbbbb),signal=()=>mat(0xffffff);
 const H={scene,mat,grp,box,cyl,signal,label(){},base(w,d){box(scene,0,-.1,0,w,.2,d,steel);},cabinet(p,x,z){return box(p,x,.8,z,.8,1.6,.5,steel);},motor(p,x,y,z){return box(p,x,y,z,.6,.4,.4,steel);},belt(p,x,z,len,width,rot=0){const g=grp(p,x,0,z);g.rotation.y=rot;box(g,0,.7,0,len,.2,width,steel);return g;},fence(){},crate(p,x,y,z,m,w,d){return box(p,x,y,z,w,.2,d,m);},...Object.fromEntries(['steel','dark','blue','turq','black','rubber','yellow','green','glass','red','white'].map(k=>[k,steel]))};
 for(const {id} of FIVE_LABS){scene.clear();const {a,scan,cmd}=setup(id);const model=buildFiveLab({scenario:id},H);cmd('start');assert.ok(scene.children.length>8);for(let i=0;i<350;i++){scan();model.update(a);const b=new T.Box3().setFromObject(scene);assert.ok(!b.isEmpty());assert.ok([...b.min,...b.max].every(Number.isFinite),id);}}
});
