import {washGrafcet} from '../academy/five-grafcet.js';
import {WASH} from '../academy/five-labs.js';
import {isFive,fiveSuccess} from '../academy/five-labs.js';
import {isTimedLab,vision,pulseMs} from '../academy/timed-labs.js';
import {isThreeLab,SED,LIFT,SORT_BOX} from '../academy/three-labs.js';
import {ACADEMY_LABS,isAcademy,baseScenario,advancedScenario,academyProfile,academyAuxInputs,academyOutputs,academyVars,academyProgram,academyST,validAcademyConfig,initAcademy,academyInputs,stepAcademy,academyInvariants} from '../academy/index.js';
import {rung,contact,makeVariable,initRuntime} from '../plc/index.js';
import {factoryExample,industrialFactoryExample,createObject,newFactory} from '../factory/index.js';
import {FILL_SCENARIO,FILL_MS,initFilling,fillSensor,stepFilling,bottleAtNozzle} from '../filling/index.js';
export const LABS=[
 ...ACADEMY_LABS,
 {id:FILL_SCENARIO,code:'FL-301',name:'Linha de enchimento de garrafas',level:'Intermédio',duration:'20–30 min',description:'Encha garrafas em ciclo automático. O sensor posiciona cada garrafa, o TON controla a válvula e a esteira retoma a marcha.',goal:'Programar o ciclo automático de enchimento com temporizador TON de 3 segundos e interbloqueios de marcha e proteção.',icon:'filling'},
 {id:'lab-conveyor',code:'CV-101',name:'Transportador de caixas',level:'Iniciação',duration:'15–25 min',description:'Comande um transportador com auto-retenção, paragem e proteção. Verifique a passagem de caixas pelo sensor.',goal:'Criar um comando de marcha/paragem que não reinicie sozinho após uma paragem de emergência.',icon:'conveyor'},
 {id:'lab-robot',code:'RB-201',name:'Célula de paletização',level:'Intermédio',duration:'25–35 min',description:'Coordene o transportador e o robô numa célula de produção com descarga de caixas e paletes.',goal:'Autorizar o robô e a alimentação apenas durante a marcha e executar operações de paletização.',icon:'robot'}
];
export const INPUTS=[['I0.0','S1 · Marcha NA'],['I0.1','S2 · Paragem NF (1 = saudável)'],['I0.2','SR1 · Relé de segurança OK'],['I0.3','FR1 · Proteção motor OK'],['I0.4','B1 · Caixa presente'],['I0.5','S3 · Rearme']];
export const TRAINING_INPUTS=INPUTS.filter(([a])=>a!=='I0.4').map(([a])=>a);
export const trainingOwnedInputs=c=>isAcademy(c)?inputList(c).map(([a])=>a):c?.scenario===FILL_SCENARIO?INPUTS.map(([a])=>a):TRAINING_INPUTS;
export const inputList=c=>isAcademy(c)?[...INPUTS.filter(([a])=>a!=='I0.4'),...academyAuxInputs(c)]:INPUTS.map(([a,n])=>[a,c?.scenario===FILL_SCENARIO&&a==='I0.4'?'B1 · Garrafa presente':n]);
export const isFilling=c=>c?.scenario===FILL_SCENARIO;
export const FAULTS=[['stop-open','Circuito de paragem aberto'],['overload','Proteção térmica disparada'],['contactor','Falha de acionamento do contactor'],['sensor','Sensor de presença bloqueado a 0']];
export function outputList(c){if(isAcademy(c))return academyOutputs(c);return [['Q0.0','KM1 · Transportador'],['Q0.1',c?.scenario==='lab-robot'?'Y1 · Robô autorizado':isFilling(c)?'YV1 · Válvula de enchimento':'H1 · Marcha'],['Q0.2','H2 · Falha']];}
export function validateTraining(c){const valid=!!c&&LABS.some(l=>l.id===c.scenario)&&['practice','reference','diagnostic'].includes(c.mode)&&(!isAcademy(c)||validAcademyConfig(c));return {valid,errors:valid?[]:['Configuração de laboratório inválida.'],warnings:[]};}
export function initTraining(c){return {start:false,stop:false,estop:false,armed:true,reset:false,fault:c?.mode==='diagnostic'?'contactor':'',repaired:false,attempts:0,measurements:[],actual:false,robot:false,sensor:false,sourceSensor:false,blocked:false,events:[],filling:isFilling(c)?initFilling():null,academy:isAcademy(c)?initAcademy(c):null};}
export function trainingInputs(c,s,raw={}){
 if(!c||!s)return {};
 if(s.estop)s.armed=false;else if(s.reset)s.armed=true;
 const academy=isAcademy(c)?academyInputs(c,s.academy):{};s.sourceSensor=isAcademy(c)?!!academy['I0.4']:isFilling(c)?fillSensor(s.filling):!!raw['I0.4'];s.sensor=s.fault==='sensor'?false:s.sourceSensor;
 if(s.fault==='sensor'&&isAcademy(c)){if(baseScenario(c)==='lab-diesel')academy['I1.5']=false;if(c.scenario==='lab-mix')academy['I1.0']=false;}
 return {...academy,'I0.0':s.start,'I0.1':!s.stop&&s.fault!=='stop-open','I0.2':!s.estop&&s.armed,'I0.3':s.fault!=='overload','I0.4':s.sensor,'I0.5':s.reset};
}
export function trainingOutputs(c,s,v){
 if(!c||!s)return v;
 const permitted=!!v['I0.1']&&!!v['I0.2']&&!!v['I0.3'];
 if(isAcademy(c)){const effective={...v};const allowed=permitted&&s.fault!=='contactor';for(const [a] of academyOutputs(c))if(a!=='Q0.2')effective[a]=a.startsWith('AQ')?(allowed?Number(v[a])||0:0):allowed&&!!v[a];s.blocked=!allowed&&academyOutputs(c).some(([a])=>a!=='Q0.2'&&!!v[a]);effective['Q0.2']=!!v['Q0.2']||s.blocked;return effective;}
 const drive=permitted&&!!v['Q0.0']&&s.fault!=='contactor';
 s.actual=drive;
 if(isFilling(c)){const valve=permitted&&!!v['Q0.1']&&!drive&&s.sourceSensor&&s.fault!=='contactor';s.blocked=(!!v['Q0.0']&&!drive)||(!!v['Q0.1']&&!valve);return {...v,'Q0.0':drive,'Q0.1':valve,'Q0.2':!!v['Q0.2']||s.blocked};}
 s.robot=c.scenario==='lab-robot'&&drive&&!!v['Q0.1'];s.blocked=!!v['Q0.0']&&!drive;
 return {...v,'Q0.0':drive,'Q0.1':c.scenario==='lab-robot'?s.robot:drive,'Q0.2':!!v['Q0.2']||s.blocked};
}
export function stepTraining(c,s,v,dt){
 if(!c||!s)return v;const effective=trainingOutputs(c,s,v);
 if(isAcademy(c)){stepAcademy(c,s.academy,effective,dt);s.actual=Object.values(s.academy.actual).some(Boolean);const commanded=academyOutputs(c).some(([a])=>a!=='Q0.2'&&!!v[a]);s.blocked=s.blocked||s.academy.blocked||(commanded&&!s.actual&&s.fault==='contactor');s.academy.actual['Q0.2']=!!effective['Q0.2']||s.blocked;}
 if(isFilling(c))stepFilling(s.filling,{motor:effective['Q0.0'],valve:effective['Q0.1'],enabled:!!v['M0.0']},dt);
 return effective;
}
export function trainingControl(s,cmd){
 if(cmd==='start')s.start=true;
 else if(cmd==='stop')s.stop=true;
 else if(cmd==='emergency'){s.estop=!s.estop;if(s.estop)s.armed=false;}
 else if(cmd==='reset')s.reset=true;
 else throw Error('Comando de laboratório desconhecido.');
}
export function clearTrainingPulses(s){if(s){s.start=false;s.stop=false;s.reset=false;if(s.academy?.kind===SED)s.academy.operator.init=false;}}
export function trainingMeasure(s,v,point){
 const i=trainingInputsPreview(s);const value=/^plc:AQ\d+(?:\.\d+)?$/.test(point)?Number(v[point.slice(4)]||0)/1000:/^field:AQ\d+(?:\.\d+)?$/.test(point)&&s.academy?Number(s.academy.actual[point.slice(6)]||0)/1000:/^plc:[IQ]\d+\.\d+$/.test(point)?v[point.slice(4)]?24:0:/^field:Q\d+\.\d+$/.test(point)&&s.academy?s.academy.actual[point.slice(6)]?24:0:point==='supply'?24:point==='stop'?i['I0.1']?24:0:point==='safety'?i['I0.2']?24:0:point==='overload'?i['I0.3']?24:0:point==='plc-out'?v['Q0.0']?24:0:point==='contactor'?(s.academy?s.academy.actual['Q0.0']:s.actual)?24:0:point==='sensor'?s.sensor?24:0:point==='sensor-physical'?s.sourceSensor?24:0:null;
 if(value===null)throw Error('Ponto de medição inválido.');const result={point,value};s.measurements.unshift(result);s.measurements=s.measurements.slice(0,20);return result;
}
function trainingInputsPreview(s){return {'I0.1':!s.stop&&s.fault!=='stop-open','I0.2':!s.estop&&s.armed,'I0.3':s.fault!=='overload'};}
export const MEASURE_POINTS=[['supply','X1:1 · Alimentação 24 V'],['stop','X1:2 · Circuito STOP'],['safety','X1:3 · Relé de segurança'],['overload','X1:4 · Proteção térmica'],['plc-out','X2:1 · Saída PLC Q0.0'],['contactor','X2:2 · Retorno KM1'],['sensor','X1:5 · Entrada do sensor'],['sensor-physical','B1 · Estado físico simulado']];
export function repairTraining(s,guess){s.attempts++;if(!s.fault||guess!==s.fault)return false;s.fault='';s.repaired=true;return true;}
export function labVariables(c){return [...inputList(c),...outputList(c),...(isAcademy(c)?academyVars(c):isFilling(c)?[['M0.0','Sistema em marcha'],['T1','TON · Enchimento concluído']]:[])].map(([a,n])=>makeVariable(a,n,/^(AI|AQ)/.test(a)?0:a==='I0.1'||a==='I0.2'||a==='I0.3'));}
export function referenceProgram(c,language='LD'){
 if(c.scenario===WASH&&language==='GRAFCET')return washGrafcet();
 const plc={language,networks:[],variables:labVariables(c),st:'',steps:[],watch:labVariables(c).map(x=>x.address).slice(0,50)};
 if(isAcademy(c)){const networks=academyProgram(c);if(language==='ST'&&!isThreeLab(c))plc.st=academyST(networks);else {plc.language='LD';plc.networks=networks;}return plc;}
 if(isFilling(c)){
  // TON is an LD instruction in this educational runtime. Do not silently fake ST timing.
  plc.language='LD';
  const no=a=>contact(a),nc=a=>contact(a,'NC');
  const net=(a,name,branches,type='COIL',preset=1000)=>({...rung(a),name,branches,action:{...rung(a).action,type,address:a,preset}});
  const safe=()=>[no('I0.1'),no('I0.2'),no('I0.3')];
  plc.networks=[
   net('M0.0','Marcha e auto-retenção',[[no('I0.0'),...safe()],[no('M0.0'),...safe()]]),
   net('T1','Tempo de enchimento',[[no('M0.0'),no('I0.4')]],'TON',FILL_MS),
   net('Q0.1','Abrir válvula',[[no('M0.0'),no('I0.4'),nc('T1')]]),
   net('Q0.0','Transportar garrafas',[[no('M0.0'),nc('I0.4')],[no('M0.0'),no('T1')]]),
   net('Q0.2','Falha de proteção',[[nc('I0.2')],[nc('I0.3')]])
  ];return plc;
 }
 if(language==='ST'){plc.st='Q0.0 := (I0.0 OR Q0.0) AND I0.1 AND I0.2 AND I0.3;\nQ0.1 := Q0.0;\nQ0.2 := NOT (I0.2 AND I0.3);';return plc;}
 const make=(addr,name,branches)=>({...rung(addr),name,branches});
 const no=a=>contact(a),nc=a=>contact(a,'NC');
 plc.networks=[make('Q0.0','Permissão de marcha',[[no('I0.0'),no('I0.1'),no('I0.2'),no('I0.3')],[no('Q0.0'),no('I0.1'),no('I0.2'),no('I0.3')]]),make('Q0.1','Autorização de operação',[[no('Q0.0')]]),make('Q0.2','Sinalização de falha',[[nc('I0.2')],[nc('I0.3')]])];
 return plc;
}
export function emptyLabProgram(c,language='LD'){return {language,...(language==='GRAFCET'?{grafcet:{steps:[],transitions:[]}}:{}),networks:[],variables:labVariables(c),st:'',steps:[],watch:labVariables(c).map(x=>x.address).slice(0,50)};}
export function trainingFactory(scenario){
 if(scenario===FILL_SCENARIO||isAcademy(scenario))return newFactory();
 const f=scenario==='lab-robot'?industrialFactoryExample():factoryExample();
 f.environment='warehouse';f.objects=f.objects.filter(o=>o.type!=='button');
 const sensor=f.objects.find(o=>o.type==='sensor');if(sensor)sensor.tag='I0.4';
 if(scenario==='lab-conveyor'){
  const add=(type,x,z,props={})=>f.objects.push({...createObject(type,f.objects.length),x,z,...props});
  add('cabinet',6.5,2.1,{name:'CP-101 · Quadro de controlo'});
  add('crate',3.6,4,{name:'Caixa inicial'});add('crate',5.5,4,{name:'Caixa inicial'});
  add('lamp',8.5,2,{tag:'Q0.2',name:'H2 · Falha'});
  add('rack',4.2,.75,{name:'Stock de entrada',width:5,depth:1,height:3.2});add('rack',10.4,.75,{name:'Stock de saída',width:5,depth:1,height:3.2});
 }else{
  const add=(type,x,z,props={})=>f.objects.push({...createObject(type,f.objects.length),x,z,...props});
  add('rack',4.5,.7,{name:'Armazém',width:6,depth:1,height:3.2});
 }
 return f;
}
// Runs actual scans on a fresh isolated session. An unsafe PLC command is a failing
// criterion even when the virtual field interlock independently removes motor power.
export function assessLab(modules,initPlant,stepPlant){
 const c=modules.training;if(!c)throw Error('Projeto sem cenário de laboratório.');
 if(isThreeLab(c))return assessThree(modules,initPlant,stepPlant);
 if(isAcademy(c))return assessAcademy(modules,initPlant,stepPlant);
 if(isFilling(c))return assessFilling(modules,initPlant,stepPlant);
 const p=initPlant({...modules,training:{...c,mode:'practice'}}),cfg={...modules,training:{...c,mode:'practice'}};
 const checks=[];const q=()=>!!p.plc.values['Q0.0'];const advance=(n=1)=>{for(let i=0;i<n;i++){stepPlant(cfg,p,{},100);clearTrainingPulses(p.training);}};
 const record=(name,ok,detail)=>checks.push({name,ok:!!ok,detail});
 try{
  advance();record('Repouso seguro',!q()&&!p.training.actual,'Sem ordem de marcha no início.');
  trainingControl(p.training,'start');advance();record('Arranque por impulso',q()&&p.training.actual,'Q0.0 e acionamento físico virtual após START.');
  advance(3);record('Auto-retenção',q()&&p.training.actual,'Manter a marcha após libertar START.');
  trainingControl(p.training,'stop');advance();record('Paragem normal',!q()&&!p.training.actual,'STOP deve desligar o comando, não apenas o atuador.');
  advance(2);record('Sem rearranque',!q(),'Libertar STOP não deve voltar a arrancar.');
  trainingControl(p.training,'start');advance();trainingControl(p.training,'emergency');advance();record('Paragem de emergência',!q()&&!p.training.actual,'Cadeia de emergência aberta, saída PLC desligada.');
  trainingControl(p.training,'emergency');advance();trainingControl(p.training,'reset');advance(2);record('Rearme sem marcha automática',!q()&&!p.training.actual,'Rearme da segurança não é uma ordem de marcha.');
  trainingControl(p.training,'start');advance();p.training.fault='overload';advance();record('Proteção motor',!q()&&!p.training.actual,'Proteção disparada desliga a saída.');
  p.training.fault='';advance();trainingControl(p.training,'start');advance(140);const cycles=Object.values(p.factory.robots).reduce((a,r)=>a+r.cycles,0);record(c.scenario==='lab-robot'?'Paletização executada':'Transporte de uma caixa',c.scenario==='lab-robot'?cycles>0:p.factory.completed>0,c.scenario==='lab-robot'?cycles+' operações do robô':p.factory.completed+' caixas recolhidas');
 }catch(e){record('Execução do programa',false,e.message);}
 return {checks,passed:checks.filter(x=>x.ok).length,total:9,complete:checks.length===9&&checks.every(x=>x.ok)};
}

function assessFilling(modules,initPlant,stepPlant){
 const cfg={...modules,training:{...modules.training,mode:'practice'}};
 const p=initPlant(cfg),s=p.training,f=s.filling,v=()=>p.plc.values;
 const advance=(n=1)=>{for(let i=0;i<n;i++){stepPlant(cfg,p,{},100);clearTrainingPulses(s);}};
 const cmd=(a)=>{trainingControl(s,a);advance();};const checks=[];
 const record=(name,ok,detail)=>checks.push({name,ok:!!ok,detail});
 const off=()=>!v()['Q0.0']&&!v()['Q0.1']&&!f.motor&&!f.valve;
 try{
  advance();record('Repouso seguro',off(),'Motor e válvula desligados.');
  cmd('start');record('Posicionamento e enchimento',!!v()['I0.4']&&!v()['Q0.0']&&f.valve,'Sensor presente, motor desligado, válvula aberta.');
  advance(9);record('Enchimento temporizado',f.valve&&bottleAtNozzle(f)?.fill>.25&&bottleAtNozzle(f)?.fill<.5,'O volume aumenta durante o TON, sem arrancar.');
  advance(20);record('Fim do tempo e avanço',!!v()['T1']&&!f.valve&&f.motor,'Ao fim de 3 s, fecho da válvula e retoma do motor.');
  advance(15);record('Reposição automática do ciclo',f.valve&&!!v()['I0.4']&&!v()['Q0.0']&&!v()['T1'],'Nova garrafa detetada; TON reiniciado.');
  cmd('stop');advance(2);record('STOP sem rearranque',off(),'Paragem normal sem rearranque.');
  cmd('start');cmd('emergency');record('Paragem de emergência',off(),'Cadeia de emergência remove ambos os comandos.');
  cmd('emergency');cmd('reset');advance(2);record('Rearme sem marcha automática',off(),'Libertação e rearme não equivalem a START.');
  // Run a fresh cycle to avoid partial bottle effects after stopping.
  const p2=initPlant(cfg);trainingControl(p2.training,'start');let interlock=true;
  for(let i=0;i<220;i++){stepPlant(cfg,p2,{},100);clearTrainingPulses(p2.training);if(p2.plc.values['Q0.0']&&p2.plc.values['Q0.1'])interlock=false;}
  record('Produção contínua sem conflito',p2.training.filling.good>=2&&p2.training.filling.rejected===0&&interlock,p2.training.filling.good+' garrafas conformes; '+p2.training.filling.rejected+' rejeitadas.');
 }catch(err){record('Execução do programa',false,err.message);}
 return {checks,passed:checks.filter(x=>x.ok).length,total:9,complete:checks.length===9&&checks.every(x=>x.ok)};
}

function assessAcademy(modules,initPlant,stepPlant){
 const c=modules.training,cfg={...modules,training:{...c,mode:'practice'}},p=initPlant(cfg),s=p.training,a=s.academy,checks=[],v=()=>p.plc.values;
 const outs=academyOutputs(c).filter(([a])=>a!=='Q0.2').map(([a])=>a);
 const off=()=>outs.every(q=>!v()[q])&&!s.actual;
 const advance=(n=1)=>{for(let i=0;i<n;i++){stepPlant(cfg,p,{},100);clearTrainingPulses(s);}};
 const cmd=x=>{trainingControl(s,x);advance();};const record=(name,ok,detail)=>checks.push({name,ok:!!ok,detail});
 try{
  advance();record('Repouso seguro',off(),'Nenhum comando de produção ativo.');
  cmd('start');record('Arranque e autorização',!!v()['M0.0']&&s.actual,'Marcha autoriza os equipamentos com permissivos.');
  advance(4);record('Auto-retenção',!!v()['M0.0']&&s.actual,'O sistema mantém a autorização após libertar START.');
  let conflict=false,valid=true;
  const scans=advancedScenario(c)?(baseScenario(c)==='lab-beverage'?3200:1000):baseScenario(c)==='lab-beverage'?1900:baseScenario(c)==='lab-diesel'?260:240;
  for(let i=0;i<scans;i++){
   advance();const iv=academyInvariants(a);valid=valid&&iv.bounds&&iv.conservation&&iv.quality;
   if(baseScenario(c)==='lab-beverage'&&v()['Q0.0']&&Array.from({length:8},(_,j)=>'Q1.'+j).some(q=>v()[q]))conflict=true;
   if(baseScenario(c)==='lab-diesel'&&((v()['Q0.0']&&v()['Q1.3'])||(v()['Q1.1']&&v()['Q1.3'])))conflict=true;
   if(c.scenario==='lab-sort'&&['Q0.1','Q1.0','Q1.1'].filter(q=>v()[q]).length>1)conflict=true;
   if(c.scenario==='lab-mix'&&v()['Q0.0']&&v()['Q0.1'])conflict=true;
   if(c.scenario==='lab-parking'&&v()['Q1.0']&&v()['Q1.1'])conflict=true;
  }
  let goal=false,quality=false,detail='',qdetail='';
  if(baseScenario(c)==='lab-beverage'){goal=a.pallets>=1&&a.grades>=4&&(!a.advanced||a.dispatchedPallets>0&&a.crateWashed>0&&a.prepBatches>0);quality=a.rejectedEmpty>0&&a.rejectedFinal>0&&(!a.advanced||a.prepRejected>0);detail=a.good+' garrafas, '+a.grades+' grades, '+a.pallets+' paletes.';qdetail=a.rejectedEmpty+' rejeições vazias; '+a.rejectedFinal+' finais.';}
  if(baseScenario(c)==='lab-diesel'){goal=a.cycles>=1&&a.delivered>0&&a.totalSeparated>0;quality=a.collected>0&&(!a.advanced||a.approvedLots>0&&a.rejectedLots>0&&a.filterServices>0);detail=a.cycles+' ciclos; '+a.delivered.toFixed(1)+' u.v. entregues.';qdetail=a.collected.toFixed(1)+' u.v. de rejeitos recolhidos.';}
  if(c.scenario==='lab-sort'){goal=a.bins.every(x=>x>0);quality=a.wrong===0&&a.count>0;detail=a.bins.join(' / ')+' peças por via.';qdetail=a.wrong+' encaminhamentos incorretos.';}
  if(c.scenario==='lab-mix'){goal=a.batches>=2;quality=a.dispatched+1e-6>=60*a.batches&&a.batches>0;detail=a.batches+' lotes completos.';qdetail=a.dispatched.toFixed(1)+' u.v. total descarregado.';}
  if(c.scenario==='lab-parking'){goal=a.entered>0&&a.exited>0;quality=a.occupied<=a.capacity&&a.occupied>=0;detail=a.entered+' entradas; '+a.exited+' saídas.';qdetail='Ocupação '+a.occupied+'/'+a.capacity+'.';}
  record('Processo completo',goal,detail);
  record('Qualidade e interbloqueios',quality&&!conflict,qdetail+(conflict?' Conflito entre ordens.':' Sem conflito nos comandos de referência.'));
  record('Limites e balanço',valid,'Capacidade, balanço de material/contagem e integridade verificados em todos os ciclos.');
  cmd('stop');advance(2);record('STOP sem rearranque',off(),'STOP retira as ordens e não rearranca sozinho.');
  cmd('start');cmd('emergency');const emergency=off();cmd('emergency');cmd('reset');advance(2);record('Emergência e rearme',emergency&&off(),'Emergência interrompe atuação; o rearme não dá marcha.');
  cmd('start');s.fault='overload';advance();record('Proteção motor',off()&&!!v()['Q0.2'],'A falha de proteção bloqueia as ordens e sinaliza alarme.');
 }catch(err){record('Execução do programa',false,err.message);}
 return {checks,passed:checks.filter(x=>x.ok).length,total:9,complete:checks.length===9&&checks.every(x=>x.ok)};
}

// Independent nine-test acceptance suite for the three new virtual plants.
function assessThree(modules,initPlant,stepPlant){
 const c=modules.training,cfg={...modules,training:{...c,mode:'practice'}},p=initPlant(cfg),t=p.training,s=t.academy,checks=[];
 const outputs=academyOutputs(c).filter(([a])=>a!=='Q0.2').map(([a])=>a);
 const off=()=>outputs.every(q=>!p.plc.values[q])&&!t.actual;
 const run=(n=1)=>{for(let i=0;i<n;i++){stepPlant(cfg,p,{},100);clearTrainingPulses(t);}};
 const cmd=a=>{trainingControl(t,a);run();};
 const init=()=>{if(c.scenario===SED){s.operator.init=true;run();s.operator.init=false;}};
 const rec=(name,ok,detail)=>checks.push({name,ok:!!ok,detail});
 try{
 run();rec('Repouso seguro',off(),'Sem movimento antes de START.');
 cmd('start');init();rec('Autorização de marcha',!!p.plc.values['M0.0']&&t.actual,'START e inicialização quando aplicável.');
 run(4);rec('Auto-retenção',!!p.plc.values['M0.0'],'START libertado.');
 let valid=true,pulse=0,pulseCount=0,pulseOK=true;
 for(let i=0;i<(c.scenario===SED?700:450);i++){
  run();const r=academyInvariants(s);valid&&=r.bounds&&r.conservation;
  if(isTimedLab(c)){if(s.actual['Q0.1'])pulse+=100;else if(pulse){pulseCount++;pulseOK&&=pulse===pulseMs(c);pulse=0;}}
 }
 const goal=isFive(c)?fiveSuccess(s):c.scenario===LIFT?s.served.every(n=>n>0):s.bins.every(n=>n>0);
 rec('Ciclo completo',goal,isFive(c)?s.count+' ciclos; '+s.good+' conformes.':c.scenario===LIFT?s.served.join(' / ')+' chamadas por piso.':s.bins.join(' / ')+(vision(c)?' conformes / refugos.':' caixas por tamanho.'));
 rec('Qualidade e interbloqueios',academyInvariants(s).quality&&(!isTimedLab(c)||pulseCount>0&&pulseOK),'Erros '+(s.wrong||0)+'; conflitos '+s.conflicts+'.'+(isTimedLab(c)?' '+pulseCount+' impulsos; duração nominal '+pulseMs(c)+' ms: '+(pulseOK&&pulseCount?'OK':'incorreta')+'.':''));
 rec('Limites e balanço',valid,'Verificados durante todos os ciclos.');
 cmd('stop');run(3);rec('STOP sem rearranque',off(),'Desliga todas as saídas de atuação.');
 cmd('start');init();cmd('emergency');const cut=off();cmd('emergency');cmd('reset');run(3);rec('Emergência e rearme',cut&&off(),'Rearme não inicia movimento.');
 cmd('start');init();t.fault='overload';run();rec('Proteção motor',off()&&!!p.plc.values['Q0.2'],'Saídas desligadas e falha sinalizada.');
 }catch(e){rec('Execução do programa',false,e.message);}
 return {checks,passed:checks.filter(x=>x.ok).length,total:9,complete:checks.length===9&&checks.every(x=>x.ok)};
}
