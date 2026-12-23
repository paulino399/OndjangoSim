import {PROJECTS,projectCircuit} from './projects.js';
import {solve,normalize,compile,runtime,transient,clone} from './engine.js';
import {byId} from './catalog.js';
import {soundSignals} from './audio.js';
import {captureWindow,prepareFrame} from './scope4.js';
export const ELECTRONIC_KEY='ondjango.electronics.orders.v1.';
export const RANKS=[['Estagiário',0,1],['Operador industrial',240,1],['Técnico júnior',600,2],['Técnico de automação',1200,3],['Técnico sénior',2100,3],['Especialista',3400,4],['Engenheiro de automação',5200,4],['Supervisor',7600,4]];
const missions=[
 ['led',1,80],['divider',1,80],['rgb-traffic',1,100],['music-scale',1,100],['rc-charge',1,100],['sound-generator',1,80],['blink',1,80],['logic-and',1,100],['microbit-blink',1,100],['capacitor-comparison',1,100],
 ['siren',2,140],['servo-position',2,140],['pixel-ring',2,140],['lcd16-par-demo',2,140],['piano-keys',2,140],['smoke-alarm',2,140],['sensor-alarm',2,140],['rc-lowpass',2,140],['rc-highpass',2,140],['scope-four',2,150],
 ['timer-555',3,180],['hbridge-motor',3,180],['decade-counter',3,180],['lcd20-par-demo',3,180],['audio-amplifier',4,260]
];
export const TASKS=missions.map(([project,tier,xp])=>({project,tier,xp,...PROJECTS.find(p=>p.id===project)}));
const task=id=>TASKS.find(t=>t.project===id);
const key=id=>ELECTRONIC_KEY+encodeURIComponent(id);
const dayOf=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function read(storage,id){
 const x=storage.getItem(key(id));if(!x)return {version:1,lastDay:'',days:{}};
 const s=JSON.parse(x);if(s?.version!==1||!s.days||typeof s.days!=='object'||typeof s.lastDay!=='string')throw Error('Histórico de eletrónica inválido; não foi sobrescrito.');
 for(const [date,orders] of Object.entries(s.days)){if(!Array.isArray(orders)||orders.length!==3||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Histórico inválido.');for(const o of orders){if(!task(o.project)||!['available','active','done'].includes(o.status)||!Number.isInteger(o.attempts)||o.attempts<0)throw Error('Ordem inválida.');if(o.status==='done'&&(o.xp!==task(o.project).xp||!o.total||o.best!==o.total))throw Error('Recompensa inválida.');}}
 return s;
}
function write(storage,id,s){storage.setItem(key(id),JSON.stringify(s));}
function all(s){return Object.values(s.days).flat();}
export function electronicsXP(storage,id='guest'){try{return all(read(storage,id)).filter(o=>o.status==='done').reduce((n,o)=>n+task(o.project).xp,0);}catch{return 0;}}
export function plcXP(storage,id='guest'){try{const s=JSON.parse(storage.getItem('industriallab.work-orders.v1.'+encodeURIComponent(id))||'null');return Object.values(s?.days||{}).flatMap(d=>d.orders||[]).filter(o=>o.status==='done'&&Number.isSafeInteger(o.xp)&&o.xp>=0&&o.xp<=260).reduce((n,o)=>n+o.xp,0);}catch{return 0;}}
export function ranks(storage,id='guest'){
 const electronics=electronicsXP(storage,id),plc=plcXP(storage,id),xp=electronics+plc;
 let rank=0;RANKS.forEach((r,i)=>{if(xp>=r[1])rank=i;});const next=RANKS[rank+1];
 return {xp,electronics,plc,rank,level:rank+1,title:RANKS[rank][0],tier:RANKS[rank][2],next:next?.[0],nextXP:next?next[1]-xp:0,ratio:next?(xp-RANKS[rank][1])/(next[1]-RANKS[rank][1]):1};
}
export function board(storage,id='guest',now=new Date()){
 const s=read(storage,id),date=[dayOf(now),s.lastDay].sort().at(-1),rank=ranks(storage,id);
 if(!s.days[date]){
  const eligible=TASKS.filter(t=>t.tier<=rank.tier),previous=s.days[s.lastDay]?.map(o=>o.project)||[];
  const sorted=eligible.slice().sort((a,b)=>(hash(id+date+a.project)+(previous.includes(a.project)?2**32:0))-(hash(id+date+b.project)+(previous.includes(b.project)?2**32:0)));
  const top=sorted.find(t=>t.tier===rank.tier)||sorted[0],selected=[top,...sorted.filter(t=>t!==top)].slice(0,3);
  s.days[date]=selected.map((t,i)=>({id:'EL-'+date.replaceAll('-','')+'-'+(i+1),project:t.project,status:'available',attempts:0,best:0,total:0}));s.lastDay=date;write(storage,id,s);
 }
 const enrich=o=>({...o,task:task(o.project)});
 return {date,rank,today:s.days[date].map(enrich),backlog:all(s).filter(o=>o.status==='active'&&!s.days[date].includes(o)).map(enrich),history:all(s).filter(o=>o.status==='done').reverse().map(enrich)};
}
export function orderForCircuit(storage,id,circuit){const s=read(storage,id);return all(s).find(o=>o.circuit?.uid===circuit.uid)||null;}
export function openOrder(storage,id,orderId,now=new Date()){
 board(storage,id,now);const s=read(storage,id),o=all(s).find(x=>x.id===orderId);if(!o||o.status==='done')throw Error('Ordem não disponível.');
 if(o.status==='available'&&!s.days[s.lastDay].includes(o))throw Error('Ordem expirada.');
 if(o.status==='available'){o.circuit=normalize(projectCircuit(o.project,'practice'));o.circuit.title=o.id+' · '+o.circuit.title;o.status='active';write(storage,id,s);}
 return normalize(o.circuit);
}
export function persistOrder(storage,id,circuit){const s=read(storage,id),o=all(s).find(x=>x.status==='active'&&x.circuit?.uid===circuit.uid);if(o){o.circuit=normalize(circuit);write(storage,id,s);}}
const check=(checks,name,ok)=>checks.push({name,ok:!!ok});
export function assessCircuit(circuit,project){
 const t=task(project);if(!t)throw Error('Projeto sem avaliação de trabalho.');
 const c=normalize(circuit),checks=[],ref=projectCircuit(project);
 const present=ref.components.every(x=>c.components.some(y=>y.id===x.id&&y.type===x.type));
 check(checks,'Equipamentos necessários presentes',present);
 if(!present)return {checks,complete:false,passed:0,total:checks.length};
 const base=solve(c);
 const topology=ref.wires.every(w=>base.same(w.a,w.b));
 check(checks,'Redes e ligações elétricas da ordem',topology);
 // Ensure that unrelated reference nets were not shorted, while allowing
 // alternative wire routing through a breadboard.
 const rs=solve(ref),ports=ref.components.flatMap(x=>byId(x.type).pins.map(p=>x.id+':'+p));
 const used=[...new Set(ref.wires.flatMap(w=>[w.a,w.b]))];
 const separated=used.every((a,i)=>used.slice(i+1).every(b=>rs.same(a,b)||!base.same(a,b)));
 check(checks,'Redes independentes sem curto-circuito',separated);
 const m=c.components.find(x=>byId(x.type).model==='mcu');let r=null;
 if(t.code){try{if(!m)throw Error();r=runtime(compile(c.code,m),m.id,()=>{},(pin,analog)=>{const a=solve(c,r?.out||{}).values[m.id].pins;const v=a[pin]-a.GND;return analog?Math.round(Math.max(0,Math.min(1,v/5))*1023):Number(v>2.75);});r.step(0);}catch{}check(checks,'Programa aceite pela IDE',!!r);}
 const states=[],sounds=[],dynamic={};let good=true;
 const steps=['rc-charge','rc-lowpass','rc-highpass','timer-555'].includes(project)?50:40;
 for(let i=0;i<steps;i++){
  if(i)r?.step(100);
  if(project==='logic-and'){c.components.find(x=>x.id==='S1').props.closed=i>=10;c.components.find(x=>x.id==='S2').props.closed=i>=20&&i<30;}
  if(project==='sensor-alarm')c.components.find(x=>x.id==='LDR1').props.light=i<20?100:0;
  if(project==='smoke-alarm')c.components.find(x=>x.id==='G1').props.sensorLevel=i<20?90:0;
  if(project==='piano-keys')for(let j=1;j<=3;j++)c.components.find(x=>x.id==='S'+j).props.closed=Math.floor(i/10)===j-1;
  if(project==='rc-charge')c.components.find(x=>x.id==='S1').props.closed=i<30;
  const result=transient(c,r?.out||{},r?.texts||{},dynamic,i*.1,.1,.02);
  states.push(result);good&&=result.converged&&!result.warnings.some(w=>w.includes('curto')||w.includes('elevada'));
  if(['music-scale','siren','sound-generator','sensor-alarm','audio-amplifier','piano-keys','smoke-alarm'].includes(project))sounds.push(soundSignals(c,r,result));
 }
 const vals=id=>states.map(s=>s.values[id]),volt=(a,b)=>states.map(s=>s.voltage(a,b));
 if(project==='led')check(checks,'LED acende com corrente entre 1 e 25 mA',vals('LED1').some(v=>v.active&&v.mA>=1&&v.mA<=25));
 if(project==='divider')check(checks,'Divisor entrega aproximadamente 5 V',Math.abs(volt('R1:2','PS1:−').at(-1)-5)<.3);
 if(project==='blink'||project==='microbit-blink')check(checks,'LED alterna ligado/desligado',vals('LED1').some(v=>v.active)&&vals('LED1').some(v=>!v.active));
 if(project==='rgb-traffic')for(const ch of ['R','G','B'])check(checks,'Canal '+ch+' ativado isoladamente',vals('RGB1').some(v=>v.channels[ch]>.2&&Object.entries(v.channels).every(([k,i])=>k===ch||i<.2)));
 if(project==='music-scale'||project==='siren'){
  const notes=new Set(sounds.flat().map(x=>x.frequency));
  check(checks,project==='music-scale'?'Pelo menos 7 notas audíveis':'Pelo menos dois tons de sirene',notes.size>=(project==='music-scale'?7:2));
  check(checks,'Período de silêncio',sounds.some(x=>x.length===0));
 }
 if(project==='sound-generator'||project==='audio-amplifier')check(checks,'Sinal audível chega ao altifalante',sounds.some(x=>x.length));
 if(project==='audio-amplifier')check(checks,'Ganho configurado superior à unidade',c.components.find(x=>x.id==='U1').props.gain>1);
 if(['sensor-alarm','smoke-alarm'].includes(project)){check(checks,'Sensor ativa o buzzer no nível alto',sounds.slice(2,18).some(s=>s.length));check(checks,'Alarme para no nível baixo',sounds.slice(25).every(s=>!s.length));}
 if(project==='piano-keys'){check(checks,'Três teclas produzem notas diferentes',new Set(sounds.flat().map(x=>x.frequency)).size>=3);check(checks,'Silêncio sem teclas pressionadas',sounds.slice(33).every(s=>!s.length));}
 if(project.startsWith('lcd')&&project.endsWith('-par-demo')){const v=vals('LCD1');check(checks,'LCD paralelo recebe texto nas linhas programadas',v.some(x=>x.text.includes('ONDJANGO')&&x.text.includes('LCD PARALELO')));}
 if(project==='logic-and'){const v=vals('LED1');check(checks,'Saída AND liga somente quando duas entradas estão altas',v.slice(0,20).every(x=>!x.active)&&v.slice(20,30).every(x=>x.active)&&v.slice(30).every(x=>!x.active));}
 if(project==='servo-position'){const v=vals('M1').map(x=>x.behavior.angle);check(checks,'Servomotor trabalha em pelo menos três posições',v.some(x=>x<15)&&v.some(x=>x>75&&x<105)&&v.some(x=>x>150));}
 if(project==='pixel-ring'){const v=vals('PX1');check(checks,'Três pixels independentes recebem cores distintas',v.some(x=>Object.values(x.behavior.colors||{}).filter(c=>c.some(Boolean)).length>=3));check(checks,'Pixels são apagados pelo programa',v.some(x=>x.behavior.colors&&Object.values(x.behavior.colors).every(c=>c.every(n=>n===0))));}
 if(project==='hbridge-motor'){const v=volt('M1:+','M1:−');check(checks,'Motor recebe polaridades opostas',Math.max(...v)>1&&Math.min(...v)<-1);}
 if(project==='decade-counter'){const v=vals('U2');check(checks,'Contador avança por vários estados',new Set(v.map(x=>x.behavior.text)).size>=4);}
 if(project==='rc-charge'){const v=volt('C1:+','C1:−');check(checks,'Condensador carrega progressivamente',v[10]>v[0]+1&&v[29]>v[10]);check(checks,'Condensador descarrega após abrir o contacto',v.at(-1)<v[29]-.3);}
 if(project==='timer-555')check(checks,'NE555 alterna a saída espontaneamente',vals('U1').some(v=>v.active)&&vals('U1').some(v=>!v.active));
 if(project==='rc-lowpass'||project==='rc-highpass'){let v=volt('OSC1:+','OSC1:−').slice(20);const swing=Math.max(...v)-Math.min(...v);check(checks,'Filtro transmite uma onda atenuada',swing>.1&&swing<4);}
 if(project==='scope-four'){const osc=c.components.find(x=>x.id==='OSC1'),p={...osc.props,timebase:10,trigger:1,triggerLevel:0,falling:false,ac1:false,ac2:false,ac3:false,ac4:false};const r=captureWindow(c,{...osc,props:p},{},{},{},0),f=prepareFrame(r.samples,p);check(checks,'CH1 e CH3 apresentam 40 Hz e 20 Hz',Math.abs((f.stats[0]?.hz||0)-40)<1&&Math.abs((f.stats[2]?.hz||0)-20)<1);check(checks,'CH2 mostra o sinal filtrado e CH4 aproximadamente 3 V DC',f.stats[1]?.pp>.4&&f.stats[1]?.pp<2&&Math.abs((f.stats[3]?.mean||0)-3)<.2);}
 if(project==='capacitor-comparison'){const read=i=>volt('OSC1:CH'+i,'OSC1:GND');check(checks,'Quatro condensadores carregam de forma progressiva', [1,2,3,4].every(i=>read(i).at(-1)>read(i)[0]+.15));check(checks,'Condensador de menor capacidade carrega mais depressa',read(3)[0]>read(1)[0]+1&&read(1)[0]>read(4)[0]);}

 if(project==='scope-rc-control'){
   const channel=i=>volt('OSC1:CH'+i,'OSC1:GND'),v1=channel(1),v2=channel(2),v3=channel(3),v4=channel(4);
   const rises=[];for(let i=1;i<v1.length;i++)if(v1[i-1]<2.5&&v1[i]>=2.5)rises.push(i);
   check(checks,'CH1: impulso de 1 Hz e duty próximo de 50%',v1.some(v=>v>4)&&v1.some(v=>v<.3)&&rises.length>=3&&rises.slice(1).every((x,i)=>Math.abs(x-rises[i]-10)<=1)&&Math.abs(v1.filter(v=>v>2.5).length/v1.length-.5)<.11);
   const smooth=v2.slice(10).some(v=>v>1&&v<4);
   check(checks,'CH2: carga/descarga do filtro passa-baixo',smooth&&Math.min(...v2.slice(10))>.1&&Math.max(...v2.slice(10))<4.9&&Math.max(...v2.slice(10))-Math.min(...v2.slice(10))>1.5);
   check(checks,'CH3: flancos positivos e negativos do filtro passa-alto',Math.max(...v3.slice(10))>2&&Math.min(...v3.slice(10))<-2);
   check(checks,'CH4: comparador e LED alternam conforme o limiar',v4.some(v=>v>4)&&v4.some(v=>v<.3)&&vals('LED1').some(v=>v.active)&&vals('LED1').some(v=>!v.active)&&v2.every((v,i)=>Math.abs(v-2.5)<.25||(v>2.5?v4[i]>3.5:v4[i]<1)));
 }
 check(checks,'Sem sobrecarga ou falha de convergência durante ensaios',good);
 return {checks,passed:checks.filter(c=>c.ok).length,total:checks.length,complete:checks.every(c=>c.ok)};
}
export function submitOrder(storage,id,circuit,now=new Date()){
 const s=read(storage,id),o=all(s).find(x=>x.circuit?.uid===circuit.uid);
 if(!o||o.status!=='active')throw Error('Aceite primeiro uma ordem ativa.');
 const result=assessCircuit(circuit,o.project),before=ranks(storage,id);
 o.circuit=normalize(circuit);o.attempts++;o.total=result.total;o.best=Math.min(result.total,Math.max(o.best,result.passed));o.checks=result.checks;
 if(result.complete){o.status='done';o.xp=task(o.project).xp;o.completedDay=dayOf(now);}
 write(storage,id,s);const after=ranks(storage,id);
 return {...result,awarded:result.complete?o.xp:0,rankUp:after.level>before.level,rank:after};
}

// ONDJANGO ADDON: scope-rc-control
TASKS.push({project:'scope-rc-control',tier:3,xp:180,...PROJECTS.find(p=>p.id==='scope-rc-control')});
