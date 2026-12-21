import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/vendor/three/three.module.js';
import {emptyModules} from '../src/core/project.js';
import {referenceProgram,emptyLabProgram,trainingFactory,trainingControl,clearTrainingPulses} from '../src/modules/training/index.js';
import {initPlant,stepPlant} from '../src/modules/simulation/index.js';
import {academyOperator} from '../src/modules/academy/index.js';
import {THREE_LABS,SED,LIFT} from '../src/modules/academy/three-labs.js';
import {buildThreeLab} from '../src/ui/workbench/three-labs-3d.js';
function setup(scenario,practice=false){
 const m=emptyModules();m.training={scenario,mode:practice?'practice':'reference'};
 m.factory=trainingFactory(scenario);m.plc=practice?emptyLabProgram(m.training):referenceProgram(m.training);
 const p=initPlant(m),a=p.training.academy;
 const scan=(n=1)=>{for(let k=0;k<n;k++){stepPlant(m,p,{},100);clearTrainingPulses(p.training);}};
 trainingControl(p.training,'start');scan();
 if(scenario===SED){academyOperator(a,'initialize');scan();}
 return {p,a,scan};
}
test('Novas bancadas: programa vazio não produz nem desloca peça/cabina',()=>{
 for(const {id} of THREE_LABS){const {a,scan}=setup(id,true);scan(500);assert.equal(a.count,0);assert.equal(a.p??a.height,0);assert.equal(a.cart??0,0);}
});
test('SED: as três velocidades físicas são diferentes e há retorno de cada tamanho',()=>{
 const {a,scan}=setup(SED);const speeds=new Set();
 for(let i=0;i<650;i++){scan();if(a.speed)speeds.add(a.speed);}
 assert.deepEqual([...speeds].sort(),[3500,5500,7500]);assert.ok(a.bins.every(n=>n>1));assert.equal(a.wrong,0);assert.equal(a.cart>=-1&&a.cart<=1,true);
});
test('Elevador: barreira detém o fecho, permite abertura e retoma pedidos',()=>{
 const {a,scan}=setup(LIFT);academyOperator(a,'feed');
 for(let i=0;i<150&&a.phase!=='closing';i++)scan();
 assert.equal(a.phase,'closing');academyOperator(a,'obstruction');scan(10);
 assert.equal(a.door,1);assert.equal(a.height,2);
 academyOperator(a,'obstruction');academyOperator(a,'call:0');scan(120);
 assert.ok(a.served[0]>=1);assert.equal(a.conflicts,0);
});
test('Geometrias 3D dos três laboratórios: montagem com malhas Three.js e atualização em todos os ciclos',()=>{
 const scene=new T.Scene(),mat=(color,metalness=0,roughness=1,other={})=>new T.MeshStandardMaterial({color,metalness,roughness,...other});
 const mesh=(p,x,y,z,g,m)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a;};
 const grp=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const box=(p,x,y,z,w,h,d,m)=>mesh(p,x,y,z,new T.BoxGeometry(w,h,d),m);
 const cyl=(p,x,y,z,rt,rb,h,m,n=24)=>mesh(p,x,y,z,new T.CylinderGeometry(rt,rb,h,n),m);
 const steel=mat(0xbbbbbb),signal=()=>mat(0xffffff);
 const H={scene,mat,grp,box,cyl,signal,label(){},base(w,d){box(scene,0,-.1,0,w,.2,d,steel);},cabinet(p,x,z){return box(p,x,.8,z,.8,1.6,.5,steel);},motor(p,x,y,z){return box(p,x,y,z,.6,.4,.4,steel);},belt(p,x,z,len,width,rot){const g=grp(p,x,0,z);g.rotation.y=rot;box(g,0,.7,0,len,.2,width,steel);return g;},frameRig(){},fence(){},crate(p,x,y,z,m,w,d){return box(p,x,y,z,w,.2,d,m);},...Object.fromEntries(['steel','dark','blue','turq','black','rubber','yellow','green','glass','red','white'].map(k=>[k,steel]))};
 for(const {id} of THREE_LABS){scene.clear();const {a,scan}=setup(id);const model=buildThreeLab({scenario:id},H);assert.ok(scene.children.length>15);for(let i=0;i<200;i++){scan();model.update(a);}const b=new T.Box3().setFromObject(scene);assert.ok(!b.isEmpty());assert.ok([...b.min,...b.max].every(Number.isFinite));}
});
