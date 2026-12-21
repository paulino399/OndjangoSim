import test from 'node:test';
import assert from 'node:assert/strict';
import {templateModules} from '../src/core/templates.js';
import {initPlant,stepPlant,validateSimulation} from '../src/modules/simulation/index.js';
import {factoryInputs,validateFactory} from '../src/modules/factory/index.js';
import {acknowledge} from '../src/modules/hmi/index.js';
const advance=(m,p,n,inputs={})=>{for(let i=0;i<n;i++)stepPlant(m,p,inputs,100);};
test('V1.3: robô retira caixas, transfere e deposita na palete',()=>{
 const m=templateModules('robot-cell');assert.equal(validateSimulation(m).valid,true);const p=initPlant(m),r=m.factory.objects.find(o=>o.type==='robot'),pal=m.factory.objects.find(o=>o.type==='pallet'),start=m.factory.objects.find(o=>o.tag==='I0.0').id;
 assert.equal(p.factory.palletLoads[pal.id],5);p.factory.buttons[start]=true;advance(m,p,120);p.factory.buttons[start]=false;
 assert.ok(p.factory.robots[r.id].cycles>=2);assert.equal(p.factory.palletLoads[pal.id],5+p.factory.robots[r.id].cycles);assert.ok(p.factory.completed>=p.factory.robots[r.id].cycles);
});
test('V1.3: parar PLC mantém o braço e a caixa suspensa em posição',()=>{
 const m=templateModules('robot-cell'),p=initPlant(m),r=m.factory.objects.find(o=>o.type==='robot').id,start=m.factory.objects.find(o=>o.tag==='I0.0').id,stop=m.factory.objects.find(o=>o.tag==='I0.1').id;
 p.factory.buttons[start]=true;advance(m,p,4);p.factory.buttons[start]=false;const before=structuredClone(p.factory.robots[r]);p.factory.buttons[stop]=true;advance(m,p,30);assert.deepEqual(p.factory.robots[r],before);assert.equal(p.plc.values['Q0.1'],false);
});
test('V1.3: validação recusa carga inicial fora de limites',()=>{const f=templateModules('robot-cell').factory;f.objects.find(o=>o.type==='pallet').initialLoad=99;assert.equal(validateFactory(f).valid,false);});
test('V1.3: pressurização em malha fechada e standby com substituição',()=>{
 const m=templateModules('booster-pro');assert.equal(validateSimulation(m).valid,true);const p=initPlant(m);advance(m,p,1,{'I0.0':true});advance(m,p,300,{'I0.0':false});
 assert.ok(Math.abs(p.booster.pressure-6)<.05);assert.equal(p.booster.pumps[2].run,false);assert.ok(Math.abs(p.booster.flow-45)<.05);
 advance(m,p,300,{'I0.2':true,AI0:5,AI1:75});assert.equal(p.booster.pumps[0].run,false);assert.equal(p.booster.pumps[2].run,true);assert.ok(Math.abs(p.booster.pressure-5)<.05);
 assert.ok(p.hmi.samples.some(a=>a.values.AI10>4.9));
});
test('V1.3: alarmes, reconhecimento e paragem da estação',()=>{
 const m=templateModules('booster-pro'),p=initPlant(m);advance(m,p,1,{'I0.0':true});advance(m,p,100,{'I0.0':false,'I0.2':true,'I0.3':true,'I0.4':true});const alarm=m.hmi.alarms.find(a=>a.tag==='M12');assert.ok(p.hmi.alarms[alarm.id].active);assert.ok(acknowledge(m.hmi,p.hmi,alarm.id,p.plc.elapsed));assert.ok(p.hmi.alarms[alarm.id].ack);advance(m,p,1,{'I0.1':true});assert.equal(p.plc.values.M0,false);assert.ok(p.booster.pumps.every(x=>!x.run));
});
test('V1.3: rejeita fontes duplicadas de pressão',()=>{const m=templateModules('booster-pro');m.simulation.equipment.push({id:'s',name:'Sensor',type:'temperature',source:'',threshold:0,initial:0,rate:0});m.io.mappings.push({id:'x',equipmentId:'s',address:'AI10'});assert.match(validateSimulation(m).errors.join(' '),/duas fontes/);});
