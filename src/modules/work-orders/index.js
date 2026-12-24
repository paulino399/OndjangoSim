// ELECTRONICS XP BRIDGE V2.1
import {electronicsXP} from '../electronics/orders.js';
/** Daily work allocation and training progress. All persistence is local to the account/browser. */
import {LABS,trainingFactory,referenceProgram,emptyLabProgram} from '../training/index.js';
import {createProject,emptyModules,validateProject} from '../../core/project.js';
export const ORDER_KEY='industriallab.work-orders.v1.';
export const RANKS=Object.freeze([
 {name:'Estagiário',xp:0,tier:1},{name:'Operador industrial',xp:240,tier:1},{name:'Técnico júnior',xp:600,tier:2},
 {name:'Técnico de automação',xp:1200,tier:3},{name:'Técnico sénior',xp:2100,tier:3},
 {name:'Especialista',xp:3400,tier:4},{name:'Engenheiro de automação',xp:5200,tier:4},{name:'Supervisor',xp:7600,tier:4}
]);
const rankForXP=xp=>RANKS.reduce((a,r,i)=>xp>=r.xp?i:a,0);
const levels={'Iniciação':1,'Intermédio':2,'Avançado':3,'Especialização':4};
const starter=new Set(['lab-conveyor','lab-filling','lab-parking','lab-box-size']);
const tierFor=l=>starter.has(l.id)?1:levels[l.level]||2;
const reward=[0,80,120,180,260];
const areaFor=id=>id.includes('diesel')?'Processos de fluidos':id.includes('beverage')||id.includes('filling')?'Produção e embalagem':id.includes('sort')||id.includes('size')||id.includes('vision')?'Controlo de qualidade':id.includes('asrs')||id.includes('robot')||id.includes('carton')?'Logística industrial':id.includes('mix')||id.includes('weigh')?'Processos industriais':'Automação PLC';
const commiss=LABS.map(l=>({key:'commission:'+l.id,scenario:l.id,mode:'practice',title:l.name,code:l.code,area:areaFor(l.id),tier:tierFor(l),xp:reward[tierFor(l)],duration:l.duration,description:l.description,goal:l.goal,image:l.icon==='filling'?'public/filling-preview.webp':!['conveyor','robot'].includes(l.icon)?'public/academy-'+l.icon+'.webp':null}));
const maintenance=['lab-conveyor','lab-filling','lab-robot'].map((id,i)=>{const l=LABS.find(a=>a.id===id);return {key:'maintenance:'+id,scenario:id,mode:'diagnostic',title:'Diagnosticar · '+l.name,code:'MT-'+(101+i),area:'Manutenção industrial',tier:i===0?1:2,xp:i===0?100:140,duration:'15–25 min',description:'Identifique a anomalia no equipamento e restabeleça o funcionamento.',goal:'Efetue medições em dois pontos distintos, identifique e repare a falha virtual e aprove todos os ensaios.',image:id==='lab-filling'?'public/filling-preview.webp':null}});
export const ORDER_CATALOG=Object.freeze([...commiss,...maintenance]);
const byKey=new Map(ORDER_CATALOG.map(x=>[x.key,x]));
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
const integer=v=>Number.isSafeInteger(v)&&v>=0;
export function localDay(now=new Date()){
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))throw Error('Data inválida.');
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function previousDay(s){const [y,m,d]=s.split('-').map(Number);return localDay(new Date(y,m-1,d-1,12));}
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
export const orderStorageKey=(identity='guest')=>ORDER_KEY+encodeURIComponent(identity);
export function emptyOrderState(){return {version:1,lastDay:'',days:{}};}
export function readOrderState(storage,identity='guest'){
 const raw=storage.getItem(orderStorageKey(identity));if(raw===null)return emptyOrderState();
 let s;try{s=JSON.parse(raw);}catch{throw Error('O histórico de ordens está danificado. Os dados não foram sobrescritos.');}
 if(!plain(s)||s.version!==1||!plain(s.days)||!(s.lastDay===''||datePattern.test(s.lastDay)))throw Error('Histórico de ordens inválido.');
 const projects=new Set();
 for(const [date,day] of Object.entries(s.days)){
  if(!datePattern.test(date)||date>s.lastDay||!plain(day)||!Array.isArray(day.orders)||day.orders.length!==3||!integer(day.level)||day.level>=RANKS.length)throw Error('Registo diário inválido.');
  const ids=new Set();
  for(const [i,o] of day.orders.entries()){
    if(!plain(o)||o.id!==orderId(date,i)||!byKey.has(o.key)||ids.has(o.key)||!integer(o.attempts)||!['available','active','done'].includes(o.status)||!integer(o.best)||!integer(o.total)||o.best>o.total)throw Error('Ordem guardada inválida.');
    ids.add(o.key);
    if(o.status==='available'&&o.projectId!==null)throw Error('Ordem sem associação válida.');
    if(o.status!=='available'){
      if(typeof o.projectId!=='string'||!o.projectId||projects.has(o.projectId)||typeof o.acceptedAt!=='string'||!Number.isFinite(Date.parse(o.acceptedAt)))throw Error('Montagem de ordem inválida.');
      projects.add(o.projectId);
    }
    if(o.status==='done'&&(!datePattern.test(o.completedDay)||typeof o.completedAt!=='string'||!Number.isFinite(Date.parse(o.completedAt))||o.completedDay<date||o.best!==o.total||o.total===0||o.attempts<1||o.xp!==byKey.get(o.key).xp))throw Error('Recompensa de ordem inválida.');
  }
 }
 if(s.lastDay&&!s.days[s.lastDay])throw Error('Registo diário em falta.');
 return s;
}
function save(storage,identity,s){try{storage.setItem(orderStorageKey(identity),JSON.stringify(s));}catch{throw Error('Não foi possível guardar a progressão. Verifique o espaço do navegador.');}}
export const orderId=(day,i)=>'OT-'+day.replaceAll('-','')+'-'+String(i+1).padStart(2,'0');
function all(s){return Object.entries(s.days).flatMap(([date,day])=>day.orders.map(o=>({...o,date})))}
export function progress(s,day=localDay(),electronic=0){
 const complete=all(s).filter(o=>o.status==='done'),xp=complete.reduce((n,o)=>n+o.xp,0)+electronic,rank=rankForXP(xp),next=RANKS[rank+1]||null;
 const dates=new Set(complete.map(o=>o.completedDay));let current=dates.has(day)?day:previousDay(day),streak=0;while(dates.has(current)){streak++;current=previousDay(current);}
 return {xp,rank,level:rank+1,title:RANKS[rank].name,next,nextXP:next?next.xp-xp:0,ratio:next?(xp-RANKS[rank].xp)/(next.xp-RANKS[rank].xp):1,completed:complete.length,streak,areas:[...new Set(complete.map(o=>byKey.get(o.key).area))]};
}
function allocate(date,identity,rank,previous=[]){
 const tier=RANKS[rank].tier,eligible=ORDER_CATALOG.filter(o=>o.tier<=tier);
 const score=o=>hash(date+'|'+identity+'|'+o.key)+(previous.includes(o.key)?4294967296:0);
 const ordered=[...eligible].sort((a,b)=>score(a)-score(b)||a.key.localeCompare(b.key));
 // At least one task for the highest unlocked tier, and at least one maintenance mission if available.
 const picks=[];const add=x=>{if(x&&!picks.some(p=>p.scenario===x.scenario))picks.push(x);};
 add(ordered.find(o=>o.mode==='diagnostic'));
 add(ordered.find(o=>o.tier===tier&&o.mode==='practice'&&!picks.some(p=>p.scenario===o.scenario)));
 for(const o of ordered){if(picks.length>=3)break;add(o);}
 return {level:rank,orders:picks.map((o,i)=>({id:orderId(date,i),key:o.key,status:'available',projectId:null,attempts:0,best:0,total:0}))};
}
export function ensureDay(storage,identity='guest',now=new Date()){
 const s=readOrderState(storage,identity),today=localDay(now),date=s.lastDay>today?s.lastDay:today;
 if(!s.days[date]){s.days[date]=allocate(date,identity,progress(s,date,electronicsXP(storage,identity)).rank,s.days[s.lastDay]?.orders.map(o=>o.key)||[]);s.lastDay=date;save(storage,identity,s);}
 return {state:s,date};
}
function enrich(o,date){return {...o,date,task:byKey.get(o.key)};}
export function ordersBoard(storage,identity='guest',now=new Date()){
 const {state:s,date}=ensureDay(storage,identity,now),p=progress(s,date,electronicsXP(storage,identity));
 return {date,progress:p,today:s.days[date].orders.map(o=>enrich(o,date)),backlog:all(s).filter(o=>o.date!==date&&o.status==='active').sort((a,b)=>b.date.localeCompare(a.date)).map(o=>enrich(o,o.date)),history:all(s).filter(o=>o.status==='done').sort((a,b)=>b.completedAt.localeCompare(a.completedAt)).map(o=>enrich(o,o.date))};
}
function find(s,id){for(const [date,day] of Object.entries(s.days)){const order=day.orders.find(o=>o.id===id);if(order)return {date,order};}return null;}
export function orderForProject(storage,identity,projectId){if(!projectId)return null;const s=readOrderState(storage,identity);const o=all(s).find(x=>x.projectId===projectId);return o?enrich(o,o.date):null;}
export function buildOrderProject(order,now=new Date()){
 const task=byKey.get(order.key);if(!task)throw Error('Ordem desconhecida.');
 const modules=emptyModules();modules.training={scenario:task.scenario,mode:task.mode};
 modules.factory=trainingFactory(task.scenario);modules.plc=task.mode==='practice'?emptyLabProgram(modules.training):referenceProgram(modules.training);
 const p=createProject({name:order.id+' · '+task.title.slice(0,77),type:'plc',description:task.goal},now.toISOString());p.modules=modules;validateProject(p);return p;
}
/** Start or resume the same assigned project. Roll back a newly created project if saving fails. */
export function openOrder(storage,identity,repo,id,now=new Date()){
 const {state:s,date}=ensureDay(storage,identity,now),entry=find(s,id);if(!entry)throw Error('Ordem não encontrada.');
 const o=entry.order;if(o.status==='done')throw Error('Ordem já concluída.');
 if(o.status==='available'&&entry.date!==date)throw Error('Esta ordem expirou antes de ser aceite.');
 if(o.status==='active'&&repo.get(o.projectId))return repo.get(o.projectId);
 const p=repo.import(buildOrderProject(o,now));o.status='active';o.projectId=p.id;o.acceptedAt ||=now.toISOString();
 try{save(storage,identity,s);}catch(e){try{repo.remove(p.id);}catch{}throw e;}return p;
}
/** Receive the real assessment performed by the existing simulator; no UI self-award. */
export function recordOrderAssessment(storage,identity,project,result,training,now=new Date()){
 const s=readOrderState(storage,identity),o=all(s).find(x=>x.projectId===project?.id);
 if(!o||o.status!=='active')return {matched:false,awarded:0};
 const entry=find(s,o.id),record=entry.order,task=byKey.get(o.key),config=project.modules?.training;
 if(config?.scenario!==task.scenario||config?.mode!==task.mode)return {matched:true,awarded:0,message:'A configuração da montagem não corresponde à ordem.'};
 const total=result?.total,passed=result?.passed,checks=result?.checks;
 if(!integer(total)||total<1||total>100||!integer(passed)||passed>total||!Array.isArray(checks)||checks.filter(x=>x.ok===true).length!==passed)return {matched:true,awarded:0,message:'Resultado de ensaio inválido.'};
 record.attempts++;record.total=total;record.best=Math.min(total,Math.max(record.best,passed));
 const full=result.complete===true&&passed===total&&checks.length===total&&checks.every(x=>x.ok===true);
 const diagnostic=task.mode==='diagnostic',measured=new Set((training?.measurements||[]).map(x=>x.point)).size;
 const repaired=!diagnostic||(training?.repaired===true&&!training.fault&&measured>=2);
 let message=full?'Ensaios aprovados.':'Corrija os critérios que falharam e repita.';
 const today=localDay(now),completedDay=today<s.lastDay?s.lastDay:today;
 const before=progress(s,completedDay,electronicsXP(storage,identity));
 if(full&&repaired){record.status='done';record.completedDay=completedDay;record.completedAt=now.toISOString();record.xp=task.xp;message='Ordem concluída! +'+task.xp+' XP.';}
 else if(full&&!repaired)message='Ensaios aprovados; falta medir dois pontos distintos e reparar a avaria na sessão atual.';
 save(storage,identity,s);
 const after=progress(s,completedDay,electronicsXP(storage,identity));return {matched:true,awarded:record.status==='done'?task.xp:0,rankUp:after.rank>before.rank,level:after.level,title:after.title,message};
}
