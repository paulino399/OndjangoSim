import test from 'node:test';
import assert from 'node:assert/strict';
import {ProjectRepository} from '../src/core/storage.js';
import {ORDER_CATALOG,RANKS,ordersBoard,openOrder,orderForProject,recordOrderAssessment,readOrderState,orderStorageKey} from '../src/modules/work-orders/index.js';
import {referenceProgram,assessLab,initTraining,trainingMeasure,repairTraining} from '../src/modules/training/index.js';
import {initPlant,stepPlant} from '../src/modules/simulation/index.js';
import {ordersView,orderLabBanner,orderDashboard,ordersCSV} from '../src/ui/work-orders.js';
function setup(){const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};return {storage,repo:new ProjectRepository(storage)};}
const date=(d=22)=>new Date(2026,11,d,12);
function realPass(repo,p){const modules=structuredClone(p.modules);modules.plc=referenceProgram(modules.training);const saved=repo.saveModules(p.id,modules);const r=assessLab(saved.modules,initPlant,stepPlant);assert.equal(r.complete,true,p.name);return {p:saved,r};}
test('OT: daily board has three different machines, same state on refresh; ranks separate accounts',()=>{
 const {storage}=setup(),a=ordersBoard(storage,'guest',date()),b=ordersBoard(storage,'guest',date());
 assert.equal(a.today.length,3);assert.equal(new Set(a.today.map(o=>o.task.scenario)).size,3);
 assert.deepEqual(a,b);assert.ok(a.today.some(x=>x.task.mode==='diagnostic'));assert.ok(a.today.every(x=>x.task.tier===1));
 assert.equal(ordersBoard(storage,'account:a',date()).progress.xp,0);
 assert.equal(ORDER_CATALOG.length,23);assert.equal(RANKS.length,8);
});
test('OT: accepting creates a fresh blank commissioned project, reopening does not duplicate it',()=>{
 const {storage,repo}=setup();const o=ordersBoard(storage,'guest',date()).today.find(x=>x.task.mode==='practice');
 const p=openOrder(storage,'guest',repo,o.id,date()),q=openOrder(storage,'guest',repo,o.id,date());
 assert.equal(p.id,q.id);assert.equal(repo.list().length,1);assert.equal(p.modules.training.mode,'practice');assert.equal(p.modules.plc.networks.length,0);
 assert.equal(orderForProject(storage,'guest',p.id).status,'active');assert.equal(orderForProject(storage,'account:b',p.id),null);
});
test('OT: actual failed program gives zero XP, actual passing assessment rewards only once',()=>{
 const {storage,repo}=setup();const o=ordersBoard(storage,'guest',date()).today.find(x=>x.task.mode==='practice');
 const p=openOrder(storage,'guest',repo,o.id,date()),failed=assessLab(p.modules,initPlant,stepPlant);
 assert.equal(failed.complete,false);assert.equal(recordOrderAssessment(storage,'guest',p,failed,null,date()).awarded,0);
 const solved=realPass(repo,p);const result=recordOrderAssessment(storage,'guest',solved.p,solved.r,null,date());assert.equal(result.awarded,o.task.xp);
 assert.equal(recordOrderAssessment(storage,'guest',solved.p,solved.r,null,date()).awarded,0);
 assert.equal(recordOrderAssessment(storage,'account:b',solved.p,solved.r,null,date()).awarded,0);
 assert.equal(ordersBoard(storage,'guest',date()).progress.xp,o.task.xp);
 assert.equal(orderForProject(storage,'guest',p.id).attempts,2);
});
test('OT: maintenance requires actual virtual repair and two distinct measurement points',()=>{
 const {storage,repo}=setup();const o=ordersBoard(storage,'guest',date()).today.find(x=>x.task.mode==='diagnostic'),p=openOrder(storage,'guest',repo,o.id,date()),r=assessLab(p.modules,initPlant,stepPlant),s=initTraining(p.modules.training);
 assert.equal(r.complete,true);assert.equal(recordOrderAssessment(storage,'guest',p,r,s,date()).awarded,0);
 trainingMeasure(s,{},'supply');trainingMeasure(s,{},'supply');repairTraining(s,s.fault);
 assert.equal(recordOrderAssessment(storage,'guest',p,r,s,date()).awarded,0);
 trainingMeasure(s,{},'contactor');
 assert.equal(recordOrderAssessment(storage,'guest',p,r,s,date()).awarded,o.task.xp);
});
test('OT: previous accepted order remains available; unaccepted old order expires; missing project is recreated',()=>{
 const {storage,repo}=setup(),today=ordersBoard(storage,'guest',date()).today,p=openOrder(storage,'guest',repo,today[0].id,date());
 const b=ordersBoard(storage,'guest',date(23));assert.equal(b.today.length,3);assert.notEqual(b.today[0].id,today[0].id);assert.equal(b.backlog[0].id,today[0].id);
 assert.throws(()=>openOrder(storage,'guest',repo,today[1].id,date(23)),/expirou/);
 repo.remove(p.id);const q=openOrder(storage,'guest',repo,today[0].id,date(23));assert.notEqual(p.id,q.id);assert.equal(orderForProject(storage,'guest',q.id).status,'active');
 assert.equal(ordersBoard(storage,'guest',date(22)).date,'2026-12-23');
});
test('OT: working through the first daily shift promotes to level 2, next day allocation is stable',()=>{
 const {storage,repo}=setup();const board=ordersBoard(storage,'guest',date());let last;
 for(const o of board.today){let p=openOrder(storage,'guest',repo,o.id,date());const solved=realPass(repo,p);p=solved.p;const s=initTraining(p.modules.training);if(s.fault){trainingMeasure(s,{},'supply');trainingMeasure(s,{},'contactor');repairTraining(s,s.fault);}last=recordOrderAssessment(storage,'guest',p,solved.r,s,date());}
 assert.equal(last.rankUp,true);const b=ordersBoard(storage,'guest',date());assert.equal(b.progress.level,2);assert.equal(b.progress.completed,3);assert.equal(b.progress.streak,1);assert.equal(b.today.filter(o=>o.status==='done').length,3);assert.equal(b.progress.xp,260);
 assert.equal(ordersBoard(storage,'guest',date(23)).progress.streak,1);
 assert.ok(ordersCSV(b).includes('260')===false);assert.match(ordersCSV(b),/Ensaios aprovados/);
 assert.match(ordersView(b,repo.list(),'guest'),/Operador industrial/);assert.match(orderDashboard(b),/3\/3 ordens/);assert.match(orderLabBanner(b.today[0]),/Ordem concluída/);
});
test('OT: corrupted progress is preserved and does not reset silently',()=>{
 const {storage}=setup(),key=orderStorageKey('guest');storage.setItem(key,'broken');assert.throws(()=>readOrderState(storage,'guest'),/danificado/);assert.equal(storage.getItem(key),'broken');
});
