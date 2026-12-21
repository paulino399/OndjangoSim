/** Extended virtual processes. Units/thresholds are invented for teaching, never real operating parameters. */
export const ADV_BEVERAGE='lab-beverage-pro',ADV_DIESEL='lab-diesel-pro';
export const advancedScenario=c=>[ADV_BEVERAGE,ADV_DIESEL].includes(typeof c==='string'?c:c?.scenario);
export const baseScenario=c=>({[ADV_BEVERAGE]:'lab-beverage',[ADV_DIESEL]:'lab-diesel'}[typeof c==='string'?c:c?.scenario]||(typeof c==='string'?c:c?.scenario));
const sig=(a,n)=>[a,n];
export const beverageExtInputs=[
 sig('I4.0','Grades sujas disponíveis'),sig('I4.1','Espaço em grades limpas'),sig('I4.2','Lote em dosagem'),sig('I4.3','Lote em mistura'),sig('I4.4','Lote em controlo de qualidade'),sig('I4.5','Lote aprovado e espaço no depósito'),sig('I4.6','Lote rejeitado'),sig('I4.7','Palete pronta para expedição'),sig('I5.0','Destino de paletes disponível')
];
export const beverageExtOutputs=[
 sig('Q2.1','Lavadora de grades'),sig('Q2.2','Agitador de lote'),sig('Q2.3','Inspeção do lote'),sig('Q2.4','Transferência de lote aprovado'),sig('Q2.5','Descarte de lote virtual'),sig('Q2.6','Expedição de paletes')
];
export const dieselExtInputs=[
 sig('I2.0','Filtro disponível'),sig('I2.1','Pedido de manutenção virtual'),sig('I2.2','Lote em controlo de qualidade'),sig('I2.3','Lote aprovado'),sig('I2.4','Lote não conforme'),sig('I2.5','Espaço em tanque de quarentena'),sig('I2.6','Espaço em rejeitos')
];
export const dieselExtOutputs=[
 sig('Q2.0','Manutenção virtual do filtro'),sig('Q2.1','Análise de lote'),sig('Q2.2','Transferência de lote aprovado'),sig('Q2.3','Transferência de lote rejeitado')
];
export const advancedBeverageState=()=>({
 advanced:true,prepPhase:'dose',prepLevel:0,prepProgress:0,prepSerial:1,prepBatches:0,prepRejected:0,prepDiscard:0,prepInput:32,
 prepQueue:[{lot:'L000',amount:32}],forceBatchDefect:false,dirtyCrates:2,cleanCrates:2,crateWashed:0,crateReturned:0,crateWashTime:0,crateReserved:0,
 dirtyInitial:2,cleanInitial:2,returnedBottles:1,warehouse:0,dispatchedPallets:0,dispatchTime:0,trace:[],gradeLots:[],palletGrades:[],readyGradeRecords:[],
});
export const advancedDieselState=()=>({advanced:true,quarantine:0,filterLoad:0,filterServices:0,filterTime:0,qualityTime:0,qualitySerial:1,approvedLots:0,rejectedLots:0,rejectedVolume:0,forceBatchDefect:false,lotQuality:'pending',trace:[]});
const epsilon=1e-8,cap=(n,min,max)=>Math.max(min,Math.min(max,n));
export function extendedBeverageInputs(s){
 return {'I4.0':s.dirtyCrates>0,'I4.1':s.cleanCrates<6,'I4.2':s.prepPhase==='dose','I4.3':s.prepPhase==='mix','I4.4':s.prepPhase==='quality','I4.5':s.prepPhase==='release'&&s.product<60-epsilon,'I4.6':s.prepPhase==='reject','I4.7':s.warehouse>0,'I5.0':s.operator.destination};
}
export function extendedDieselInputs(s){
 return {'I2.0':s.filterLoad<100-epsilon,'I2.1':s.filterLoad>=100-epsilon,'I2.2':s.phase==='quality','I2.3':s.phase==='release','I2.4':s.phase==='reject','I2.5':s.quarantine<100-epsilon,'I2.6':s.waste<100-epsilon};
}
export function advancedBeverageCommands(add){
 add('Q2.1','Lavar grade retornada',['I4.0','I4.1']);
 add('Q2.2','Misturar lote didático',['I4.3']);
 add('Q2.3','Inspecionar lote',['I4.4']);
 add('Q2.4','Liberar lote conforme',['I4.5']);
 add('Q2.5','Descartar lote rejeitado',['I4.6']);
 add('Q2.6','Expedir palete',['I4.7','I5.0']);
}
export function advancedDieselCommands(add){
 add('Q2.0','Serviço virtual do filtro',['I2.1']);
 add('Q2.1','Analisar lote em quarentena',['I2.2']);
 add('Q2.2','Liberar lote conforme',['I2.3']);
 add('Q2.3','Desviar lote não conforme',['I2.4','I2.6']);
}
const addTrace=(s,row)=>{s.trace.unshift({time:s.time,...row});s.trace=s.trace.slice(0,80);};
const lotId=(n)=>'L'+String(n).padStart(3,'0');
export function stepExtendedBeverage(s,v,dt,event){
 if(s.prepPhase==='dose'&&v['Q0.1']&&s.operator.source){
  const n=Math.min(24-s.prepLevel,dt*.012);s.prepLevel+=n;s.prepInput+=n;s.actual['Q0.1']=n>epsilon;
  if(s.prepLevel>=24-epsilon){s.prepPhase='mix';s.prepProgress=0;}
 }else if(s.prepPhase==='mix'&&v['Q2.2']){
  s.actual['Q2.2']=true;s.prepProgress+=dt;if(s.prepProgress>=1200){s.prepPhase='quality';s.prepProgress=0;}
 }else if(s.prepPhase==='quality'&&v['Q2.3']){
  s.actual['Q2.3']=true;s.prepProgress+=dt;
  if(s.prepProgress>=650){s.prepPhase=s.forceBatchDefect||s.prepSerial%7===0?'reject':'release';s.forceBatchDefect=false;s.prepProgress=0;event(s,'Controlo '+lotId(s.prepSerial)+': '+(s.prepPhase==='release'?'conforme.':'rejeitado.'));}
 }else if(s.prepPhase==='release'&&v['Q2.4']){
  const n=Math.min(s.prepLevel,60-s.product,dt*.012);s.actual['Q2.4']=n>epsilon;s.product+=n;s.prepared+=n;s.prepLevel-=n;
  const lot=lotId(s.prepSerial),last=s.prepQueue.at(-1);if(n>epsilon){if(last?.lot===lot)last.amount+=n;else s.prepQueue.push({lot,amount:n});}
  if(s.prepLevel<=epsilon){s.prepLevel=0;s.prepBatches++;addTrace(s,{type:'Lote',id:lot,status:'Conforme',lots:lot});s.prepSerial++;s.prepPhase='dose';event(s,'Lote '+lot+' transferido ao depósito de enchimento.');}
 }else if(s.prepPhase==='reject'&&v['Q2.5']){
  const n=Math.min(s.prepLevel,dt*.014);s.prepLevel-=n;s.prepDiscard+=n;s.actual['Q2.5']=n>epsilon;
  if(s.prepLevel<=epsilon){s.prepLevel=0;s.prepRejected++;addTrace(s,{type:'Lote',id:lotId(s.prepSerial),status:'Rejeitado',lots:lotId(s.prepSerial)});s.prepSerial++;s.prepPhase='dose';}
 }
 if(v['Q2.1']&&s.dirtyCrates>0&&s.cleanCrates<6){s.actual['Q2.1']=true;s.crateWashTime+=dt;if(s.crateWashTime>=900){s.crateWashTime=0;s.dirtyCrates--;s.cleanCrates++;s.crateWashed++;}}
 if(v['Q2.6']&&s.warehouse>0&&s.operator.destination){s.actual['Q2.6']=true;s.dispatchTime+=dt;if(s.dispatchTime>=900){s.dispatchTime=0;s.warehouse--;s.dispatchedPallets++;event(s,'Palete expedida para o armazém virtual.');}}
}
export function recordBottleFeed(s){s.returnedBottles++;if(s.returnedBottles%24===0){s.dirtyCrates++;s.crateReturned++;}}
export function assignBottleLot(s,b){
 let needed=1,used=[];
 while(needed>epsilon&&s.prepQueue.length){const q=s.prepQueue[0],n=Math.min(q.amount,needed);if(n>epsilon)used.push(q.lot);q.amount-=n;needed-=n;if(q.amount<epsilon)s.prepQueue.shift();}
 b.lots=used;
}
export function packBottle(s,b,event){
 if(s.gradeSlots===0){s.cleanCrates--;s.crateReserved=1;}
 s.gradeLots.push(...(b.lots||['L000']));
}
export function finishGrade(s){
 s.crateReserved=0;const id='G'+String(s.grades).padStart(4,'0'),lots=[...new Set(s.gradeLots)].join(' + ');s.gradeLots=[];s.readyGradeRecords.push(id);addTrace(s,{type:'Grade 24',id,status:'Completa',lots});
}
export function palletizeGrade(s,event){
 const id=s.readyGradeRecords.shift();if(id)s.palletGrades.push(id);
 if(s.palletLoad===0){s.warehouse++;addTrace(s,{type:'Palete 96',id:'P'+String(s.pallets).padStart(4,'0'),status:'Armazenada',lots:s.palletGrades.join(' + ')});s.palletGrades=[];}
}
export function extendedBeverageInvariants(s){
 return {materials:Math.abs(s.prepInput-s.prepared-s.prepLevel-s.prepDiscard)<1e-6&&Math.abs(s.prepQueue.reduce((n,x)=>n+x.amount,0)-s.product)<1e-6,
 crates:s.dirtyCrates>=0&&s.cleanCrates>=0&&s.cleanCrates<=6&&s.dirtyInitial+s.crateReturned===s.dirtyCrates+s.crateWashed&&s.cleanInitial+s.crateWashed===s.cleanCrates+s.grades+s.crateReserved,
 warehouse:s.warehouse>=0&&s.warehouse<=3&&s.pallets===s.warehouse+s.dispatchedPallets&&s.readyGradeRecords.length===s.readyGrades&&s.palletGrades.length===s.palletLoad,
 };
}
export function stepExtendedDiesel(s,v,dt,event){
 const before=s.phase,h=dt/1000;let delta=0;s.flow=0;
 const set=(...a)=>a.forEach(k=>s.actual[k]=true);
 const filterOK=s.filterLoad<100-epsilon;
 if(v['Q2.0']&&!filterOK){set('Q2.0');s.filterTime+=dt;if(s.filterTime>=900){s.filterTime=0;s.filterLoad=0;s.filterServices++;event(s,'Serviço virtual do filtro concluído.');}}
 const rotor=!!v['Q0.1']&&s.phase==='separate'&&s.raw>epsilon&&filterOK;
 s.speed=cap(s.speed+(rotor?h*1.5:-h*2.5),0,1);if(rotor)set('Q0.1');
 if(s.phase==='receive'&&s.operator.source&&v['Q0.0']&&v['Q1.0']){
  delta=Math.min(s.high-s.raw,18*h);s.raw+=delta;s.loaded+=delta;s.flow=delta/h;if(delta>epsilon)set('Q0.0','Q1.0');
  if(s.raw>=s.high-epsilon)s.phase='separate';
 }else if(s.phase==='separate'&&rotor&&s.speed>=.98&&v['Q1.1']&&v['Q1.2']){
  delta=Math.min(s.raw,18*h,(100-s.quarantine)/.9,(100-s.waste)/.1,(100-s.filterLoad)/2.0);
  s.raw-=delta;s.quarantine+=delta*.9;s.waste+=delta*.1;s.totalSeparated+=delta;s.filterLoad=cap(s.filterLoad+delta*2,0,100);s.flow=delta/h;
  if(delta>epsilon)set('Q1.1','Q1.2');
  if(s.raw<=epsilon){s.raw=0;s.phase='quality';s.qualityTime=0;s.lotQuality='pending';}
 }else if(s.phase==='quality'&&v['Q2.1']){
  set('Q2.1');s.qualityTime+=dt;
  if(s.qualityTime>=950){const bad=s.forceBatchDefect||s.qualitySerial%4===0;s.forceBatchDefect=false;s.phase=bad?'reject':'release';s.lotQuality=bad?'rejected':'approved';event(s,'Análise virtual '+lotId(s.qualitySerial)+': '+s.lotQuality+'.');}
 }else if(s.phase==='release'&&v['Q2.2']){
  delta=Math.min(s.quarantine,100-s.clean,22*h);s.quarantine-=delta;s.clean+=delta;s.flow=delta/h;if(delta>epsilon)set('Q2.2');
  if(s.quarantine<=epsilon){s.quarantine=0;s.approvedLots++;addTrace(s,{type:'Lote',id:lotId(s.qualitySerial),status:'Aprovado',lots:'Tanque tratado'});s.phase='discharge';}
 }else if(s.phase==='reject'&&v['Q2.3']){
  delta=Math.min(s.quarantine,100-s.waste,22*h);s.quarantine-=delta;s.waste+=delta;s.rejectedVolume+=delta;s.flow=delta/h;if(delta>epsilon)set('Q2.3');
  if(s.quarantine<=epsilon){s.quarantine=0;s.rejectedLots++;addTrace(s,{type:'Lote',id:lotId(s.qualitySerial),status:'Rejeitado',lots:'Tanque de rejeitos'});s.phase='discharge';}
 }else if(s.phase==='discharge'){
  if(s.operator.destination&&v['Q1.3']&&v['Q1.4']){delta=Math.min(s.clean,24*h);s.clean-=delta;s.delivered+=delta;s.flow=delta/h;if(delta>epsilon)set('Q1.3','Q1.4');}
  if(v['Q1.5']){delta=Math.min(s.waste,18*h);s.waste-=delta;s.collected+=delta;if(delta>epsilon)set('Q1.5');}
  if(s.clean<=epsilon&&s.waste<=epsilon){s.clean=0;s.waste=0;s.cycles++;s.qualitySerial++;s.phase='receive';s.lotQuality='pending';event(s,'Ciclo virtual '+s.cycles+' concluído.');}
 }
 if(before!==s.phase)event(s,'Fase virtual: '+s.phase+'.');s.count=s.delivered;
}
export function extendedDieselInvariants(s){
 return {bounds:[s.raw,s.clean,s.waste,s.quarantine,s.filterLoad].every(x=>x>=-epsilon&&x<=100+epsilon),
 conservation:Math.abs(s.loaded-s.raw-s.clean-s.waste-s.quarantine-s.delivered-s.collected)<1e-6,
 quality:s.delivered+s.clean<=s.totalSeparated*.9-s.rejectedVolume+1e-6};
}
