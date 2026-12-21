import {trainingOwnedInputs,validateTraining,initTraining,trainingInputs,stepTraining} from '../training/index.js';
import {BOOSTER_INPUTS,initBooster,boosterInputs,stepBooster,validateBooster} from '../booster/index.js';
import {validateFactory,initFactory,factoryInputs,stepFactory,factoryOwnedInputs} from '../factory/index.js';
import {validateNetwork,initNetwork,networkInputs,stepNetwork} from '../network/index.js';
import {validateHMI,initHMI,stepHMI} from '../hmi/index.js';
import {readBridges,electricalSnapshot,validateIntegration} from '../integration/index.js';
import {initPneumatic,pneumaticInputs,stepPneumatic} from '../pneumatic/index.js';
import {initRuntime,scan,validatePLC,normalizeAddr,inputAddr,outputAddr} from '../plc/index.js';
export const moduleId='simulation',implemented=true;
export const EQUIPMENT={
 button:['Botão de pressão','input'],emergency:['Paragem de emergência','input'],sensor:['Sensor digital','input'],
 motor:['Motor','output'],lamp:['Lâmpada','output'],conveyor:['Transportador','output'],pump:['Bomba','output'],fan:['Ventilador','output'],valve:['Válvula','output'],cylinder:['Cilindro','output'],tank:['Depósito','process'],temperature:['Temperatura','input'],level:['Nível analógico','input']
};
export const equipmentLabel=t=>EQUIPMENT[t]?.[0]||t;
export const direction=t=>EQUIPMENT[t]?.[1];
export function newEquipment(type,name=equipmentLabel(type)){
 if(!Object.hasOwn(EQUIPMENT,type))throw Error('Equipamento desconhecido.');
 return {id:crypto.randomUUID(),type,name:String(name).trim().slice(0,80)||equipmentLabel(type),source:'',threshold:50,mode:'above',rate:15,initial:type==='tank'?25:0,x:0,y:0};
}
export function validateMapping(modules){
 const errors=[],warnings=[],equipment=new Map(modules.simulation.equipment.map(e=>[e.id,e])),targets=new Set(),addresses=new Set();
 for(const m of modules.io.mappings){
  const e=equipment.get(m.equipmentId),a=normalizeAddr(m.address);
  if(!e){errors.push('Mapeamento sem equipamento.');continue;}
  const dir=direction(e.type);
  if(dir==='process'||dir==='input'&&!inputAddr(a)||dir==='output'&&!outputAddr(a)||!dir)errors.push('Direção/endereço incorreto: '+e.name+' → '+a);
  if(targets.has(e.id))errors.push('Equipamento mapeado mais de uma vez: '+e.name);targets.add(e.id);
  if(dir==='input'&&addresses.has(a))errors.push('Entrada com duas fontes: '+a);
  if(dir==='input')addresses.add(a);
 }
 for(const e of equipment.values())if(direction(e.type)!=='process'&&!targets.has(e.id))warnings.push(e.name+' sem endereço de E/S.');
 return {valid:!errors.length,errors,warnings};
}
export function validateSimulation(modules){
 const errors=[],warnings=[],ids=new Set(),equip=modules.simulation.equipment;
 if(!Number.isFinite(modules.simulation.settings.cycleMs)||modules.simulation.settings.cycleMs<20||modules.simulation.settings.cycleMs>5000)errors.push('Ciclo de simulação deve estar entre 20 e 5000 ms.');
 for(const e of equip){
  if(!e.id||ids.has(e.id)||!Object.hasOwn(EQUIPMENT,e.type)||!e.name)errors.push('Equipamento inválido ou duplicado.');
  ids.add(e.id);
  if(!Number.isFinite(e.rate)||e.rate<0||e.rate>100||!Number.isFinite(e.initial)||!Number.isFinite(e.threshold))errors.push('Parâmetros inválidos: '+e.name);
  if(e.source){const source=equip.find(x=>x.id===e.source);if(!source||source.id===e.id)errors.push('Origem inválida: '+e.name);
    else if(['pump','valve','level'].includes(e.type)&&source.type!=='tank')errors.push('Origem deve ser um depósito: '+e.name);
    else if(e.type==='sensor'&&!['tank','conveyor','cylinder','motor'].includes(source.type))errors.push('Origem do sensor sem grandeza suportada.');}
 }
 if(!equip.length&&!modules.factory?.enabled&&!modules.training&&!modules.booster?.enabled)warnings.push('Nenhum equipamento. Pode testar o PLC isoladamente.');
 const io=validateMapping(modules),plc=validatePLC(modules.plc),integr=validateIntegration(modules);
 const advanced=[modules.training?validateTraining(modules.training):null,modules.booster?validateBooster(modules.booster):null,modules.factory?validateFactory(modules.factory):null,modules.network?validateNetwork(modules.network):null,modules.hmi?validateHMI(modules.hmi):null].filter(Boolean);
 errors.push(...advanced.flatMap(x=>x.errors));warnings.push(...advanced.flatMap(x=>x.warnings));
 const inputs=new Set(modules.io.mappings.filter(x=>inputAddr(x.address)).map(x=>normalizeAddr(x.address)));
 for(const l of modules.integration?.links||[])if(l.direction==='input')inputs.add(normalizeAddr(l.address));
 if(modules.pneumatic?.enabled)for(const a of Object.keys(pneumaticInputs(modules.pneumatic,initPneumatic(modules.pneumatic))))inputs.add(normalizeAddr(a));
 for(const a of [...(modules.training?trainingOwnedInputs(modules.training):[]),...(modules.booster?.enabled?BOOSTER_INPUTS:[]),...factoryOwnedInputs(modules.factory),...(modules.network?.enabled?modules.network.nodes.filter(d=>d.direction==='read').map(d=>d.tag):[])].filter(Boolean)){if(inputs.has(a))errors.push('Entrada com duas fontes: '+a);inputs.add(a);}

 return {valid:!errors.length&&io.valid&&plc.valid&&integr.valid,errors:[...errors,...io.errors,...plc.errors,...integr.errors],warnings:[...warnings,...io.warnings,...plc.warnings,...integr.warnings]};
}
const clamp=v=>Math.max(0,Math.min(100,v));
export function initPlant(modules){
 const p={plc:initRuntime(modules.plc),equipment:Object.create(null),manual:Object.create(null),events:[],lastError:'',running:false,electrical:null,pneumatic:initPneumatic(modules.pneumatic),factory:initFactory(modules.factory),network:initNetwork(modules.network),hmi:initHMI(),booster:initBooster(),training:modules.training?initTraining(modules.training):null};
 for(const e of modules.simulation.equipment)p.equipment[e.id]={value:clamp(e.initial||0),on:false,total:0};
 return p;
}
export function setManual(plant,equipment,value){
 if(direction(equipment.type)!=='input'||equipment.source)throw Error('Este equipamento é uma entrada automática ou uma saída.');
 if(['temperature','level'].includes(equipment.type)){if(!Number.isFinite(Number(value)))throw Error('Valor de entrada inválido.');plant.manual[equipment.id]=Number(value);}
 else plant.manual[equipment.id]=!!value;
}
export function stepPlant(modules,p,manualInputs={},dt=modules.simulation.settings.cycleMs){
 const v=validateSimulation(modules);if(!v.valid)throw Error(v.errors.join(' '));
 const equip=modules.simulation.equipment,bridge=readBridges(modules,p.electrical||{},p.plc.values),inputs={...manualInputs,...bridge.inputs,...pneumaticInputs(modules.pneumatic,p.pneumatic),...factoryInputs(modules.factory,p.factory),...networkInputs(modules.network,p.network),...boosterInputs(modules.booster,p.booster)};
 for(const e of equip)if(!p.equipment[e.id])p.equipment[e.id]={value:clamp(e.initial||0),on:false,total:0};
 for(const e of equip){
  const s=p.equipment[e.id],source=p.equipment[e.source];
  if(direction(e.type)==='input'){
   if(e.type==='sensor'&&source)s.on=e.mode==='below'?source.value<=e.threshold:source.value>=e.threshold;
   else if(e.type==='level'&&source)s.value=source.value;
   else if(['temperature','level'].includes(e.type))s.value=Number(p.manual[e.id]??e.initial);
   else s.on=!!p.manual[e.id];
  }
 }
 for(const m of modules.io.mappings){const e=equip.find(x=>x.id===m.equipmentId),s=p.equipment[e.id];if(direction(e.type)==='input')inputs[normalizeAddr(m.address)]=['temperature','level'].includes(e.type)?s.value:s.on;}
 if(modules.training)Object.assign(inputs,trainingInputs(modules.training,p.training,inputs));
 const before={...p.plc.values};scan(modules.plc,p.plc,inputs,dt);
 p.electrical=electricalSnapshot(modules,p.plc.values,bridge.state.result);
 const fieldOutputs=stepTraining(modules.training,p.training,p.plc.values,dt);
 if(modules.factory?.enabled)stepFactory(modules.factory,p.factory,fieldOutputs,dt);
 if(modules.network?.enabled)stepNetwork(modules.network,p.network,p.plc.values,dt);
 if(modules.booster?.enabled){
  stepBooster(modules.booster,p.booster,p.plc.values,dt);
  for(const [a,label] of [['M0','Sistema de pressurização'],['Q0.0','Bomba P-101'],['Q0.1','Bomba P-102'],['Q0.2','Bomba P-103']]){
   const value=!!p.plc.values[a];if(!!before[a]!==value)p.hmi.events.unshift({time:p.plc.elapsed,label,event:value?'MARCHA':'PARAGEM',value:Number(value),priority:'info'});
  }
 }
 if(modules.hmi)stepHMI(modules.hmi,p.hmi,p.plc.values,p.plc.elapsed);
 if(modules.pneumatic?.enabled)stepPneumatic(modules.pneumatic,p.pneumatic,p.plc.values,dt);
 for(const m of modules.io.mappings){const e=equip.find(x=>x.id===m.equipmentId);if(direction(e.type)==='output'){const state=p.equipment[e.id],a=normalizeAddr(m.address),value=p.plc.values[a];state.command=a.startsWith('AQ')?clamp(Number(value)||0)/100:(value?1:0);state.on=state.command>0;}}
 const delta=Object.create(null);
 for(const e of equip){
  const s=p.equipment[e.id],amount=e.rate*dt/1000,drive=s.command??(s.on?1:0);
  if(e.type==='conveyor'&&s.on){const next=s.value+amount*drive;s.total+=Math.floor(next/100);s.value=next%100;}
  else if(['motor','fan','cylinder'].includes(e.type))s.value=clamp(s.value+(s.on?amount*drive:-amount));
  else if(['pump','valve'].includes(e.type)&&s.on&&p.equipment[e.source])delta[e.source]=(delta[e.source]||0)+(e.mode==='below'?-amount:amount)*drive;
  else if(e.type==='tank')delta[e.id]=(delta[e.id]||0)-amount;
 }
 for(const e of equip)if(e.type==='tank')p.equipment[e.id].value=clamp(p.equipment[e.id].value+(delta[e.id]||0));
 for(const [a,b] of Object.entries(p.plc.values))if(before[a]!==b&&outputAddr(a)){p.events.unshift({time:p.plc.elapsed,address:a,value:b});p.events=p.events.slice(0,80);}
 return p;
}
