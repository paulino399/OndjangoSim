import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyModules,createProject,exportProject,parseProject} from '../src/core/project.js';
import {referenceProgram,emptyLabProgram,trainingFactory,trainingControl,clearTrainingPulses,assessLab} from '../src/modules/training/index.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {academyOperator,academyInvariants} from '../src/modules/academy/index.js';
import {TIMED_LABS,TIMED_SORT,VISION,pulseMs} from '../src/modules/academy/timed-labs.js';
import {labView,labCatalog} from '../src/ui/workbench/training.js';
function setup(scenario,practice=false){
 const m=emptyModules();m.training={scenario,mode:practice?'practice':'reference'};
 m.factory=trainingFactory(scenario);m.plc=practice?emptyLabProgram(m.training):referenceProgram(m.training);
 const p=initPlant(m),a=p.training.academy;
 const scan=(n=1,dt=100)=>{for(let k=0;k<n;k++){stepPlant(m,p,{},dt);clearTrainingPulses(p.training);}};
 const cmd=c=>{trainingControl(p.training,c);scan();};
 return {m,p,a,scan,cmd};
}
for(const {id,name} of TIMED_LABS){
 test(name+' · impulsos reais, memória entre estações, balanço e 9 ensaios',()=>{
  const {m,p,a,scan,cmd}=setup(id);
  assert.equal(validateSimulation(m).valid,true);assert.equal(assessLab(m,initPlant,stepPlant).passed,9);
  cmd('start');let wasPush=false,elapsed=0,pulses=0,heldBetween=false;
  for(let i=0;i<700;i++){
   scan();const v=p.plc.values,push=!!a.actual['Q0.1'];
   assert.ok(!(a.actual['Q0.0']&&push));
   if(a.phase==='approach'&&v['M0.1'])heldBetween=true;
   if(push)elapsed+=100;
   if(wasPush&&!push){assert.equal(elapsed,pulseMs(id));pulses++;elapsed=0;}
   wasPush=push;assert.ok(Object.values(academyInvariants(a)).every(Boolean));
  }
  assert.ok(heldBetween);assert.ok(pulses>3);assert.ok(a.bins[0]>3&&a.bins[1]>3);
 });
 test(name+' · STOP a meio da expulsão, retenção da peça e reinício seguro',()=>{
  const {p,a,scan,cmd}=setup(id);cmd('start');
  for(let i=0;i<250&&!a.actual['Q0.1'];i++)scan();
  assert.ok(a.actual['Q0.1']);const current=a.piece.id,position=a.cylinder,count=a.count;
  cmd('stop');scan(10);assert.equal(a.piece.id,current);assert.equal(a.count,count);assert.ok(position>0);assert.equal(a.cylinder,0);assert.equal(p.plc.values['M0.1'],true);assert.equal(p.plc.values['M0.2'],true);
  assert.ok(!a.actual['Q0.1']&&!a.actual['Q0.0']);
  cmd('start');scan(30);assert.ok(a.count>count);assert.equal(a.wrong,0);assert.equal(a.conflicts,0);
 });
 test(name+' · demonstração e prática importáveis, sem execução no programa vazio',()=>{
  for(const practice of [false,true]){
   const {m,p,a,scan,cmd}=setup(id,practice),proj=createProject({name,type:'plc'});
   proj.modules=m;const back=parseProject(exportProject(proj));
   assert.equal(validateSimulation(back.modules).valid,true);
   assert.match(labCatalog([proj]),new RegExp(id+':reference'));
   assert.match(labView(proj,{plant:p,labTab:'hmi'}),/Supervisão/);
   if(practice){assert.equal(m.plc.networks.length,0);cmd('start');scan(200);assert.equal(a.count,0);assert.equal(a.p,0);}
  }
 });
}
test('Visão: injetar defeito na próxima peça, depois confirmar refugo',()=>{
 const {a,scan,cmd}=setup(VISION);academyOperator(a,'defect');cmd('start');
 for(let i=0;i<80&&a.count===0;i++)scan();
 assert.equal(a.piece.id,2);assert.equal(a.piece.defect,true);
 for(let i=0;i<80&&a.count===1;i++)scan();
 assert.equal(a.bins[1],1);assert.equal(a.wrong,0);
});
test('Triagem: retirar memória gera erro real; impulso demasiado curto impede desvio',()=>{
 const wrong=setup(TIMED_SORT);
 wrong.m.plc.networks=wrong.m.plc.networks.filter(n=>n.action.address!=='M0.1');wrong.cmd('start');wrong.scan(250);assert.ok(wrong.a.wrong>0);
 const short=setup(TIMED_SORT);short.m.plc.networks.find(n=>n.action.address==='T1').action.preset=100;short.cmd('start');short.scan(250);
 assert.equal(short.a.bins[1],0);assert.equal(short.a.phase,'station');assert.equal(assessLab(short.m,initPlant,stepPlant).complete,false);
});
