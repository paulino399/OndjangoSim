import {isFive,WASH,PACK,STORE,DRILL,WEIGH,fiveMetrics} from './five-labs.js';
import {isThreeLab,threeMetrics,LIFT} from './three-labs.js';
/** Live SCADA history, derived only from simulated time and field state. */
export const initTelemetry=()=>({samples:[],lastSample:-1000,runTime:0,runCycles:0,alarms:{},alarmHistory:[],transitions:0});
export function processSeries(s){
 if(isFive(s.kind))return fiveMetrics(s).filter(x=>({[WASH]:["count","water"],[PACK]:["count","quantity","rejected"],[STORE]:["occupancy","stored","retrieved"],[DRILL]:["count","depth","clamp"],[WEIGH]:["weight","target","count"]}[s.kind]||[]).includes(x.id)).map((x,i)=>({id:x.id,name:x.label,value:Number(x.value),unit:x.unit,color:["#69dba6","#57c9d6","#e4b85e"][i]}));
 if(isThreeLab(s.kind))return threeMetrics(s).filter(x=>['count','small','large','position','doors','speed'].includes(x.id)).slice(0,3).map((x,i)=>({id:x.id,name:x.label,value:Number(x.value),unit:x.unit,color:['#69dba6','#57c9d6','#e4b85e'][i]}));
 switch(s.kind){
 case 'lab-beverage':return [{id:'product',name:'Depósito enchimento',value:s.product,max:60,unit:'doses',color:'#57c9d6'},{id:'good',name:'Produção conforme',value:s.good,unit:'un.',color:'#69dba6'},...(s.advanced?[{id:'prep',name:'Lote em preparação',value:s.prepLevel,max:60,unit:'doses',color:'#e4b85e'}]:[])];
 case 'lab-diesel':return [{id:'raw',name:'Tanque bruto',value:s.raw,max:100,unit:'u.v.',color:'#e4b85e'},{id:'clean',name:'Tanque tratado',value:s.clean,max:100,unit:'u.v.',color:'#69dba6'},...(s.advanced?[{id:'quarantine',name:'Quarentena',value:s.quarantine,max:100,unit:'u.v.',color:'#57c9d6'},{id:'filter',name:'Saturação virtual',value:s.filterLoad,max:100,unit:'%',color:'#f18b81'}]:[{id:'waste',name:'Rejeitos',value:s.waste,max:100,unit:'u.v.',color:'#f18b81'}])];
 case 'lab-sort':return s.bins.map((n,i)=>({id:'bin'+i,name:['Via A','Via B','Via C'][i],value:n,unit:'un.',color:['#f18b81','#e4b85e','#69dba6'][i]}));
 case 'lab-mix':return [{id:'a',name:'Componente A',value:s.a,max:70,unit:'u.v.',color:'#57c9d6'},{id:'b',name:'Componente B',value:s.b,max:70,unit:'u.v.',color:'#e4b85e'},{id:'level',name:'Mistura',value:s.a+s.b,max:70,unit:'u.v.',color:'#69dba6'}];
 case 'lab-parking':return [{id:'occupied',name:'Ocupação',value:s.occupied,max:8,unit:'vagas',color:'#69dba6'},{id:'free',name:'Livres',value:s.capacity-s.occupied,max:8,unit:'vagas',color:'#57c9d6'}];
 default:return [];
 }
}
const alarm=(id,on,title,severity='warning')=>({id,on:!!on,title,severity});
function conditions(s,v){
 const a=[alarm('safety',!v['I0.2'],'Proteção / rearme necessário','critical'),alarm('overload',!v['I0.3'],'Proteção motor disparada','critical')];
 if(s.kind==='lab-beverage'){
  a.push(alarm('source',!s.operator.source,'Preparação indisponível'),alarm('feed',!s.operator.feed,'Alimentação de vazios suspensa'),alarm('stock',s.product<1,'Depósito de produto sem dose'),alarm('grades',s.readyGrades>=2,'Acumulação de grades'));
  if(s.advanced)a.push(alarm('crate',s.cleanCrates===0&&s.gradeSlots===0,'Sem grade limpa disponível'),alarm('batch',s.prepPhase==='reject','Lote de preparação não conforme','critical'),alarm('warehouse',s.warehouse>=3,'Armazém de paletes cheio'),alarm('dispatch',!s.operator.destination,'Destino da expedição indisponível'));
 }else if(s.kind==='lab-diesel'){
  a.push(alarm('source',!s.operator.source,'Origem virtual indisponível'),alarm('dest',!s.operator.destination,'Destino virtual indisponível'));
  if(s.advanced)a.push(alarm('filter',s.filterLoad>=100-1e-8,'Filtro virtual saturado'),alarm('quarantine',s.phase==='reject','Lote em quarentena não conforme','critical'));
 }else if(s.kind==='lab-mix')a.push(alarm('source',!s.operator.source,'Origem indisponível'),alarm('dest',!s.operator.destination,'Destino indisponível'));
 else if(s.kind==='lab-sort')a.push(alarm('feed',!s.operator.feed,'Alimentação suspensa'),alarm('sort',s.blocked,'Comandos de triagem incompatíveis','critical'));
 else if(isFive(s.kind)){a.push(alarm('interlock',s.blocked,'Interbloqueio virtual ativo','critical'),alarm('feed',!s.operator.feed,'Alimentação automática suspensa'));if(s.kind===WASH)a.push(alarm('water',!s.operator.water,'Água indisponível'));if([PACK,WEIGH].includes(s.kind))a.push(alarm('source',!s.operator.source,'Matéria-prima indisponível'));}
 else if(isThreeLab(s.kind))a.push(alarm('interlock',s.blocked,'Interbloqueio virtual ativo','critical'),alarm('feed',!s.operator.feed,'Alimentação automática suspensa'));
 else if(s.kind==='lab-parking')a.push(alarm('capacity',s.occupied>=s.capacity,'Parque cheio'));
 return a;
}
function log(t,row){t.alarmHistory.unshift(row);t.alarmHistory=t.alarmHistory.slice(0,100);t.transitions++;}
export function stepTelemetry(s,v,dt){
 const t=s.telemetry||(s.telemetry=initTelemetry());
 if(s.active){t.runTime+=dt;if(Object.entries(s.actual).some(([k,on])=>k!=='Q0.2'&&on))t.runCycles++;}
 for(const a of conditions(s,v)){
  const old=t.alarms[a.id];
  if(a.on&&!old?.active){const row={id:a.id,title:a.title,severity:a.severity,active:true,ack:false,since:s.time};t.alarms[a.id]=row;log(t,{time:s.time,action:'ATIVO',id:a.id,title:a.title,severity:a.severity});}
  else if(!a.on&&old?.active){old.active=false;old.ended=s.time;log(t,{time:s.time,action:'CESSOU',id:a.id,title:a.title,severity:a.severity});}
 }
 if(s.time-t.lastSample>=1000){t.lastSample=s.time;t.samples.push({time:s.time,values:Object.fromEntries(processSeries(s).map(x=>[x.id,x.value]))});if(t.samples.length>120)t.samples.shift();}
}
export function acknowledgeAlarms(s){const t=s.telemetry;if(!t)return;for(const a of Object.values(t.alarms))if(a.active&&!a.ack){a.ack=true;log(t,{time:s.time,action:'RECONHECIDO',id:a.id,title:a.title,severity:a.severity});}}
export function telemetrySummary(s){
 const t=s.telemetry||initTelemetry(),run=t.runTime/1000;return {run,rate:run?s.count*60/run:0,quality:s.kind==='lab-beverage'?(s.good+s.rejected?s.good/(s.good+s.rejected)*100:0):s.kind==='lab-sort'?(s.count?(s.count-s.wrong)/s.count*100:0):null,alarms:Object.values(t.alarms).filter(x=>x.active).length,unack:Object.values(t.alarms).filter(x=>x.active&&!x.ack).length};
}
