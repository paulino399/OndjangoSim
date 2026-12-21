import {evaluateDC} from '../electrical/index.js';
import {inputAddr,outputAddr,normalizeAddr} from '../plc/index.js';
import {pneumaticInputs,validatePneumatic} from '../pneumatic/index.js';
export const newIntegration=()=>({links:[]});
export function addBridge(m,componentId,address,direction,signal='contact',kind='control'){
 const c=m.electrical[kind]?.components.find(c=>c.id===componentId);if(!c)throw Error('Componente inexistente.');
 address=normalizeAddr(address);
 if(direction==='input'&&!inputAddr(address)||direction==='output'&&!outputAddr(address)||!['input','output'].includes(direction))throw Error('Direção/endereço incorreto.');
 const config=m.integration||=newIntegration(),id=crypto.randomUUID();
 config.links.push({id,componentId,address,direction,signal,kind});
 const v=validateIntegration(m);if(!v.valid){config.links.pop();throw Error(v.errors.join(' '));}return config.links.at(-1);
}
export function validateIntegration(m){
 const errors=[],warnings=[],inputs=new Set(m.io.mappings.filter(x=>inputAddr(x.address)).map(x=>normalizeAddr(x.address))),outputs=new Set(),ids=new Set();
 if(m.pneumatic?.enabled){
  const v=validatePneumatic(m.pneumatic);errors.push(...v.errors);
  for(const a of Object.keys(pneumaticInputs(m.pneumatic,{extendLimit:false,retractLimit:true,aBar:0}))){if(inputs.has(a))errors.push('Entrada com duas fontes: '+a);inputs.add(a);}
 }
 for(const l of m.integration?.links||[]){
  const c=m.electrical[l.kind]?.components.find(c=>c.id===l.componentId);
  if(!c||ids.has(l.id)||!['control','power'].includes(l.kind))errors.push('Ponte sem componente válido.');ids.add(l.id);
  if(l.direction==='input'){
   if(!inputAddr(l.address)||inputs.has(l.address))errors.push('Entrada repetida ou inválida: '+l.address);
   inputs.add(l.address);if(!['contact','energized'].includes(l.signal)||l.signal==='energized'&&l.kind!=='control')errors.push('Tipo de sinal inválido.');
  }else if(l.direction==='output'){
   const k=l.kind+'|'+l.componentId;if(!outputAddr(l.address)||outputs.has(k))errors.push('Saída/controlador de componente duplicado ou inválido.');outputs.add(k);
  }else errors.push('Direção inválida.');
 }
 if(!m.integration?.links?.length)warnings.push('Sem pontes entre esquema elétrico e PLC; pode usar o mapa de E/S virtual.');
 return {valid:!errors.length,errors,warnings};
}
export function electricalSnapshot(m,values={},previous={}){
 const control=structuredClone(m.electrical.control),power=structuredClone(m.electrical.power);
 const diagrams={control,power};
 for(const l of m.integration?.links||[])if(l.direction==='output'){const c=diagrams[l.kind]?.components.find(c=>c.id===l.componentId);if(c)c.closed=!!values[l.address];}
 const result=evaluateDC(control,previous.energized||{});
 return {control,power,result};
}
export function readBridges(m,previous={},values={}){
 const state=electricalSnapshot(m,values,previous.result||{}),inputs={};
 for(const l of m.integration?.links||[])if(l.direction==='input'){const c=state[l.kind].components.find(c=>c.id===l.componentId);if(c)inputs[l.address]=l.signal==='energized'?!!state.result.energized[l.componentId]:!!c.closed;}
 return {inputs,state};
}
