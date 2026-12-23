import {FIVE_LABS} from './five-labs.js';
import {THREE_LABS,isThreeLab,threeInputs,threeOutputs,threeVars,threeProgram,initThree,threeSensors,stepThree,threeOperator,threeInvariants} from './three-labs.js';
/** Educational process cells. All material quantities, timings and limits are virtual.
 * The PLC decides which actuators run; evidence of production is computed from plant state.
 */
import {contact,rung} from '../plc/index.js';
import {initTelemetry,stepTelemetry,acknowledgeAlarms} from './telemetry.js';
import {ADV_BEVERAGE,ADV_DIESEL,advancedScenario,baseScenario,beverageExtInputs,beverageExtOutputs,dieselExtInputs,dieselExtOutputs,advancedBeverageState,advancedDieselState,extendedBeverageInputs,extendedDieselInputs,advancedBeverageCommands,advancedDieselCommands,stepExtendedBeverage,recordBottleFeed,assignBottleLot,packBottle,finishGrade,palletizeGrade,extendedBeverageInvariants,stepExtendedDiesel,extendedDieselInvariants} from './advanced.js';
export {baseScenario,advancedScenario,ADV_BEVERAGE,ADV_DIESEL} from './advanced.js';
export const BEVERAGES=[
 {id:'coca-cola',name:'Coca-Cola',color:'#9b351c',label:'#c32730',kind:'Refrigerante'},
 {id:'cuca',name:'Cuca',color:'#e4a734',label:'#c9a13b',kind:'Cerveja'},
 {id:'eka',name:'Eka',color:'#c68b28',label:'#236c55',kind:'Cerveja'},
 {id:'nocal',name:'Nocal',color:'#d99c36',label:'#b46724',kind:'Cerveja'},
 {id:'rede-cola',name:'Rede Cola',color:'#853a26',label:'#183d8b',kind:'Refrigerante'},
 {id:'7up',name:'7Up',color:'#dce4ad',label:'#38a463',kind:'Refrigerante'},
 {id:'sumol',name:'Sumol',color:'#ed8e24',label:'#f29d27',kind:'Refrigerante'}
];
const b=(name,detail,duration)=>({name,detail,duration});
export const BEVERAGE_STATIONS=[
 b('Desencaixotadora','Extrai garrafas vazias das grades',350),
 b('Lavadora','Ciclo virtual de lavagem e enxaguamento',650),
 b('Inspetora de vazios','Rejeita garrafas defeituosas',400),
 b('Enchedora','Dose de produto preparado',850),
 b('Capsuladora','Aplicação de tampa',400),
 b('Rotuladora','Identificação do produto selecionado',450),
 b('Inspetora final','Valida enchimento, tampa e rótulo',400),
 b('Encaixotadora','Coloca garrafa conforme na grade',400)
];
const defs=[...FIVE_LABS,...THREE_LABS,
 {id:ADV_BEVERAGE,code:'BV-411',name:'Fábrica integrada de bebidas · avançada',category:'Produção e embalagem',level:'Especialização',duration:'90–120 min',icon:'beverage-pro',description:'Preparação em lotes, mistura, controlo de qualidade, lavadora de grades retornadas, linha de garrafas, rastreabilidade e armazém.',goal:'Coordenar lotes, grades retornáveis, linha e expedição com permissivos e balanços independentes.',mission:['Dosear e misturar lotes virtuais; validar a qualidade antes da transferência.','Rejeitar lotes não conformes e conservar o balanço de doses.','Lavar grades retornadas e não encaixotar sem grade limpa.','Controlar as oito estações de garrafas e as duas inspeções.','Rastrear lotes, grades de 24 e paletes de 96 garrafas.','Expedir paletes com destino disponível e gerir a acumulação.']},
 {id:ADV_DIESEL,code:'DS-511',name:'Terminal de diesel · controlo avançado',category:'Processos líquidos',level:'Especialização',duration:'75–100 min',icon:'diesel-pro',description:'Carga, filtro virtual com saturação, centrifugadora, quarentena, análise de lote, separação conforme/não conforme e expedição.',goal:'Controlar lotes virtuais com filtro, análise, quarentena e destinos segregados.',mission:['Receber o produto virtual com permissivos de origem e nível.','Simular saturação e manutenção do filtro; bloquear a transferência quando indisponível.','Separar e transferir para quarentena.','Analisar o lote e direcioná-lo conforme a qualidade.','Descarregar o material autorizado e recolher rejeitos; validar o balanço.']},
 {id:'lab-beverage',code:'BV-401',name:'Fábrica de bebidas retornáveis',category:'Produção e embalagem',level:'Avançado',duration:'60–90 min',icon:'beverage',description:'Linha completa de preparação e embalagem: garrafas retornáveis, lavagem, inspeção, enchimento, fecho, rótulo, grades de 24 e paletização.',goal:'Coordenar as estações pelo PLC, garantir rastreabilidade do produto e produzir grades de 24 garrafas conformes.',mission:['Selecionar o produto virtual e habilitar a linha.','Coordenar preparação, desencaixotamento, lavagem e as duas inspeções.','Acionar enchimento, fecho e rotulagem exclusivamente nas estações ocupadas.','Indexar a esteira quando todas as estações estiverem prontas.','Acondicionar 24 garrafas conformes por grade e paletizar quatro grades.']},
 {id:'lab-diesel',code:'DS-501',name:'Terminal de diesel — carga, tratamento e descarga',category:'Processos líquidos',level:'Avançado',duration:'45–75 min',icon:'diesel',description:'Receção virtual de combustível, tanques bruto e tratado, válvulas, bombas, centrifugadora, separação de resíduos e descarga.',goal:'Controlar receção, separação e expedição com permissivos de nível e disponibilidade de origem/destino.',mission:['Habilitar a receção com origem disponível e tanque não cheio.','Tratar o conteúdo no separador virtual com centrifugadora pronta.','Transferir as frações para os tanques tratado e rejeitos.','Descarregar apenas com destino disponível, sem esvaziar abaixo de zero.','Verificar balanço de material e paragem segura virtual.']},
 {id:'lab-sort',code:'TR-601',name:'Triagem de peças por cor e altura',category:'Produção e embalagem',level:'Intermédio',duration:'30–45 min',icon:'sort',description:'Transportador, sensores de cor e altura e três desviadores para separar peças automaticamente.',goal:'Selecionar a via correta com os sensores e manter as saídas de triagem mutuamente exclusivas.',mission:['Detetar a peça na estação de triagem.','Vermelha: via A; alta não vermelha: via B; restante: via C.','Parar o transportador enquanto desvia.','Retomar a alimentação e contar peças por destino.','Detetar encaminhamento errado.']},
 {id:'lab-mix',code:'MX-701',name:'Dosagem e mistura automática',category:'Processos líquidos',level:'Intermédio',duration:'35–50 min',icon:'mix',description:'Reservatórios A e B, válvulas de dosagem, tanque de mistura, agitador, descarga de lotes e medição de nível.',goal:'Executar a sequência de dosagem A/B, mistura e descarga com contagem de lotes conformes.',mission:['Dosear o componente A até ao sinal de quantidade.','Dosear B sem abrir ambas as entradas.','Agitar a mistura durante o ciclo virtual.','Descarregar o lote para o recipiente de saída.','Recomeçar automaticamente e contabilizar lotes.']},
 {id:'lab-parking',code:'PK-801',name:'Parque de estacionamento automático',category:'Infraestrutura',level:'Intermédio',duration:'25–40 min',icon:'parking',description:'Duas barreiras, sensores de entrada/saída, semáforos, contagem de ocupação e gestão de capacidade.',goal:'Autorizar entradas só quando houver espaço e gerir a passagem de veículos pelas duas barreiras.',mission:['Detetar veículos junto às duas vias.','Autorizar entrada se houver vaga.','Manter a barreira aberta até ao fim da travessia.','Atualizar ocupação só após passagem.','Impedir entradas para além da capacidade.']}
];
export const ACADEMY_LABS=defs;
export const academyProfile=c=>defs.find(x=>x.id===(typeof c==='string'?c:c?.scenario));
export const isAcademy=c=>!!academyProfile(c);
const sig=(a,n)=>[a,n];
const addr=(prefix,base,i)=>prefix+(base+Math.floor(i/8))+'.'+i%8;
export const stagePresence=i=>addr('I',1,i);
export const stageReady=i=>addr('I',2,i);
export const stageOutput=i=>addr('Q',1,i);
export const academyAuxInputs=c=>{
 if(isThreeLab(c))return threeInputs(c);
 switch(baseScenario(c)){
 case 'lab-beverage':return [sig('I0.4','Linha pronta para indexar'),sig('I0.6','Nível de produto baixo'),sig('I0.7','Grade pronta para paletizar'),...BEVERAGE_STATIONS.map((s,i)=>sig(stagePresence(i),s.name+' · presença')), ...BEVERAGE_STATIONS.map((s,i)=>sig(stageReady(i),s.name+' · concluída')),sig('I3.0','Produto disponível'),sig('I3.1','Espaço para grade completa'),sig('I3.2','Preparação disponível'),...(advancedScenario(c)?[...beverageExtInputs,sig('I5.1','Espaço no armazém')]:[])];
 case 'lab-diesel':return [sig('I0.4','Pedido de carga'),sig('I0.6','Origem disponível'),sig('I0.7','Destino disponível'),sig('I1.0','Fase receção'),sig('I1.1','Fase separação'),sig('I1.2','Fase descarga'),sig('I1.3','Tanque bruto abaixo do alto'),sig('I1.4','Nível bruto disponível'),sig('I1.5','Centrifugadora pronta'),sig('I1.6','Nível tratado disponível'),sig('I1.7','Resíduo disponível'),...(advancedScenario(c)?dieselExtInputs:[])];
 case 'lab-sort':return [sig('I0.4','Peça na estação'),sig('I1.0','Sensor cor vermelha'),sig('I1.1','Sensor peça alta')];
 case 'lab-mix':return [sig('I0.4','Ciclo disponível'),sig('I0.6','Matéria disponível'),sig('I0.7','Destino disponível'),sig('I1.0','Etapa dosagem A'),sig('I1.1','Etapa dosagem B'),sig('I1.2','Etapa mistura'),sig('I1.3','Etapa descarga'),sig('I1.4','Nível de descarga disponível')];
 case 'lab-parking':return [sig('I0.4','Veículo à entrada'),sig('I1.0','Veículo à saída'),sig('I1.1','Vaga disponível'),sig('I1.2','Travessia entrada'),sig('I1.3','Travessia saída'),sig('I1.4','Parque cheio')];
 default:return [];
 }
};
export const academyOutputs=c=>{
 if(isThreeLab(c))return threeOutputs(c);
 switch(baseScenario(c)){
 case 'lab-beverage':return [sig('Q0.0','Esteira de indexação'),sig('Q0.1','Preparação de produto'),sig('Q0.2','Falha proteção'),...BEVERAGE_STATIONS.map((s,i)=>sig(stageOutput(i),s.name)),sig('Q2.0','Paletizador de grades'),...(advancedScenario(c)?beverageExtOutputs:[])];
 case 'lab-diesel':return [sig('Q0.0','Bomba receção'),sig('Q0.1','Centrifugadora'),sig('Q0.2','Falha proteção'),sig('Q1.0','Válvula de carga'),sig('Q1.1','Bomba de transferência'),sig('Q1.2','Válvula de separação'),sig('Q1.3','Bomba de descarga'),sig('Q1.4','Válvula de descarga'),sig('Q1.5','Válvula de rejeitos'),...(advancedScenario(c)?dieselExtOutputs:[])];
 case 'lab-sort':return [sig('Q0.0','Esteira principal'),sig('Q0.1','Desviador A · vermelho'),sig('Q0.2','Falha proteção'),sig('Q1.0','Desviador B · alto'),sig('Q1.1','Desviador C · restantes')];
 case 'lab-mix':return [sig('Q0.0','Dosagem A'),sig('Q0.1','Dosagem B'),sig('Q0.2','Falha proteção'),sig('Q1.0','Agitador'),sig('Q1.1','Válvula saída')];
 case 'lab-parking':return [sig('Q0.0','Barreira de entrada'),sig('Q0.1','Barreira de saída'),sig('Q0.2','Falha proteção'),sig('Q1.0','Semáforo verde'),sig('Q1.1','Semáforo vermelho')];
 default:return [];
 }
};
export function validAcademyConfig(c){return baseScenario(c)!=='lab-beverage'||c.recipe===undefined||BEVERAGES.some(r=>r.id===c.recipe);}
export const selectedBeverage=c=>BEVERAGES.find(r=>r.id===c.recipe)||BEVERAGES[0];
export const academyVars=c=>isThreeLab(c)?threeVars(c):[sig('M0.0','Ciclo autorizado')];
const NO=a=>contact(a),NC=a=>contact(a,'NC');
const net=(a,name,branches)=>({...rung(a),name,branches:branches.map(b=>b.map(x=>typeof x==='string'?(x.startsWith('!')?NC(x.slice(1)):NO(x)):x))});
const running=(...conditions)=>['M0.0',...conditions];
export function academyProgram(c){
 if(isThreeLab(c))return threeProgram(c);
 const m='M0.0',safe=['I0.1','I0.2','I0.3'];
 const ns=[net(m,'Marcha e auto-retenção',[['I0.0',...safe],[m,...safe]])];
 const add=(a,n,...branches)=>ns.push(net(a,n,branches.map(b=>running(...b))));
 switch(baseScenario(c)){
 case 'lab-beverage':
  add('Q0.0','Indexar quando estações prontas',['I0.4']);
  add('Q0.1','Preparar produto virtual',['I0.6','I3.2',...(advancedScenario(c)?['I4.2']:[])]);
  BEVERAGE_STATIONS.forEach((s,i)=>add(stageOutput(i),s.name,[stagePresence(i),'!'+stageReady(i),...(i===3?['I3.0']:i===7?['I3.1']:[])]));
  add('Q2.0','Paletizar grades',['I0.7',...(advancedScenario(c)?['I5.1']:[])]);
  if(advancedScenario(c))advancedBeverageCommands(add);
  break;
 case 'lab-diesel':
  add('Q0.0','Bomba de receção',['I0.4','I1.0','I0.6','I1.3']);
  add('Q1.0','Válvula de carga',['I0.4','I1.0','I0.6','I1.3']);
  add('Q0.1','Arranque centrifugadora',['I1.1','I1.4',...(advancedScenario(c)?['I2.0']:[])]);
  add('Q1.1','Bomba de transferência',['I1.1','I1.4','I1.5',...(advancedScenario(c)?['I2.0','I2.5']:[])]);
  add('Q1.2','Válvula de separação',['I1.1','I1.4','I1.5',...(advancedScenario(c)?['I2.0','I2.5']:[])]);
  add('Q1.3','Bomba de descarga',['I1.2','I0.7','I1.6']);
  add('Q1.4','Válvula de descarga',['I1.2','I0.7','I1.6']);
  add('Q1.5','Recolha virtual de rejeitos',['I1.2','I1.7']);
  if(advancedScenario(c))advancedDieselCommands(add);
  break;
 case 'lab-sort':
  add('Q0.0','Esteira entre peças',['!I0.4']);
  add('Q0.1','Separar vermelho',['I0.4','I1.0']);
  add('Q1.0','Separar peças altas',['I0.4','!I1.0','I1.1']);
  add('Q1.1','Separar restantes',['I0.4','!I1.0','!I1.1']);
  break;
 case 'lab-mix':
  add('Q0.0','Dosagem A',['I1.0','I0.6']);
  add('Q0.1','Dosagem B',['I1.1','I0.6']);
  add('Q1.0','Agitação',['I1.2']);
  add('Q1.1','Descarregar lote',['I1.3','I1.4','I0.7']);
  break;
 case 'lab-parking':
  add('Q0.0','Barreira entrada',['I0.4','I1.1'],['I1.2']);
  add('Q0.1','Barreira saída',['I1.0'],['I1.3']);
  add('Q1.0','Semáforo verde',['I1.1']);
  add('Q1.1','Semáforo vermelho',['I1.4']);
  break;
 }
 ns.push(net('Q0.2','Proteção simulada',[['!I0.2'],['!I0.3']]));
 return ns;
}
// ST representation uses the exact same Boolean networks; all process timing is plant state, not hidden PLC code.
export const academyST=networks=>networks.map(n=>n.action.address+' := '+n.branches.map(b=>'('+b.map(c=>(c.type==='NC'?'NOT ':'')+c.address).join(' AND ')+')').join(' OR ')+';').join('\n');
const clamp=(x,lo=0,hi=100)=>Math.max(lo,Math.min(hi,x));
const yes=(v,a)=>!!v[a];
const event=(s,msg)=>{s.log.unshift({time:s.time,msg});s.log=s.log.slice(0,40);};
const item=(id,recipe)=>({id,recipe:recipe.id,progress:0,done:false,emptyDefect:id%13===0,fillDefect:id%19===0,washed:false,inspected:false,filled:false,capped:false,labelled:false,accepted:false,reject:''});
export function initAcademy(c){
 const base={kind:baseScenario(c),scenario:c.scenario,telemetry:initTelemetry(),time:0,actual:{},active:false,blocked:false,log:[],count:0,cycles:0,phase:'ready',operator:{source:true,destination:true,feed:true},forceDefect:false};
 if(isThreeLab(c))return initThree(c,base);
 switch(baseScenario(c)){
 case 'lab-beverage':{const recipe=selectedBeverage(c);return {...base,recipe:recipe.id,stations:[item(1,recipe),...Array(7).fill(null)],nextId:2,indexTime:0,indexes:0,good:0,rejected:0,rejectedEmpty:0,rejectedFinal:0,product:32,prepared:32,consumed:0,gradeSlots:0,gradeBottles:[],readyGrades:0,grades:0,palletLoad:0,pallets:0,palletTime:0,stageCounts:Array(8).fill(0),...(advancedScenario(c)?advancedBeverageState():{})};}
 case 'lab-diesel':return {...base,phase:'receive',raw:0,clean:0,waste:0,loaded:0,delivered:0,collected:0,speed:0,totalSeparated:0,flow:0,high:80,...(advancedScenario(c)?advancedDieselState():{})};
 case 'lab-sort':return {...base,phase:'move',piece:{id:1,red:true,tall:false,x:-3},nextId:2,route:null,elapsed:0,bins:[0,0,0],wrong:0};
 case 'lab-mix':return {...base,phase:'dose-a',a:0,b:0,mixed:0,dispatched:0,batches:0,agitator:0,loaded:0};
 case 'lab-parking':return {...base,capacity:8,occupied:2,entryRequest:true,exitRequest:false,entryGate:0,exitGate:0,entryCross:0,exitCross:0,arrival:0,departure:0,entered:0,exited:0,denied:0,deniedLatched:false};
 default:throw Error('Processo desconhecido.');
 }
}
const allReady=s=>s.stations.every(x=>!x||x.done)&&s.indexTime===0;
export function academyInputs(c,s){
 if(isThreeLab(c))return threeSensors(c,s);
 switch(baseScenario(c)){
 case 'lab-beverage':return {'I0.4':allReady(s)||s.indexTime>0,'I0.6':s.product<44,'I0.7':s.readyGrades>0,...Object.fromEntries(s.stations.flatMap((x,i)=>[[stagePresence(i),!!x],[stageReady(i),!x||x.done]])),'I3.0':s.product>=1,'I3.1':(s.gradeSlots<23||s.readyGrades<2)&&(!s.advanced||s.gradeSlots>0||s.cleanCrates>0),'I3.2':s.operator.source,...(s.advanced?{...extendedBeverageInputs(s),'I5.1':s.palletLoad<3||s.warehouse<3}:{})};
 case 'lab-diesel':return {'I0.4':s.phase==='receive','I0.6':s.operator.source,'I0.7':s.operator.destination,'I1.0':s.phase==='receive','I1.1':s.phase==='separate','I1.2':s.phase==='discharge','I1.3':s.raw<s.high-1e-8,'I1.4':s.raw>1e-8,'I1.5':s.speed>=.98,'I1.6':s.clean>1e-8,'I1.7':s.waste>1e-8,...(s.advanced?extendedDieselInputs(s):{})};
 case 'lab-sort':return {'I0.4':s.phase==='sort','I1.0':s.phase==='sort'&&s.piece.red,'I1.1':s.phase==='sort'&&s.piece.tall};
 case 'lab-mix':return {'I0.4':true,'I0.6':s.operator.source,'I0.7':s.operator.destination,'I1.0':s.phase==='dose-a','I1.1':s.phase==='dose-b','I1.2':s.phase==='mix','I1.3':s.phase==='drain','I1.4':s.a+s.b>1e-8};
 case 'lab-parking':return {'I0.4':s.entryRequest,'I1.0':s.exitRequest,'I1.1':s.occupied<s.capacity,'I1.2':s.entryCross>0,'I1.3':s.exitCross>0,'I1.4':s.occupied>=s.capacity};
 default:return {};
 }
}
/** Operator commands affect only virtual field inputs/conditions, never write PLC outputs. */
export function academyOperator(s,command){
 if(isThreeLab(s.kind)&&threeOperator(s,command))return;
 if(command==='ack-alarms')acknowledgeAlarms(s);
 else if(command==='source')s.operator.source=!s.operator.source;
 else if(command==='destination')s.operator.destination=!s.operator.destination;
 else if(command==='feed')s.operator.feed=!s.operator.feed;
 else if(command==='defect')s.forceDefect=true;
 else if(command==='batch-defect'&&s.advanced)s.forceBatchDefect=true;
 else if(command==='filter-block'&&s.advanced&&s.kind==='lab-diesel')s.filterLoad=100;
 else if(command==='arrival'&&s.kind==='lab-parking')s.entryRequest=true;
 else if(command==='departure'&&s.kind==='lab-parking'&&s.occupied>0)s.exitRequest=true;
 else throw Error('Comando de campo desconhecido.');
}
function stepBeverage(s,v,dt){
 const rec=BEVERAGES.find(b=>b.id===s.recipe)||BEVERAGES[0];
 if(s.advanced)stepExtendedBeverage(s,v,dt,event);
 else if(v['Q0.1']&&s.operator.source){const amount=Math.min(60-s.product,dt*.008);s.product+=amount;s.prepared+=amount;s.actual['Q0.1']=amount>0;}
 const index=!!v['Q0.0']&&(allReady(s)||s.indexTime>0);
 if(index){s.actual['Q0.0']=true;s.indexTime+=dt;
  if(s.indexTime>=350){s.indexTime=0;s.indexes++;s.stations=[null,...s.stations.slice(0,7).map(x=>x?.reject?null:x)];for(const x of s.stations)if(x){x.progress=0;x.done=false;}
   if(s.operator.feed){const next=item(s.nextId++,rec);if(s.forceDefect){next.emptyDefect=true;s.forceDefect=false;}s.stations[0]=next;if(s.advanced)recordBottleFeed(s);}
  }
 }else if(!s.indexTime){
  for(let i=0;i<8;i++){const x=s.stations[i],q=stageOutput(i);if(!x||x.done||!v[q])continue;if(i===3&&s.product<1)continue;if(i===7&&((s.gradeSlots===23&&s.readyGrades>=2)||(s.advanced&&s.gradeSlots===0&&s.cleanCrates<=0)))continue;
   s.actual[q]=true;x.progress+=dt;
   if(x.progress<BEVERAGE_STATIONS[i].duration)continue;
   x.done=true;s.stageCounts[i]++;
   if(i===1)x.washed=true;
   if(i===2){x.inspected=true;if(x.emptyDefect||!x.washed){x.reject='vazio';s.rejected++;s.rejectedEmpty++;event(s,'Garrafa #'+x.id+' rejeitada na inspeção de vazios.');}}
   if(i===3){if(s.advanced)assignBottleLot(s,x);s.product-=1;s.consumed++;x.filled=!x.fillDefect;}
   if(i===4)x.capped=true;
   if(i===5)x.labelled=true;
   if(i===6){x.accepted=x.washed&&x.inspected&&x.filled&&x.capped&&x.labelled;if(!x.accepted){x.reject='final';s.rejected++;s.rejectedFinal++;event(s,'Garrafa #'+x.id+' rejeitada na inspeção final.');}}
   if(i===7){if(x.accepted){if(s.advanced)packBottle(s,x,event);s.good++;s.gradeSlots++;s.gradeBottles.push(x.id);if(s.gradeSlots===24){s.readyGrades++;s.grades++;s.gradeSlots=0;s.gradeBottles=[];if(s.advanced)finishGrade(s);event(s,'Grade '+s.grades+' concluída: 24 garrafas '+rec.name+'.');}}else{s.rejected++;s.rejectedFinal++;}}
  }
 }
 if(v['Q2.0']&&s.readyGrades>0&&(!s.advanced||s.palletLoad<3||s.warehouse<3)){s.actual['Q2.0']=true;s.palletTime+=dt;if(s.palletTime>=650){s.palletTime=0;s.readyGrades--;s.palletLoad++;if(s.palletLoad===4){s.palletLoad=0;s.pallets++;event(s,'Palete '+s.pallets+' concluída: 4 grades, 96 garrafas.');}if(s.advanced)palletizeGrade(s,event);}}
 s.count=s.good;s.cycles=s.grades;s.phase=index?'index':s.actual['Q1.3']?'fill':'process';
}
function stepDiesel(s,v,dt){
 const h=dt/1000;let delta=0;s.flow=0;
 const set=(...a)=>a.forEach(k=>s.actual[k]=true);
 const before=s.phase;
 const rotor=!!v['Q0.1']&&s.phase==='separate'&&s.raw>1e-8;
 s.speed=clamp(s.speed+(rotor?h*1.5:-h*2.5),0,1);if(rotor)set('Q0.1');
 if(s.phase==='receive'&&s.operator.source&&v['Q0.0']&&v['Q1.0']){
  delta=Math.min(s.high-s.raw,18*h);s.raw+=delta;s.loaded+=delta;s.flow=delta/h;if(delta>0)set('Q0.0','Q1.0');
  if(s.raw>=s.high-1e-8)s.phase='separate';
 }
 if(s.phase==='separate'&&rotor&&s.speed>=.98&&v['Q1.1']&&v['Q1.2']){
  delta=Math.min(s.raw,18*h,(100-s.clean)/.9,(100-s.waste)/.1);s.raw-=delta;s.clean+=delta*.9;s.waste+=delta*.1;s.totalSeparated+=delta;s.flow=delta/h;if(delta>0)set('Q1.1','Q1.2');
  if(s.raw<=1e-8){s.raw=0;s.phase='discharge';}
 }
 if(s.phase==='discharge'){
  if(s.operator.destination&&v['Q1.3']&&v['Q1.4']){delta=Math.min(s.clean,24*h);s.clean-=delta;s.delivered+=delta;s.flow=delta/h;if(delta>0)set('Q1.3','Q1.4');}
  if(v['Q1.5']){delta=Math.min(s.waste,8*h);s.waste-=delta;s.collected+=delta;if(delta>0)set('Q1.5');}
  if(s.clean<=1e-8&&s.waste<=1e-8){s.clean=0;s.waste=0;s.cycles++;s.phase='receive';event(s,'Ciclo '+s.cycles+' concluído: balanço virtual conservado.');}
 }
 if(before!==s.phase)event(s,'Mudança de fase: '+({receive:'receção',separate:'separação',discharge:'descarga'})[s.phase]+'.');
 s.count=s.delivered;
}
function stepSort(s,v,dt){
 if(s.phase==='move'&&v['Q0.0']&&s.operator.feed){
  s.actual['Q0.0']=true;s.piece.x=Math.min(0,s.piece.x+dt*.0028);if(s.piece.x>=0)s.phase='sort';
 }else if(s.phase==='sort'){
  const choices=['Q0.1','Q1.0','Q1.1'].filter(a=>v[a]);
  if(choices.length===1&&!v['Q0.0']){
   const route=['Q0.1','Q1.0','Q1.1'].indexOf(choices[0]);s.actual[choices[0]]=true;
   if(s.route!==route){s.route=route;s.elapsed=0;}s.elapsed+=dt;
   if(s.elapsed>=500){const wanted=s.piece.red?0:s.piece.tall?1:2;s.bins[route]++;s.count++;if(route!==wanted){s.wrong++;event(s,'Peça #'+s.piece.id+' desviada para via incorreta.');}
    const id=s.nextId++;s.piece={id,red:id%3===1,tall:id%3===2,x:-3};s.phase='move';s.elapsed=0;s.route=null;
   }
  }else if(choices.length>1)s.blocked=true;
 }
 s.cycles=s.count;
}
function stepMix(s,v,dt){
 const h=dt/1000;
 if(s.phase==='dose-a'&&v['Q0.0']&&!v['Q0.1']&&s.operator.source){const x=Math.min(40-s.a,28*h);s.a+=x;s.loaded+=x;s.actual['Q0.0']=true;if(s.a>=40-1e-8){s.a=40;s.phase='dose-b';}}
 else if(s.phase==='dose-b'&&v['Q0.1']&&!v['Q0.0']&&s.operator.source){const x=Math.min(20-s.b,22*h);s.b+=x;s.loaded+=x;s.actual['Q0.1']=true;if(s.b>=20-1e-8){s.b=20;s.phase='mix';}}
 else if(s.phase==='mix'&&v['Q1.0']){s.mixed=Math.min(2200,s.mixed+dt);s.agitator+=dt*.004;s.actual['Q1.0']=true;if(s.mixed>=2200)s.phase='drain';}
 else if(s.phase==='drain'&&v['Q1.1']&&s.operator.destination){const total=s.a+s.b,d=Math.min(total,33*h);if(total>0){s.a-=d*s.a/total;s.b-=d*s.b/total;s.dispatched+=d;}s.actual['Q1.1']=d>0;if(s.a+s.b<1e-8){s.a=s.b=0;s.mixed=0;s.batches++;s.cycles=s.batches;s.phase='dose-a';event(s,'Lote '+s.batches+' doseado, misturado e descarregado.');}}
 if(v['Q0.0']&&v['Q0.1'])s.blocked=true;s.count=s.batches;
}
function stepParking(s,v,dt){
 const h=dt/1000;
 s.arrival+=dt;s.departure+=dt;
 if(s.operator.feed&&s.arrival>=3000){s.entryRequest=true;s.arrival=0;}
 if(s.occupied>0&&s.departure>=5100){s.exitRequest=true;s.departure=0;}
 const canIn=s.entryCross>0||(s.entryRequest&&s.occupied<s.capacity);
 const canOut=s.exitCross>0||(s.exitRequest&&s.occupied>0);
 const ins=!!v['Q0.0']&&canIn,outs=!!v['Q0.1']&&canOut;
 s.entryGate=clamp(s.entryGate+(ins?h*1.8:-h*1.8),0,1);s.exitGate=clamp(s.exitGate+(outs?h*1.8:-h*1.8),0,1);
 s.actual['Q0.0']=ins;s.actual['Q0.1']=outs;s.actual['Q1.0']=!!v['Q1.0']&&s.occupied<s.capacity;s.actual['Q1.1']=!!v['Q1.1'];
 if(ins&&s.entryGate>=1){
  s.entryCross+=dt;if(s.entryCross>=1000){s.entryCross=0;s.entryRequest=false;s.occupied++;s.entered++;event(s,'Entrada validada. Ocupação '+s.occupied+'/'+s.capacity+'.');}
 }
 if(outs&&s.exitGate>=1){
  s.exitCross+=dt;if(s.exitCross>=1000){s.exitCross=0;s.exitRequest=false;s.occupied--;s.exited++;event(s,'Saída validada. Ocupação '+s.occupied+'/'+s.capacity+'.');}
 }
 if(s.entryRequest&&s.occupied>=s.capacity){if(!s.deniedLatched)s.denied++;s.deniedLatched=true;}else s.deniedLatched=false;
 s.count=s.entered;s.cycles=s.entered+s.exited;s.phase=s.occupied>=s.capacity?'full':'traffic';
}
export function stepAcademy(c,s,v,dt){
 s.actual={};s.active=!!v['M0.0'];s.blocked=false;s.time+=dt;
 if(isThreeLab(c))stepThree(c,s,v,dt);
 else if(baseScenario(c)==='lab-beverage')stepBeverage(s,v,dt);
 else if(baseScenario(c)==='lab-diesel'){if(s.advanced)stepExtendedDiesel(s,v,dt,event);else stepDiesel(s,v,dt);}
 else if(c.scenario==='lab-sort')stepSort(s,v,dt);
 else if(c.scenario==='lab-mix')stepMix(s,v,dt);
 else if(c.scenario==='lab-parking')stepParking(s,v,dt);
 stepTelemetry(s,v,dt);return s;
}
export function academyInvariants(s){
 if(isThreeLab(s.kind))return threeInvariants(s);
 switch(s.kind){
 case 'lab-beverage':{const extra=s.advanced?extendedBeverageInvariants(s):{crates:true,warehouse:true,materials:true};return {bounds:extra.crates&&extra.warehouse&&s.product>=-1e-8&&s.product<=60+1e-8&&s.gradeSlots>=0&&s.gradeSlots<24&&s.readyGrades<=2,conservation:extra.materials&&Math.abs(s.prepared-s.product-s.consumed)<1e-6&&s.good===24*s.grades+s.gradeSlots&&s.grades===s.readyGrades+s.palletLoad+4*s.pallets,quality:s.rejected===s.rejectedEmpty+s.rejectedFinal};}
 case 'lab-diesel':if(s.advanced)return extendedDieselInvariants(s);return {bounds:[s.raw,s.clean,s.waste].every(x=>x>=-1e-8&&x<=100+1e-8),conservation:Math.abs(s.loaded-s.raw-s.clean-s.waste-s.delivered-s.collected)<1e-6,quality:s.delivered<=s.totalSeparated*.9+1e-6};
 case 'lab-sort':return {bounds:s.bins.every(x=>x>=0),conservation:s.bins.reduce((a,b)=>a+b,0)===s.count,quality:s.wrong===0};
 case 'lab-mix':return {bounds:s.a>=-1e-8&&s.a<=40+1e-8&&s.b>=-1e-8&&s.b<=20+1e-8,conservation:Math.abs(s.loaded-s.a-s.b-s.dispatched)<1e-6,quality:s.dispatched+1e-6>=60*s.batches};
 case 'lab-parking':return {bounds:s.occupied>=0&&s.occupied<=s.capacity,conservation:s.occupied===2+s.entered-s.exited,quality:true};
 default:return {bounds:false,conservation:false,quality:false};
 }
}
