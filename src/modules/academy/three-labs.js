import {isFive,fiveInputs,fiveOutputs,fiveVars,fiveProgram,initFive,fiveSensors,fiveOperator,stepFive,fiveInvariants,fiveMetrics} from './five-labs.js';
/** Three original educational plants; positions are virtual. PLC outputs alone actuate motion. */
import {TIMED_LABS,isTimedLab,timedInputs,timedOutputs,timedVars,timedProgram,initTimed,timedSensors,timedOperator,stepTimed,timedInvariants,timedMetrics} from './timed-labs.js';
import {contact,rung} from '../plc/index.js';
export const SORT_BOX='lab-box-size', SED='lab-sed-shuttle', LIFT='lab-elevator-3';
const ids=[SORT_BOX,SED,LIFT];
export const isThreeLab=c=>ids.includes(typeof c==='string'?c:c?.scenario)||isTimedLab(c)||isFive(c);
export const THREE_LABS=[
 ...TIMED_LABS,
 {id:SORT_BOX,code:'TR-602',name:'Trieuse de caixas grandes e pequenas',category:'Produção',level:'Intermédio',duration:'30–45 min',icon:'box-size',description:'Duas vias, transportador, fotocélula, sensor de altura e desviador pneumático.',goal:'Separar caixas por altura, sem movimentos incompatíveis.',mission:['Arranque e retenção com proteções.','Detetar chegada à estação e altura.','Separar grandes pelo desviador; pequenas em frente.','Contar caixas em cada saída e retomar a alimentação.']},
 {id:SED,code:'TR-603',name:'Bancada SED · Triagem e carrinho',category:'Automação sequencial',level:'Avançado',duration:'60–90 min',icon:'sed-shuttle',description:'Quatro transportadores em dois níveis, cinco cilindros e carrinho motorizado com retorno ao stock.',goal:'Coordenar a bancada do TP SED por sensores físicos e Ladder.',mission:['START e Inicialização: V5 eleva peça do stock, V1 carrega CV1.','CV1: v0 inicial; sensores de altura selecionam v1 ou v2.','V2 envia pequenas a CV2; V3 envia grandes a CV3.','Posicionar o carrinho à esquerda/direita e receber a peça.','Retornar ao centro; V4 transfere para CV4 e retorno ao stock.','Contabilizar e garantir STOP, emergência e rearme sem rearranque.']},
 {id:LIFT,code:'EV-301',name:'Elevador de três pisos',category:'Infraestrutura',level:'Avançado',duration:'45–75 min',icon:'elevator-3',description:'Torre com cabina, guias, portas de patamar, sensores de nível, chamadas e painel de comando.',goal:'Atender pedidos dos três pisos com retenção do destino e interbloqueio motor/portas.',mission:['START habilita o comando. Selecione pisos 0, 1 e 2.','Memorizar o destino até chegar; não comandar subida e descida em simultâneo.','Abrir só em nível de piso; motor apenas com portas fechadas.','Temporizar porta aberta durante 1,5 s e fechar.','Obstrução impede fecho e reabre; emergência exige rearme e START.']}
];
const p=(a,n)=>[a,n];
const IO={
 [SORT_BOX]:{i:[p('I0.4','B1 · Caixa na triagem'),p('I1.0','B2 · Caixa grande'),p('I1.1','B3 · Caixa na alimentação'),p('I1.2','B4 · Caixa via pequena'),p('I1.3','B5 · Caixa via grande'),p('I1.4','V1 recolhido'),p('I1.5','V1 estendido'),p('I1.6','Alimentação disponível')],q:[p('Q0.0','KM1 · Transportador principal'),p('Q0.1','V1 · Desviar caixa grande'),p('Q0.2','H2 · Falha'),p('Q1.0','KM2 · Via pequena'),p('Q1.1','KM3 · Via grande')]},
 [SED]:{i:[p('I0.4','C2 · Peça no aiguillage'),p('I1.0','Stock disponível / peça em V5'),p('I1.1','C1 · Peça elevada'),p('I1.2','Peça sobre CV1'),p('I1.3','C4 · Altura baixa detetada'),p('I1.4','C3 · Altura alta detetada'),p('I1.5','Peça no fim de CV2'),p('I1.6','Peça no fim de CV3'),p('I1.7','Peça no carrinho'),p('I2.0','Butée esquerda'),p('I2.1','C5 · Posição central'),p('I2.2','Butée direita'),p('I2.3','C6 · Peça no CV4'),p('I2.4','Botão inicialização'),p('I2.5','Peça em CV2'),p('I2.6','Peça em CV3'),p('I2.7','Peça em transferência V4'),...Array.from({length:5},(_,i)=>[p('I'+(3+Math.floor(i*2/8))+'.'+(i*2%8),'V'+(i+1)+' recolhido'),p('I'+(3+Math.floor((i*2+1)/8))+'.'+((i*2+1)%8),'V'+(i+1)+' estendido')]).flat()],q:[p('Q0.0','M1 · CV1'),p('Q0.1','M2 · CV2 pequenas'),p('Q0.2','H2 · Falha'),p('Q0.3','M3 · CV3 grandes'),p('Q0.4','M4 · CV4 retorno'),p('Q0.5','Carrinho esquerda'),p('Q0.6','Carrinho direita'),p('Q1.0','V1 · Carregar CV1'),p('Q1.1','V2 · Desviar pequenas'),p('Q1.2','V3 · Desviar grandes'),p('Q1.3','V4 · Transferir para CV4'),p('Q1.4','V5 · Elevar peça'),p('AQ0','Variador CV1 (mV)')]},
 [LIFT]:{i:[p('I0.4','Sensor nível piso 0'),p('I1.0','Sensor nível piso 1'),p('I1.1','Sensor nível piso 2'),p('I1.2','Portas fechadas / bloqueadas'),p('I1.3','Portas completamente abertas'),p('I1.4','Barreira de obstrução'),p('I1.5','Pedido piso 0'),p('I1.6','Pedido piso 1'),p('I1.7','Pedido piso 2'),p('I2.0','Posição abaixo de piso 1'),p('I2.1','Posição acima de piso 1')],q:[p('Q0.0','KM1 · Subir'),p('Q0.1','KM2 · Descer'),p('Q0.2','H2 · Falha'),p('Q1.0','M3 · Abrir portas'),p('Q1.1','M4 · Fechar portas')]}
};
export const threeInputs=c=>isFive(c)?fiveInputs(c):isTimedLab(c)?timedInputs(c):IO[c.scenario].i;
export const threeOutputs=c=>isFive(c)?fiveOutputs(c):isTimedLab(c)?timedOutputs(c):IO[c.scenario].q;
export const threeVars=c=>isFive(c)?fiveVars(c):isTimedLab(c)?timedVars(c):[p('M0.0','Ciclo autorizado'),...(c.scenario===SED?[p('M0.1','Inicialização memorizada'),p('M1.0','Retorno vindo da direita'),p('M1.1','Retorno vindo da esquerda')]:c.scenario===LIFT?[p('M1.0','Destino piso 0'),p('M1.1','Destino piso 1'),p('M1.2','Destino piso 2'),p('M2.0','Ciclo de abertura'),p('M2.1','Ciclo de fecho'),p('T1','TON · Portas abertas')]:[])];
const net=(a,name,branches,props={})=>({...rung(a),name,branches:branches.map(b=>b.map(x=>typeof x==='string'?contact(x.replace(/^!/,''),x.startsWith('!')?'NC':'NO'):x)),action:{...rung(a).action,...props,address:a}});
export function threeProgram(c){
 if(isFive(c))return fiveProgram(c);
 if(isTimedLab(c))return timedProgram(c);
 const safe=['I0.1','I0.2','I0.3'], ns=[net('M0.0','Marcha e auto-retenção',[['I0.0',...safe],['M0.0',...safe]])], m='M0.0';
 const add=(a,n,...bs)=>ns.push(net(a,n,bs.map(b=>[m,...b])));
 if(c.scenario===SORT_BOX){
  add('Q0.0','Conduzir à triagem',['I1.1','!I0.4','I1.4'],['I0.4','!I1.0','I1.4','!I1.2','!I1.3']);
  add('Q0.1','Desviar a caixa alta',['I0.4','I1.0','!I1.2','!I1.3']);
  add('Q1.0','Evacuar caixa pequena',['I1.2']);
  add('Q1.1','Evacuar caixa grande',['I1.3']);
 }else if(c.scenario===SED){
  add('M0.1','Memorizar inicialização',['I2.4'],['M0.1']);
  const act=(a,n,...bs)=>add(a,n,...bs.map(b=>['M0.1',...b]));
  act('Q1.4','V5 elevar e manter até V1',['I1.0'],['I1.1']);
  act('Q1.0','V1 transferir peça elevada',['I1.1','I4.1']);
  act('Q0.0','CV1 transportar',['I1.2','!I0.4']);
  // Real numerical setpoint; all MOVs evaluated each scan in order.
  ns.push(net('AQ0','Referência de velocidade zero',[[]],{type:'MOV',source:0}));
  for(const [label,cond,speed] of [['v0 inicial',['!I1.3'],3500],['v1 pequena',['I1.3','!I1.4'],5500],['v2 grande',['I1.3','I1.4'],7500]])ns.push(net('AQ0',label,[[m,'M0.1','Q0.0',...cond]],{type:'MOV',source:speed}));
  act('Q1.1','V2 orientar peça pequena',['I0.4','I1.3','!I1.4']);
  act('Q1.2','V3 orientar peça grande',['I0.4','I1.4']);
  act('Q0.1','CV2 transportar e carregar',['I2.5','!I1.5'],['I1.5','I2.0']);
  act('Q0.3','CV3 transportar e carregar',['I2.6','!I1.6'],['I1.6','I2.2']);
  add('M1.0','Retorno da direita',['I1.7','I2.2'],['M1.0','I1.7','!I2.1']);
  add('M1.1','Retorno da esquerda',['I1.7','I2.0'],['M1.1','I1.7','!I2.1']);
  act('Q0.5','Carrinho para esquerda',['I2.5','!I2.0','!I1.7'],['I1.7','!I2.1','M1.0']);
  act('Q0.6','Carrinho para direita',['I2.6','!I2.2','!I1.7'],['I1.7','!I2.1','M1.1']);
  act('Q1.3','V4 transferir no centro',['I1.7','I2.1'],['I2.7']);
  act('Q0.4','CV4 retorno',['I2.3']);
 }else{
  const calls=['I1.5','I1.6','I1.7'], targets=['M1.0','M1.1','M1.2'], floors=['I0.4','I1.0','I1.1'];
  targets.forEach((a,i)=>add(a,'Memorizar destino piso '+i,[calls[i],a],[calls[i],...targets.filter(x=>x!==a).map(x=>'!'+x)]));
  ns.push(net('T1','Porta aberta 1,5 s',[[m,'I1.3']],{type:'TON',preset:1500}));
  add('M2.1','Memorizar fecho',['T1','!I1.2','!I1.4'],['M2.1','!I1.2','!I1.4']);
  add('M2.0','Ciclo de abertura',...floors.map((f,i)=>[f,targets[i],'!M2.1','!T1']),['M2.0','!M2.1','!T1'],['I1.4','!I1.2','!M2.1']);
  add('Q1.0','Abrir em piso',...floors.map(f=>[f,'M2.0','!I1.3']));
  add('Q1.1','Fechar após permanência',['M2.1','!I1.2','!I1.4'],['!M2.0','!I1.2','!I1.3','!I1.4']);
  add('Q0.0','Subir com porta fechada',['I1.2','!M2.0','M1.2','!I1.1'],['I1.2','!M2.0','M1.1','I2.0']);
  add('Q0.1','Descer com porta fechada',['I1.2','!M2.0','M1.0','!I0.4'],['I1.2','!M2.0','M1.1','I2.1']);
 }
 ns.push(net('Q0.2','Alarme proteção',[['!I0.2'],['!I0.3']]));
 return ns;
}
const clip=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const at=(n,t)=>Math.abs(n-t)<1e-6;
const toward=(n,t,step)=>Math.abs(t-n)<=step?t:n+Math.sign(t-n)*step;
const evt=(s,msg)=>{s.log.unshift({time:s.time,msg});s.log=s.log.slice(0,40);};
const piece=id=>({id,tall:id%2===0});
export function initThree(c,base){
 if(isFive(c))return initFive(c,base);
 if(isTimedLab(c))return initTimed(c,base);
 if(c.scenario===SORT_BOX)return {...base,phase:'feed',piece:piece(1),nextId:2,p:0,bins:[0,0],wrong:0,feedCount:1,cylinder:0,route:null,conflicts:0};
 if(c.scenario===SED)return {...base,phase:'stock',piece:piece(1),nextId:2,p:0,bins:[0,0],wrong:0,feedCount:1,cart:0,cyl:[0,0,0,0,0],route:null,conflicts:0,speed:0,operator:{...base.operator,init:false}};
 return {...base,phase:'idle',height:0,door:0,calls:[false,false,true],served:[0,0,0],lastServed:null,conflicts:0,autoWait:0,autoIdx:0,operator:{...base.operator,obstruction:false}};
}
export function threeSensors(c,s){
 if(isFive(c))return fiveSensors(c,s);
 if(isTimedLab(c))return timedSensors(c,s);
 if(c.scenario===SORT_BOX){const f=s.phase;return {'I0.4':f==='sort','I1.0':f==='sort'&&s.piece.tall,'I1.1':f==='feed','I1.2':f==='small','I1.3':f==='large','I1.4':at(s.cylinder,0),'I1.5':at(s.cylinder,1),'I1.6':s.operator.feed};}
 if(c.scenario===SED){const f=s.phase,measure=f==='divert'||f==='cv1'&&s.p>=.34;const z=s.cart;const bits={'I0.4':f==='divert','I1.0':f==='stock'&&s.operator.feed,'I1.1':f==='feed','I1.2':f==='cv1','I1.3':measure,'I1.4':measure&&s.piece.tall,'I1.5':f==='cv2'&&at(s.p,1),'I1.6':f==='cv3'&&at(s.p,1),'I1.7':f==='shuttle','I2.0':at(z,-1),'I2.1':at(z,0),'I2.2':at(z,1),'I2.3':f==='cv4','I2.4':s.operator.init,'I2.5':f==='cv2','I2.6':f==='cv3','I2.7':f==='unload'};s.cyl.forEach((n,i)=>{bits['I'+(3+Math.floor(i*2/8))+'.'+(i*2%8)]=at(n,0);bits['I'+(3+Math.floor((i*2+1)/8))+'.'+((i*2+1)%8)]=at(n,1);});return bits;}
 return {'I0.4':at(s.height,0),'I1.0':at(s.height,1),'I1.1':at(s.height,2),'I1.2':at(s.door,0),'I1.3':at(s.door,1),'I1.4':s.operator.obstruction,'I1.5':s.calls[0],'I1.6':s.calls[1],'I1.7':s.calls[2],'I2.0':s.height<1-1e-6,'I2.1':s.height>1+1e-6};
}
export function threeOperator(s,cmd){
 if(isFive(s.kind))return fiveOperator(s,cmd);
 if(isTimedLab(s.kind))return timedOperator(s,cmd);
 if(s.kind===SED&&cmd==='initialize'){s.operator.init=true;return true;}
 if(s.kind===LIFT&&/^call:[012]$/.test(cmd)){s.calls[Number(cmd.slice(-1))]=true;return true;}
 if(s.kind===LIFT&&cmd==='obstruction'){s.operator.obstruction=!s.operator.obstruction;return true;}
 return false;
}
function conflict(s){s.blocked=true;s.conflicts++;}
function finish(s,route){s.bins[route]++;s.count++;s.cycles++;if(+s.piece.tall!==route){s.wrong++;evt(s,'Classificação incorreta · peça '+s.piece.id);}else evt(s,'Peça '+s.piece.id+' · '+(route?'grande':'pequena')+' concluída.');s.piece=piece(s.nextId++);s.feedCount++;s.p=0;s.phase=s.kind===SED?'stock':'feed';s.route=null;}
const active=(s,v,q)=>{if(!v[q])return false;s.actual[q]=true;return true;};
const progress=(s,d)=>{s.p=clip(s.p+d);return at(s.p,1);};
function stepBox(s,v,h){
 const f=s.phase;
 if(v['Q0.0']&&v['Q0.1']){conflict(s);return;}
 // No hidden route decisions: the output selecting the branch determines the destination.
 if(f==='feed'&&s.operator.feed&&s.cylinder===0&&active(s,v,'Q0.0')){if(progress(s,h*.65)){s.phase='sort';s.p=0;}}
 else if(f==='sort'){
  if(active(s,v,'Q0.1')){s.cylinder=toward(s.cylinder,1,h*2);if(at(s.cylinder,1)){s.phase='large';s.route=1;s.p=0;}}
  else if(s.cylinder===0&&active(s,v,'Q0.0')){s.phase='small';s.route=0;s.p=0;}
 }else if(f==='small'&&active(s,v,'Q1.0')){if(progress(s,h*.85))finish(s,0);}
 else if(f==='large'&&active(s,v,'Q1.1')){if(progress(s,h*.85))finish(s,1);}
 if(!v['Q0.1'])s.cylinder=toward(s.cylinder,0,h*2);
}
function stepSed(s,v,h){
 const f=s.phase;
 if((v['Q0.5']&&v['Q0.6'])||(v['Q1.1']&&v['Q1.2'])){conflict(s);return;}
 const q=['Q1.0','Q1.1','Q1.2','Q1.3','Q1.4'];
 // Single-acting command model: powered extension, spring return when released.
 q.forEach((a,i)=>{s.cyl[i]=toward(s.cyl[i],v[a]?1:0,h*2.5);if(v[a])s.actual[a]=true;});
 if(v['Q0.5']||v['Q0.6']){
  if(f==='unload'||f==='cv4'||(f==='shuttle'&&v['Q1.3'])){conflict(s);return;}
  const dir=v['Q0.5']?-1:1;
  let target=dir;if(f==='shuttle'&&Math.sign(s.cart)===-dir)target=0;
  if(f==='shuttle'&&at(s.cart,0))target=0;
  s.cart=toward(s.cart,target,h*1.3);s.actual[dir<0?'Q0.5':'Q0.6']=true;
 }
 s.speed=0;
 if(f==='stock'&&s.operator.feed&&v['Q1.4']&&at(s.cyl[4],1)){s.phase='feed';s.p=0;}
 else if(f==='feed'&&v['Q1.4']&&v['Q1.0']&&at(s.cyl[0],1)){s.phase='cv1';s.p=0;}
 else if(f==='cv1'&&v['Q0.0']){
  const speed=clip(Number(v.AQ0)||0,0,10000);s.speed=speed;s.actual.AQ0=speed;
  if(speed){s.actual['Q0.0']=true;if(progress(s,h*speed/6500)){s.phase='divert';s.p=0;}}
 }else if(f==='divert'){
  const r=v['Q1.1']?0:v['Q1.2']?1:null;
  if(r!==null&&at(s.cyl[r+1],1)){s.route=r;s.phase=r?'cv3':'cv2';s.p=0;}
 }else if(f==='cv2'||f==='cv3'){
  const route=f==='cv3'?1:0,drive=route?'Q0.3':'Q0.1',end=route?1:-1;
  if(v[drive]){if(!at(s.p,1)){s.actual[drive]=true;progress(s,h*.95);}else if(at(s.cart,end)){s.actual[drive]=true;s.phase='shuttle';s.p=0;}}
 }else if(f==='shuttle'&&at(s.cart,0)&&v['Q1.3']){s.phase='unload';s.p=0;}
 else if(f==='unload'&&v['Q1.3']&&at(s.cart,0)&&at(s.cyl[3],1)){s.phase='cv4';s.p=0;}
 else if(f==='cv4'&&active(s,v,'Q0.4')){if(progress(s,h*.9))finish(s,s.route);}
}
function stepLift(s,v,h){
 const up=!!v['Q0.0'],down=!!v['Q0.1'],open=!!v['Q1.0'],close=!!v['Q1.1'],floor=[0,1,2].find(i=>at(s.height,i));
 if(up&&down||open&&close||(up||down)&&(open||close)||((up||down)&&!at(s.door,0))||open&&floor===undefined||close&&s.operator.obstruction){conflict(s);return;}
 if(up||down){const dir=up?1:-1;
  // Stop physically at the next level sensor. PLC reevaluates target before next scan.
  const next=dir>0?Math.min(2,Math.floor(s.height+1e-6)+1):Math.max(0,Math.ceil(s.height-1e-6)-1);
  s.height=toward(s.height,next,h*.68);s.actual[up?'Q0.0':'Q0.1']=true;s.phase=up?'up':'down';return;
 }
 if(open&&floor!==undefined){s.door=toward(s.door,1,h*1.6);s.actual['Q1.0']=true;s.phase='opening';}
 else if(close){s.door=toward(s.door,0,h*1.6);s.actual['Q1.1']=true;s.phase='closing';}
 else s.phase=at(s.door,1)?'door-open':'idle';
 if(at(s.door,1)&&floor!==undefined&&s.calls[floor]){s.calls[floor]=false;s.served[floor]++;s.count++;s.cycles++;s.lastServed=floor;evt(s,'Chamada piso '+floor+' atendida.');}
 if(s.operator.feed&&!s.calls.some(Boolean)&&at(s.door,0)){s.autoWait+=h;if(s.autoWait>1){const sequence=[0,1,2,1];s.calls[sequence[s.autoIdx++%sequence.length]]=true;s.autoWait=0;}}
}
export function stepThree(c,s,v,dt){
 if(isFive(c))return stepFive(c,s,v,dt);
 if(isTimedLab(c))return stepTimed(c,s,v,dt);
 // Do not simulate process motion without field permissives, even with faulty student code.
 if(!v['I0.1']||!v['I0.2']||!v['I0.3']){if(c.scenario===SED)s.speed=0;return;}
 const h=dt/1000;
 if(c.scenario===SORT_BOX)stepBox(s,v,h);
 else if(c.scenario===SED)stepSed(s,v,h);
 else stepLift(s,v,h);
}
export function threeInvariants(s){
 if(isFive(s.kind))return fiveInvariants(s);
 if(isTimedLab(s.kind))return timedInvariants(s);
 if(s.kind===LIFT)return {bounds:s.height>=0&&s.height<=2&&s.door>=0&&s.door<=1&&(!s.door||[0,1,2].some(x=>at(s.height,x))),conservation:s.served.reduce((a,b)=>a+b,0)===s.count,quality:s.conflicts===0};
 return {bounds:s.p>=0&&s.p<=1&&(s.kind!==SED||s.cart>=-1&&s.cart<=1&&s.cyl.every(x=>x>=0&&x<=1)),conservation:s.bins.reduce((a,b)=>a+b,0)===s.count&&s.feedCount===s.count+1,quality:s.wrong===0&&s.conflicts===0};
}
export function threeMetrics(s){
 if(isFive(s.kind))return fiveMetrics(s);
 if(isTimedLab(s.kind))return timedMetrics(s);
 const m=(id,label,value,unit='',tone='')=>({id,label,value,unit,tone});
 if(s.kind===LIFT)return [m('count','Chamadas atendidas',s.count,'un.','good'),m('position','Altura virtual',s.height.toFixed(2),'pisos'),m('doors','Porta aberta',Math.round(s.door*100),'%'),m('pending','Chamadas pendentes',s.calls.filter(Boolean).length),...s.served.map((n,i)=>m('floor'+i,'Piso '+i,n,'un.')),m('conflicts','Interbloqueios violados',s.conflicts,'un.','warn')];
 return [m('count','Peças concluídas',s.count,'un.','good'),m('small','Pequenas',s.bins[0],'un.'),m('large','Grandes',s.bins[1],'un.'),m('wrong','Erros de classificação',s.wrong,'un.','warn'),m('conflicts','Conflitos',s.conflicts,'un.','warn'),...(s.kind===SED?[m('speed','CV1 · referência',s.speed,'mV'),m('cart','Carrinho',s.cart.toFixed(2),'posição')]:[])];
}
export const threePhases={feed:'Alimentação / V1',sort:'Deteção e triagem',small:'Evacuação pequena',large:'Evacuação grande',stock:'Elevação V5',cv1:'CV1 · medição e transporte',divert:'Aiguillage V2 / V3',cv2:'CV2 · pequenas',cv3:'CV3 · grandes',shuttle:'Carrinho · retorno ao centro',unload:'Transferência V4',cv4:'CV4 · retorno ao stock',idle:'Cabina em espera',up:'Cabina a subir',down:'Cabina a descer',opening:'Abertura das portas',closing:'Fecho das portas','door-open':'Porta aberta'};
