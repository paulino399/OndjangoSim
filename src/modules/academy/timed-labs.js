/** Two independent, original single-piece training conveyors. */
import {contact,rung} from '../plc/index.js';
export const TIMED_SORT='lab-timed-size', VISION='lab-vision-reject';
export const isTimedLab=c=>[TIMED_SORT,VISION].includes(typeof c==='string'?c:c?.scenario);
export const vision=c=>(typeof c==='string'?c:c?.scenario)===VISION;
export const pulseMs=c=>vision(c)?400:600;
export const TIMED_LABS=[
 {id:TIMED_SORT,code:'TR-604',name:'Transportador · Triagem temporizada',category:'Automação sequencial',level:'Intermédio',duration:'30–45 min',icon:'timed-size',description:'Três fotocélulas, classificação a montante, memória de tamanho e expulsor pneumático temporizado de 600 ms.',goal:'Separar caixas por altura com memória entre as estações e paragem da esteira durante o desvio.',mission:['START e STOP com auto-retenção e permissivos.','PE1 deteta caixa, PE2 deteta altura; memorize grandes antes da estação PE3.','PE3 recebe uma caixa grande: pare a esteira e comande V1 durante 600 ms.','Aguarde a recolha; retire memória após confirmação da saída.','Pequenas seguem em frente; verificar contadores e paragem a meio do ciclo.']},
 {id:VISION,code:'QC-605',name:'Inspeção por visão · Rejeição automática',category:'Controlo de qualidade',level:'Intermédio',duration:'40–60 min',icon:'vision-reject',description:'Câmara virtual de inspeção, memória de peça não conforme, sensor de expulsão e cilindro temporizado de 400 ms.',goal:'Rejeitar componentes defeituosos com uma memória persistente até à confirmação de descarga.',mission:['START habilita o motor; STOP desliga comandos.','A câmara virtual deteta defeitos a montante e memoriza a decisão.','Sensor de expulsão: pare a esteira e acione V1 durante 400 ms.','Confirme a saída e a recolha antes de limpar a memória e retomar.','Conte conformes e refugos, injete defeitos e teste STOP e emergência durante a expulsão.']}
];
export const timedInputs=c=>[
 ['I0.4',vision(c)?'B3 · Peça na expulsão':'PE3 · Caixa no expulsor'],
 ['I1.0',vision(c)?'C1 · Câmara: defeito detetado':'PE2 · Caixa grande'],
 ['I1.1','FC1 · Cilindro recolhido'],['I1.2','FC2 · Cilindro estendido'],
 ['I1.3','B4 · Saída em frente confirmada'],['I1.4','B5 · Saída lateral confirmada'],
 ['I1.5','Peça admitida no transportador'],['I1.6','Alimentação autorizada'],
 ['I1.7',vision(c)?'B1 · Peça sob a câmara':'PE1 · Presença na medição']
];
export const timedOutputs=()=>[['Q0.0','KM1 · Transportador'],['Q0.1','V1 · Expulsor pneumático'],['Q0.2','H2 · Alarme de proteção']];
export const timedVars=c=>[['M0.0','Marcha memorizada'],['M0.1',vision(c)?'Memória de peça defeituosa':'Memória de caixa grande'],['M0.2','Ciclo de expulsão memorizado'],['T1','TON · Impulso '+pulseMs(c)+' ms']];
const net=(a,name,branches,props={})=>({...rung(a),name,branches:branches.map(b=>b.map(x=>contact(x.replace(/^!/,''),x.startsWith('!')?'NC':'NO'))),action:{...rung(a).action,...props,address:a}});
export function timedProgram(c){
 const safe=['I0.1','I0.2','I0.3'];
 return [
  net('M0.0','Marcha e auto-retenção',[['I0.0',...safe],['M0.0',...safe]]),
  // Classification stays associated with the piece during STOP/E-STOP.
  net('M0.1','Memorizar classificação até confirmação',[['M0.0','I1.7','I1.0','!I1.4','!I1.3'],['M0.1','!I1.4','!I1.3']]),
  net('M0.2','Memorizar ciclo de expulsão',[['M0.0','I0.4','M0.1','!I1.4'],['M0.2','!I1.4']]),
  // Timer observes the previous scan output, so the first energized scan is not lost.
  net('T1','Temporizar o impulso de expulsão',[['M0.0','M0.2','Q0.1'],['M0.0','M0.2','T1']],{type:'TON',preset:pulseMs(c)}),
  net('Q0.1','Expulsar com esteira parada',[['M0.0','M0.2','!T1','!I1.4']]),
  net('Q0.0','Transportar com expulsor recolhido',[['M0.0','!M0.2','I1.1','I1.5'],['M0.0','!M0.2','I1.1','I1.6']]),
  net('Q0.2','Alarme proteção',[['!I0.2'],['!I0.3']])
 ];
}
const at=(x,y)=>Math.abs(x-y)<1e-8;
const clamp=x=>Math.max(0,Math.min(1,x));
const makePiece=(id,force=false)=>({id,tall:id%2===0,defect:force||id%3===0||id%5===0});
export const timedClass=s=>vision(s.kind)?s.piece.defect:s.piece.tall;
export function initTimed(c,base){return {...base,phase:'feed',p:0,piece:makePiece(1),nextId:2,bins:[0,0],wrong:0,feedCount:1,cylinder:0,conflicts:0,pulseElapsed:0,lastPulse:0,pulseOn:false,inspected:0,chuteP:0};}
export function timedSensors(c,s){
 return {'I0.4':s.phase==='station','I1.0':s.phase==='inspect'&&timedClass(s),'I1.1':at(s.cylinder,0),'I1.2':at(s.cylinder,1),'I1.3':s.phase==='pass-confirmed','I1.4':s.phase==='reject-confirmed','I1.5':s.p>0||s.phase!=='feed','I1.6':s.operator.feed,'I1.7':s.phase==='inspect'};
}
export function timedOperator(s,cmd){
 if(cmd==='defect'&&vision(s.kind)){s.forceDefect=true;return true;}
 return false;
}
const evt=(s,msg)=>{s.log.unshift({time:s.time,msg});s.log=s.log.slice(0,40);};
function finish(s,route){
 s.bins[route]++;s.count++;s.cycles++;
 const valid=+timedClass(s)===route;
 if(!valid)s.wrong++;
 evt(s,(vision(s.kind)?'Peça ':'Caixa ')+s.piece.id+' · '+(route?(vision(s.kind)?'refugo':'grande'):(vision(s.kind)?'conforme':'pequena'))+(valid?'':' · erro de triagem'));
 s.piece=makePiece(s.nextId++,s.forceDefect);s.forceDefect=false;s.feedCount++;s.p=0;s.chuteP=0;s.phase='feed';
}
export function stepTimed(c,s,v,dt){
 const h=dt/1000, motor=!!v['Q0.0'],push=!!v['Q0.1'],f=s.phase;
 // Field permissives stop all motion. A fresh START is necessary to resume.
 if(!v['I0.1']||!v['I0.2']||!v['I0.3']){
  if(s.pulseOn)s.lastPulse=s.pulseElapsed;
  s.pulseOn=false;s.pulseElapsed=0;return;
 }
 if((motor&&push)||(motor&&!at(s.cylinder,0))||(push&&!['station','retract'].includes(f))){
  s.blocked=true;s.conflicts++;return;
 }
 // Once a part has crossed the belt edge, gravity carries it down the chute.
 if(f==='retract')s.chuteP=clamp(s.chuteP+h*2.7);
 if(push){
  if(!s.pulseOn)s.pulseElapsed=0;
  s.pulseOn=true;s.pulseElapsed+=dt;s.actual['Q0.1']=true;
  s.cylinder=clamp(s.cylinder+h*5);
  if(f==='station'&&at(s.cylinder,1)){s.phase='retract';}
  return;
 }
 if(s.pulseOn){s.lastPulse=s.pulseElapsed;s.pulseElapsed=0;s.pulseOn=false;}
 if(s.cylinder>0)s.cylinder=clamp(s.cylinder-h*4);
 if(f==='retract'){
  if(at(s.cylinder,0)&&at(s.chuteP,1))s.phase='reject-confirmed';
  return;
 }
 if(f==='reject-confirmed'||f==='pass-confirmed'){finish(s,f==='reject-confirmed'?1:0);return;}
 if(!motor||f==='feed'&&!s.operator.feed&&s.p===0)return;
 s.actual['Q0.0']=true;
 const advance=limit=>{s.p=Math.min(limit,s.p+h*.38);return at(s.p,limit);};
 if(f==='feed'){if(advance(.28))s.phase='inspect';}
 else if(f==='inspect'){if(advance(.40)){s.inspected++;s.phase='approach';}}
 else if(f==='approach'){if(advance(.65))s.phase='station';}
 else if(f==='station'){s.phase='pass';}
 else if(f==='pass'){if(advance(1))s.phase='pass-confirmed';}
}
export function timedInvariants(s){return {bounds:s.p>=0&&s.p<=1&&s.cylinder>=0&&s.cylinder<=1&&s.chuteP>=0&&s.chuteP<=1,conservation:s.feedCount===s.count+1&&s.bins[0]+s.bins[1]===s.count,quality:s.wrong===0&&s.conflicts===0};}
export function timedMetrics(s){
 const m=(id,label,value,unit='',tone='')=>({id,label,value,unit,tone});
 return [m('count','Total processado',s.count,'un.','good'),m('small',vision(s.kind)?'Conformes':'Pequenas',s.bins[0],'un.','good'),m('large',vision(s.kind)?'Refugos':'Grandes',s.bins[1],'un.',vision(s.kind)?'warn':''),m('inspected','Inspecionadas',s.inspected,'un.'),m('pulse','Impulso atual',s.pulseElapsed,'ms'),m('lastpulse','Último impulso',s.lastPulse,'ms'),m('wrong','Erros de classificação',s.wrong,'un.','warn'),m('conflicts','Interbloqueios violados',s.conflicts,'un.','warn')];
}
export const timedPhases={feed:'Alimentação',inspect:'Medição / inspeção',approach:'Transporte para expulsor',station:'Peça na estação de expulsão',retract:'Expulsão / recolha',pass:'Saída em frente','pass-confirmed':'Saída direta confirmada','reject-confirmed':'Saída lateral confirmada'};
