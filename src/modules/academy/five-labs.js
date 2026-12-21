/** Original virtual educational workcells. No actuator moves without a commanded output. */
import {contact,rung} from '../plc/index.js';
export const WASH='lab-car-wash', PACK='lab-carton-pack', STORE='lab-asrs', DRILL='lab-drill-cell', WEIGH='lab-granular-weigh';
const ALL=[WASH,PACK,STORE,DRILL,WEIGH];
const kind=c=>typeof c==='string'?c:c?.scenario;
export const isFive=c=>ALL.includes(kind(c));
export const FIVE_LABS=[
 {id:WASH,code:'CW-606',name:'Estação automática de lavagem de veículos',category:'Automação sequencial',level:'Intermédio',duration:'35–55 min',icon:'car-wash',description:'Transportador, cinco arcos de tratamento, válvulas, escovas motorizadas e secagem.',goal:'Organizar cinco estações em sequência com tempos PLC e interbloqueio transporte/tratamento.',mission:['Admitir veículo e posicionar em cada arco.','Pré-lavagem, espuma, escovas, enxaguamento e secagem usando temporizadores.','Não transportar durante tratamento e não tratar sem veículo.','Contar veículos concluídos; diagnosticar falta de água e paragem.']},
 {id:PACK,code:'PK-607',name:'Linha automática de embalagem',category:'Produção',level:'Avançado',duration:'45–65 min',icon:'carton-pack',description:'Alimentador de produtos, caixa, seladora, inspeção de quantidade e duas saídas.',goal:'Cumprir receita de produtos por caixa e separar embalagens incompletas.',mission:['Transportar caixa vazia à posição de enchimento.','Alimentar produtos até à receita selecionada (3, 4 ou 6).','Selar e verificar quantidade real no posto de inspeção.','Comandar saída conforme ou rejeição; contar produção.']},
 {id:STORE,code:'WH-608',name:'Armazém automático inteligente AS/RS',category:'Logística',level:'Avançado',duration:'60–90 min',icon:'asrs',description:'Transelevador, dois eixos, garfos telescópicos, seis posições e estação de transferência.',goal:'Armazenar e recuperar cargas mantendo inventário e evitando movimentos com garfos estendidos.',mission:['Solicitar armazenamento ou recuperação de uma posição válida.','Posicionar eixos X/Y e estender/recolher garfos.','Conservar carga e inventário da estante.','Retornar ao posto; impedir movimentos incompatíveis.']},
 {id:DRILL,code:'MC-609',name:'Estação automática de furação',category:'Produção',level:'Intermédio',duration:'35–55 min',icon:'drill-cell',description:'Transportadores, fixação pneumática, árvore de furação e eixo vertical.',goal:'Realizar sequência virtual de fixação, furação temporizada, retorno e descarga.',mission:['Posicionar peça; confirmar fixação.','Habilitar motor da ferramenta e descer eixo apenas com peça fixada.','Temporizar trabalho virtual e subir até ao fim de curso.','Soltar fixação e descarregar; testar comandos incompatíveis.']},
 {id:WEIGH,code:'WG-610',name:'Pesagem e dosagem automática de granulado',category:'Processos sólidos',level:'Avançado',duration:'50–75 min',icon:'granular-weigh',description:'Silo, válvulas de débito rápido/fino, balança, estabilização e rejeição por tolerância.',goal:'Controlar referência de peso, dosar em duas velocidades e validar qualidade do peso final.',mission:['Posicionar recipiente vazio; selecionar referência de 1500, 2000 ou 3000 g.','Dosar rápido até à zona fina, depois em débito reduzido.','Estabilizar medição; comparar massa com tolerância de ±60 g.','Transferir conforme/rejeitado e conservar balanço de massa.']}
];
const pair=(a,b)=>[a,b],list=(prefix,labels)=>labels.map((v,i)=>pair(prefix+i,v));
const ws=['Pré-lavagem','Espuma','Escovas','Enxaguamento','Secagem'], wq=['Q0.1','Q1.0','Q1.1','Q1.2','Q1.3'], wp=[800,600,1000,800,900], wi=ws.map((_,i)=>'I1.'+i), wpos=[.17,.33,.50,.67,.83];
export const FIVE_WASH_POS=wpos;
const IO={
 [WASH]:{i:[['I0.4','Presença à entrada'],...wi.map((a,i)=>[a,'Presença · '+ws[i]]),['I1.5','Veículo em transferência'],['I1.6','Alimentação autorizada'],['I1.7','Água disponível']],q:[['Q0.0','KM · Transporte'],...wq.map((a,i)=>[a,ws[i]]),['Q0.2','Alarme proteção']]},
 [PACK]:{i:[['I0.4','Caixa na entrada'],['I1.0','Caixa na dosagem'],['I1.1','Caixa na seladora'],['I1.2','Caixa na inspeção'],['I1.3','Alimentador disponível'],['I1.4','Selo confirmado'],['I1.5','Caixa em deslocamento'],['I1.6','Alimentação de caixas'],['AI0','Produtos contados no enchimento'],['AI1','Receita da caixa'],['AI2','Quantidade na inspeção']],q:[['Q0.0','Transportador'],['Q0.1','Alimentador de produtos'],['Q1.0','Seladora'],['Q1.2','Saída conforme'],['Q1.3','Desviador de rejeição'],['Q0.2','Alarme proteção']]},
 [STORE]:{i:[['I0.4','Pedido de operação no cais'],['I1.0','Em posicionamento'],['I1.1','Posição de transferência confirmada'],['I1.2','Recolha de garfos'],['I1.3','Garfos recolhidos'],['I1.4','Garfos estendidos'],['I1.5','Retorno ao cais'],['I1.6','Chegada ao cais'],['I1.7','Carga nos garfos'],['AI0','Posição X virtual'],['AI1','Posição Y virtual'],['AI2','Destino X'],['AI3','Destino Y']],q:[['Q0.0','Eixo X direita'],['Q0.1','Eixo X esquerda'],['Q1.0','Eixo Y sobe'],['Q1.1','Eixo Y desce'],['Q1.2','Estender garfos'],['Q1.3','Recolher garfos'],['Q1.4','Transferência no cais'],['Q0.2','Alarme proteção']]},
 [DRILL]:{i:[['I0.4','Peça entrada'],['I1.0','Peça posicionada'],['I1.1','Fixação confirmada'],['I1.2','Ferramenta no alto'],['I1.3','Ferramenta no fundo'],['I1.4','Furação concluída fisicamente'],['I1.5','Peça a descarregar'],['I1.6','Fixador recolhido'],['I1.7','Alimentação disponível']],q:[['Q0.0','Transportador'],['Q0.1','Fixar peça'],['Q1.0','Motor da ferramenta'],['Q1.1','Descer ferramenta'],['Q1.2','Subir ferramenta'],['Q1.3','Libertar fixação'],['Q0.2','Alarme proteção']]},
 [WEIGH]:{i:[['I0.4','Recipiente entrada'],['I1.0','Recipiente na balança'],['I1.1','Massa para estabilizar'],['I1.2','Materia-prima disponível'],['I1.3','Alimentação de recipientes'],['I1.4','Recipiente em movimento'],['AI0','Carga medida (g)'],['AI1','Referência ativa (g)'],['AI2','Limiar dosagem fina (g)'],['AI3','Limite inferior (g)'],['AI4','Limite superior (g)']],q:[['Q0.0','Transportador'],['Q0.1','Válvula rápida'],['Q1.0','Válvula fina'],['Q1.2','Saída conforme'],['Q1.3','Saída rejeitada'],['Q0.2','Alarme proteção']]}
};
export const fiveInputs=c=>IO[kind(c)].i;
export const fiveOutputs=c=>IO[kind(c)].q;
export const fiveVars=c=>[['M0.0','Marcha memorizada'],...(kind(c)===WASH?ws.map((n,i)=>['T'+(i+1),'TON · '+n]):kind(c)===PACK?[['T1','TON · Selagem']]:kind(c)===DRILL?[['T1','TON · Furação'],['M0.1','Furação temporizada concluída']]:kind(c)===WEIGH?[['T1','TON · Estabilização']]:[])];
const compare=(address,type,value)=>({address,type,value});
const no=x=>typeof x==='string'?contact(x.replace(/^!/,''),x.startsWith('!')?'NC':'NO'):{...contact(x.address,x.type),value:x.value};
const net=(a,name,branches,props={})=>({...rung(a),name,branches:branches.map(b=>b.map(no)),action:{...rung(a).action,...props,address:a}});
export function fiveProgram(c){
 const m='M0.0',safe=['I0.1','I0.2','I0.3'],ns=[net(m,'Marcha e auto-retenção',[['I0.0',...safe],[m,...safe]])];
 const add=(a,n,...bs)=>ns.push(net(a,n,bs.map(b=>[m,...b])));
 const ton=(a,n,branches,pt)=>ns.push(net(a,n,branches.map(b=>[m,...b]),{type:'TON',preset:pt}));
 if(kind(c)===WASH){
  for(let i=0;i<5;i++){const t='T'+(i+1),permit=i===4?[]:['I1.7'];ton(t,'Tempo '+ws[i],[[wi[i],wq[i],...permit],[wi[i],t,...permit]],wp[i]);add(wq[i],ws[i],[wi[i],'!'+t,...permit]);}
  add('Q0.0','Transportar entre arcos',['I1.5',...wi.map(a=>'!'+a)],['I0.4','I1.6',...wi.map(a=>'!'+a)],...wi.map((a,i)=>[a,'T'+(i+1)]));
 }else if(kind(c)===PACK){
  add('Q0.0','Avançar caixa',['I0.4','I1.6'],['I1.5'],['I1.0',compare('AI0','GE','AI1')],['I1.1','T1']);
  add('Q0.1','Dosear unidades',['I1.0','I1.3',compare('AI0','LT','AI1')]);
  ton('T1','Tempo de selagem',[['I1.1','Q1.0'],['I1.1','T1']],700);
  add('Q1.0','Selar caixa',['I1.1','!T1']);
  add('Q1.2','Encaminhar conforme',['I1.2','I1.4',compare('AI2','EQ','AI1')]);
  add('Q1.3','Encaminhar rejeição',['I1.2','!I1.4'],['I1.2',compare('AI2','NE','AI1')]);
 }else if(kind(c)===STORE){
  add('Q1.4','Transferir cais',['I0.4'],['I1.6']);
  const travel=['I1.0','I1.3'],back=['I1.5','I1.3'];
  for(const [a,n,condition] of [['Q0.0','Direita','LT'],['Q0.1','Esquerda','GT']])add(a,n,[...travel,compare('AI0',condition,'AI2')],[...back,compare('AI0',condition,'AI2')]);
  for(const [a,n,condition] of [['Q1.0','Subir','LT'],['Q1.1','Descer','GT']])add(a,n,[...travel,compare('AI0','EQ','AI2'),compare('AI1',condition,'AI3')],[...back,compare('AI0','EQ','AI2'),compare('AI1',condition,'AI3')]);
  add('Q1.2','Estender no destino',['I1.1','!I1.4']);
  add('Q1.3','Recolher após transferência',['I1.2','!I1.3']);
 }else if(kind(c)===DRILL){
  add('Q0.0','Transportar peça',['I0.4','I1.7','I1.2','I1.6'],['I1.5','I1.2','I1.6']);
  // Position sensor stays true for entire machining sequence; guard conditions determine motion.
  add('Q0.1','Fechar fixador',['I1.0','!I1.1','!I1.4','I1.2']);
  add('Q1.0','Rotação de ferramenta',['I1.0','I1.1','!M0.1']);
  add('Q1.1','Descida',['I1.0','I1.1','!I1.3','!M0.1','Q1.0']);
  ton('T1','Permanência no fundo',[['I1.0','I1.1','I1.3','Q1.0']],800);
  ns.push(net('M0.1','Memória de trabalho concluído',[['I1.0','I1.4','T1'],['I1.0','M0.1']]));
  add('Q1.2','Recuar',['I1.0','I1.1','I1.4','M0.1','!I1.2']);
  add('Q1.3','Abrir fixador',['I1.0','I1.4','M0.1','I1.2','!I1.6']);
 }else if(kind(c)===WEIGH){
  add('Q0.0','Admitir recipiente',['I0.4','I1.3'],['I1.4']);
  add('Q0.1','Dosagem rápida',['I1.0','I1.2',compare('AI0','LT','AI2')]);
  add('Q1.0','Dosagem fina',['I1.0','I1.2',compare('AI0','GE','AI2'),compare('AI0','LT','AI1')]);
  ton('T1','Estabilizar peso',[['I1.1']],600);
  add('Q1.2','Aceitar massa',['I1.1','T1',compare('AI0','GE','AI3'),compare('AI0','LE','AI4')]);
  add('Q1.3','Rejeitar massa',['I1.1','T1',compare('AI0','LT','AI3')],['I1.1','T1',compare('AI0','GT','AI4')]);
 }
 ns.push(net('Q0.2','Sinalização de proteção',[['!I0.2'],['!I0.3']]));
 return ns;
}
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const towards=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const eq=(a,b)=>Math.abs(a-b)<1e-8;
const evt=(s,msg)=>{s.log.unshift({time:s.time,msg});s.log=s.log.slice(0,40);};
const ok=(s)=>{s.count++;s.cycles++;};
const active=(s,v,q)=>{if(!v[q])return false;s.actual[q]=true;return true;};
const reject=(s,msg='Comandos incompatíveis')=>{s.blocked=true;s.conflicts++;if(s.conflicts===1)evt(s,msg);};
export function initFive(c,b){
 const s={...b,p:0,conflicts:0,wrong:0,good:0,rejected:0,phase:'feed',forceDefect:false,completed:0};
 if(kind(c)===WASH)return {...s,stage:0,treatment:[0,0,0,0,0],water:0,operator:{...b.operator,water:true}};
 if(kind(c)===PACK)return {...s,recipe:4,target:4,products:0,actualQty:0,seal:0,sealOK:false,feedTime:0,totalProducts:0,lost:0,shipped:0,boxRejects:0};
 if(kind(c)===STORE)return {...s,phase:'dock',slots:Array(6).fill(null),x:0,y:0,fork:0,carry:null,job:null,requested:null,nextId:1,stored:0,retrieved:0,arrival:0,departed:0,transfer:0,operator:{...b.operator,auto:true}};
 if(kind(c)===DRILL)return {...s,clamp:0,tool:0,work:0,spindle:0,done:false,piecesAdmitted:0,cutTime:0};
 return {...s,recipe:2000,target:2000,mass:0,totalMass:0,goodMass:0,rejectMass:0,stabilized:0,phase:'feed',lastMass:0};
}
const slotXY=i=>({x:i%3+1,y:Math.floor(i/3)+1});
export function storeDest(s){return s.phase==='return'||s.phase==='unload'?{x:0,y:0}:s.job?slotXY(s.job.slot):{x:0,y:0};}
function candidate(s){if(s.requested)return s.requested;if(!s.operator.auto||!s.operator.feed)return null;const full=s.slots.filter(Boolean).length;return full>=3?{type:'retrieve',slot:s.slots.findIndex(Boolean)}:{type:'store',slot:s.slots.findIndex(x=>!x)};}
export function fiveSensors(c,s){
 const f=s.phase;
 if(kind(c)===WASH)return {'I0.4':f==='feed','I1.5':f==='move'||f==='exit','I1.6':s.operator.feed,'I1.7':s.operator.water,...Object.fromEntries(wi.map((a,i)=>[a,f==='service'&&s.stage===i]))};
 if(kind(c)===PACK)return {'I0.4':f==='feed','I1.0':f==='fill','I1.1':f==='seal','I1.2':f==='inspect','I1.3':s.operator.source,'I1.4':s.sealOK,'I1.5':['move-fill','move-seal','move-inspect'].includes(f),'I1.6':s.operator.feed,'AI0':s.products,'AI1':s.target,'AI2':s.actualQty};
 if(kind(c)===STORE){const {x,y}=storeDest(s);return {'I0.4':f==='dock'&&!!candidate(s),'I1.0':f==='travel','I1.1':f==='transfer','I1.2':f==='retract','I1.3':eq(s.fork,0),'I1.4':eq(s.fork,1),'I1.5':f==='return','I1.6':f==='unload','I1.7':!!s.carry,'AI0':s.x,'AI1':s.y,'AI2':x,'AI3':y};}
 if(kind(c)===DRILL)return {'I0.4':f==='feed','I1.0':f==='workcell','I1.1':eq(s.clamp,1),'I1.2':eq(s.tool,0),'I1.3':eq(s.tool,1),'I1.4':s.done,'I1.5':f==='exit','I1.6':eq(s.clamp,0),'I1.7':s.operator.feed};
 return {'I0.4':f==='feed','I1.0':f==='dose','I1.1':f==='settle','I1.2':s.operator.source,'I1.3':s.operator.feed,'I1.4':f==='move','AI0':Math.round(s.mass*1000)/1000,'AI1':s.target,'AI2':s.target-300,'AI3':s.target-60,'AI4':s.target+60};
}
export function fiveOperator(s,cmd){
 if(s.kind===WASH&&cmd==='water'){s.operator.water=!s.operator.water;return true;}
 if(s.kind===STORE&&cmd==='auto'){s.operator.auto=!s.operator.auto;return true;}
 if(s.kind===STORE&&/^(store|retrieve):[0-5]$/.test(cmd)){
  const [type,k]=cmd.split(':'),slot=+k;
  if(s.phase!=='dock'||s.requested){evt(s,'Pedido recusado: equipamento ocupado.');return true;}
  if(type==='store'&&s.slots[slot]||type==='retrieve'&&!s.slots[slot]){evt(s,'Pedido recusado: posição incompatível.');return true;}
  s.requested={type,slot};evt(s,'Pedido: '+type+' posição '+(slot+1));return true;
 }
 if((s.kind===PACK||s.kind===WEIGH)&&cmd.startsWith('recipe:')){const n=+cmd.slice(7);if((s.kind===PACK?[3,4,6]:[1500,2000,3000]).includes(n)){s.recipe=n;evt(s,'Receita da próxima unidade: '+n);return true;}}
 if((s.kind===PACK||s.kind===WEIGH)&&cmd==='defect'){s.forceDefect=true;return true;}
 return false;
}
function wash(s,v,dt){
 const f=s.phase,drive=!!v['Q0.0'],treat=wq.map(a=>!!v[a]);
 if(treat.filter(Boolean).length>1||drive&&treat.some(Boolean)||treat.some((on,i)=>on&&(f!=='service'||s.stage!==i))){reject(s);return;}
 if(f==='feed'&&drive&&s.operator.feed){s.phase='move';s.actual['Q0.0']=true;}
 else if(f==='move'&&active(s,v,'Q0.0')){s.p=towards(s.p,wpos[s.stage],dt*.0007);if(eq(s.p,wpos[s.stage]))s.phase='service';}
 else if(f==='service'){
  if(treat[s.stage]&&(s.stage===4||s.operator.water)){s.actual[wq[s.stage]]=true;s.treatment[s.stage]+=dt;if(s.stage!==4)s.water+=dt*.003;}
  if(drive){if(s.treatment[s.stage]+1e-8<wp[s.stage])s.wrong++;s.stage++;s.phase=s.stage===5?'exit':'move';s.actual['Q0.0']=true;}
 }else if(f==='exit'&&active(s,v,'Q0.0')){s.p=towards(s.p,1,dt*.0007);if(eq(s.p,1)){ok(s);s.good+=Number(s.treatment.every((x,i)=>x>=wp[i]));evt(s,'Veículo '+s.count+' concluído.');s.p=0;s.phase='feed';s.stage=0;s.treatment.fill(0);}}
}
function pack(s,v,dt){
 const f=s.phase,drive=!!v['Q0.0'],feed=!!v['Q0.1'],seal=!!v['Q1.0'],good=!!v['Q1.2'],bad=!!v['Q1.3'];
 if([drive,feed,seal,good,bad].filter(Boolean).length>1||feed&&f!=='fill'||seal&&f!=='seal'||(good||bad)&&f!=='inspect'){reject(s);return;}
 if(f==='feed'&&drive&&s.operator.feed){s.target=s.recipe;s.unitDefect=s.forceDefect;s.forceDefect=false;s.phase='move-fill';s.actual['Q0.0']=true;}
 else if(f==='move-fill'&&active(s,v,'Q0.0')){s.p=towards(s.p,.30,dt*.0007);if(eq(s.p,.30))s.phase='fill';}
 else if(f==='fill'){
  if(feed&&s.operator.source){s.actual['Q0.1']=true;s.feedTime+=dt;while(s.feedTime>=300){s.feedTime-=300;s.products++;s.actualQty++;s.totalProducts++;if(s.products>=20){reject(s,'Caixa sobrecarregada');return;}}}
  if(drive){s.phase='move-seal';s.actual['Q0.0']=true;}
 }else if(f==='move-seal'&&active(s,v,'Q0.0')){s.p=towards(s.p,.62,dt*.0007);if(eq(s.p,.62))s.phase='seal';}
 else if(f==='seal'){
  if(seal){s.actual['Q1.0']=true;s.seal+=dt;if(s.seal>=700)s.sealOK=true;}
  if(drive){if(s.unitDefect&&s.actualQty>0){s.actualQty--;s.lost++;s.unitDefect=false;}s.phase='move-inspect';s.actual['Q0.0']=true;}
 }else if(f==='move-inspect'&&active(s,v,'Q0.0')){s.p=towards(s.p,.83,dt*.0007);if(eq(s.p,.83))s.phase='inspect';}
 else if(f==='inspect'&&(good||bad)){
  s.actual[good?'Q1.2':'Q1.3']=true;s.completed+=dt;
  if(s.completed>=500){const conform=s.actualQty===s.target&&s.sealOK;if(conform!==good)s.wrong++;ok(s);if(good){s.good++;s.shipped+=s.actualQty;}else{s.rejected++;s.boxRejects+=s.actualQty;}evt(s,(good?'Caixa conforme':'Caixa rejeitada')+' · '+s.actualQty+' produtos');s.phase='feed';s.p=0;s.products=s.actualQty=s.seal=s.feedTime=s.completed=0;s.sealOK=false;}
 }
}
function store(s,v,dt){
 const f=s.phase,bits=['Q0.0','Q0.1','Q1.0','Q1.1','Q1.2','Q1.3','Q1.4'].filter(a=>v[a]);
 if(bits.length>1){reject(s);return;}
 const q=bits[0];if(!q)return;
 if(f==='dock'&&q==='Q1.4'){
  const job=candidate(s);if(!job)return;
  s.requested=null;s.job=job;if(job.type==='store'){s.carry={id:s.nextId++};s.arrival++;}s.phase='travel';s.actual[q]=true;return;
 }
 if((f==='travel'||f==='return')&&['Q0.0','Q0.1','Q1.0','Q1.1'].includes(q)&&eq(s.fork,0)){
  const d=storeDest(s),axis=q.startsWith('Q0')?'x':'y',sign=['Q0.0','Q1.0'].includes(q)?1:-1;
  if(Math.sign(d[axis]-s[axis])!==sign||(axis==='y'&&!eq(s.x,d.x))){reject(s,'Deslocamento fora do destino/ordem');return;}
  s[axis]=towards(s[axis],d[axis],dt*.0017);s.actual[q]=true;
  if(eq(s.x,d.x)&&eq(s.y,d.y))s.phase=f==='travel'?'transfer':'unload';
  return;
 }
 if(f==='transfer'&&q==='Q1.2'){
  s.actual[q]=true;s.fork=towards(s.fork,1,dt*.0025);
  if(eq(s.fork,1)){const j=s.job;if(j.type==='store'&&s.carry&&!s.slots[j.slot]){s.slots[j.slot]=s.carry;s.carry=null;s.stored++;}else if(j.type==='retrieve'&&!s.carry&&s.slots[j.slot]){s.carry=s.slots[j.slot];s.slots[j.slot]=null;s.retrieved++;}else{reject(s,'Transferência sem condições');return;}s.phase='retract';}return;
 }
 if(f==='retract'&&q==='Q1.3'){s.actual[q]=true;s.fork=towards(s.fork,0,dt*.0025);if(eq(s.fork,0))s.phase='return';return;}
 if(f==='unload'&&q==='Q1.4'){s.actual[q]=true;if(s.carry){s.departed++;s.carry=null;}ok(s);s.good++;evt(s,'Operação '+s.job.type+' posição '+(s.job.slot+1)+' concluída.');s.job=null;s.phase='dock';return;}
 reject(s,'Comando fora da janela de transferência');
}
function drill(s,v,dt){
 const f=s.phase,drive=!!v['Q0.0'],close=!!v['Q0.1'],spin=!!v['Q1.0'],down=!!v['Q1.1'],up=!!v['Q1.2'],open=!!v['Q1.3'];
 if((down&&up)||(close&&open)||(drive&&(close||spin||down||up||open||!eq(s.tool,0)||!eq(s.clamp,0)))||((down||up||spin)&&(!eq(s.clamp,1)||f!=='workcell'))||open&&(!eq(s.tool,0)||!s.done)||down&&!spin){reject(s);return;}
 if(f==='feed'&&drive&&s.operator.feed){s.actual['Q0.0']=true;s.p=towards(s.p,.50,dt*.00065);if(eq(s.p,.50)){s.phase='workcell';s.piecesAdmitted++;}}
 else if(f==='workcell'){
  if(close){s.actual['Q0.1']=true;s.clamp=towards(s.clamp,1,dt*.003);}
  if(spin){s.actual['Q1.0']=true;s.spindle+=dt*.018;}
  if(down){s.actual['Q1.1']=true;s.tool=towards(s.tool,1,dt*.0018);}
  if(spin&&eq(s.tool,1)&&!down){s.work+=dt;if(s.work>=650)s.done=true;}
  if(up){s.actual['Q1.2']=true;s.tool=towards(s.tool,0,dt*.0022);}
  if(open){s.actual['Q1.3']=true;s.clamp=towards(s.clamp,0,dt*.003);if(eq(s.clamp,0))s.phase='exit';}
 }else if(f==='exit'&&active(s,v,'Q0.0')){s.p=towards(s.p,1,dt*.00075);if(eq(s.p,1)){ok(s);if(s.done)s.good++;else s.wrong++;evt(s,'Peça furada '+s.count);s.phase='feed';s.p=0;s.work=0;s.done=false;}}
}
function weigh(s,v,dt){
 const f=s.phase,motor=!!v['Q0.0'],fast=!!v['Q0.1'],fine=!!v['Q1.0'],good=!!v['Q1.2'],bad=!!v['Q1.3'];
 if([motor,fast,fine,good,bad].filter(Boolean).length>1||(fast||fine)&&f!=='dose'||(good||bad)&&f!=='settle'){reject(s);return;}
 if(f==='feed'&&motor&&s.operator.feed){s.target=s.recipe;s.unitDefect=s.forceDefect;s.forceDefect=false;s.phase='move';s.actual['Q0.0']=true;}
 else if(f==='move'&&active(s,v,'Q0.0')){s.p=towards(s.p,.52,dt*.0007);if(eq(s.p,.52))s.phase='dose';}
 else if(f==='dose'&&s.operator.source&&(fast||fine)){
  const a=fast?1200:300,d=dt*a/1000;s.mass+=d;s.totalMass+=d;s.actual[fast?'Q0.1':'Q1.0']=true;
  if(s.mass>=s.target){if(s.unitDefect){s.mass+=250;s.totalMass+=250;s.unitDefect=false;}s.phase='settle';}
 }else if(f==='settle'){
  s.stabilized+=dt;
  if(good||bad){const valid=Math.abs(s.mass-s.target)<=60&&s.stabilized>=600;if(valid!==good)s.wrong++;s.actual[good?'Q1.2':'Q1.3']=true;s.completed+=dt;s.p=towards(s.p,1,dt*.0008);
   if(s.completed>=600){ok(s);s.lastMass=s.mass;if(good){s.good++;s.goodMass+=s.mass;}else{s.rejected++;s.rejectMass+=s.mass;}evt(s,(good?'Dose conforme':'Dose rejeitada')+' · '+Math.round(s.mass)+' g');s.phase='feed';s.mass=s.stabilized=s.p=s.completed=0;}
  }
 }
}
export function stepFive(c,s,v,dt){if(!v['I0.1']||!v['I0.2']||!v['I0.3'])return;({[WASH]:wash,[PACK]:pack,[STORE]:store,[DRILL]:drill,[WEIGH]:weigh}[s.kind])(s,v,dt);}
export function fiveInvariants(s){
 let bounds=s.p>=0&&s.p<=1,conservation=true;
 if(s.kind===PACK)conservation=s.totalProducts===s.actualQty+s.shipped+s.boxRejects+s.lost;
 if(s.kind===STORE){bounds=s.x>=0&&s.x<=3&&s.y>=0&&s.y<=2&&s.fork>=0&&s.fork<=1;conservation=s.arrival===s.slots.filter(Boolean).length+Number(!!s.carry)+s.departed&&s.stored-s.retrieved===s.slots.filter(Boolean).length;}
 if(s.kind===WEIGH)conservation=Math.abs(s.totalMass-s.mass-s.goodMass-s.rejectMass)<1e-6;
 if(s.kind===DRILL)bounds&&=s.clamp>=0&&s.clamp<=1&&s.tool>=0&&s.tool<=1&&(!s.tool||eq(s.clamp,1));
 return {bounds,conservation,quality:s.wrong===0&&s.conflicts===0};
}
export const fiveSuccess=s=>s.count>=2&&(s.kind===STORE?s.stored>0&&s.retrieved>0:s.good>=2);
const m=(id,label,value,unit='',tone='')=>({id,label,value,unit,tone});
export function fiveMetrics(s){
 const shared=[m('count','Ciclos concluídos',s.count,'un.','good'),m('good','Conformes',s.good,'un.','good'),m('wrong','Erros de lógica',s.wrong,'un.','warn'),m('conflicts','Interbloqueios',s.conflicts,'un.','warn')];
 const extra=s.kind===WASH?[m('station','Posto atual',s.stage<5?ws[s.stage]:'Saída'),m('water','Consumo virtual',s.water.toFixed(1),'u.v.')]:
 s.kind===PACK?[m('quantity','Quantidade na caixa',s.actualQty,'un.'),m('target','Receita ativa',s.target,'un.'),m('rejected','Caixas rejeitadas',s.rejected,'un.','warn'),m('recipe','Próxima receita',s.recipe,'un.'),m('lost','Produtos perdidos',s.lost,'un.')]:
 s.kind===STORE?[m('occupancy','Ocupação',s.slots.filter(Boolean).length,'/6'),m('stored','Armazenadas',s.stored,'un.'),m('retrieved','Recuperadas',s.retrieved,'un.'),m('x','Eixo X',s.x.toFixed(2)),m('y','Eixo Y',s.y.toFixed(2)),m('job','Pedido',s.job?s.job.type+' '+(s.job.slot+1):'Livre')]:
 s.kind===DRILL?[m('depth','Profundidade virtual',Math.round(s.tool*100),'%'),m('clamp','Fixação',Math.round(s.clamp*100),'%'),m('work','Tempo de trabalho',s.work,'ms')]:
 [m('weight','Peso atual',Math.round(s.mass),'g'),m('target','Referência ativa',s.target,'g'),m('rejected','Rejeitados',s.rejected,'un.','warn'),m('recipe','Próxima referência',s.recipe,'g'),m('last','Última dose',Math.round(s.lastMass),'g'),m('massout','Massa conforme',Math.round(s.goodMass),'g')];
 return [shared[0],...extra.slice(0,3),shared[1],...extra.slice(3),...shared.slice(2)];
}
export const fivePhaseNames={feed:'Entrada',move:'Transporte',service:'Tratamento',exit:'Descarga','move-fill':'Transporte para enchimento',fill:'Enchimento','move-seal':'Transporte para selagem',seal:'Selagem','move-inspect':'Transporte para inspeção',inspect:'Inspeção / encaminhamento',dock:'Cais disponível',travel:'Posicionamento X/Y',transfer:'Transferência na estante',retract:'Recolha dos garfos',return:'Retorno ao cais',unload:'Transferência no cais',workcell:'Fixação / furação / retorno',dose:'Dosagem',settle:'Estabilização / classificação'};
export const fivePhases=c=>({[WASH]:['feed','move','service','exit'],[PACK]:['feed','move-fill','fill','move-seal','seal','move-inspect','inspect'],[STORE]:['dock','travel','transfer','retract','return','unload'],[DRILL]:['feed','workcell','exit'],[WEIGH]:['feed','move','dose','settle']}[kind(c)]||[]);
