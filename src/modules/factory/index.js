import {CONSTRUCTION_TYPES} from './construction.js';
import {validateActuation,initActuation,actuationInputs,actuationTags,stepActuation} from './actuation.js';
import {extendCampus,V2_INPUTS,stepV2,v2SourceAvailable,v2SourceUsed,v2PackUsed} from './campus-v2.js';
import {validateAssetRef} from '../models/format.js';
import {makeCampus,validateCampus,initCampus,campusInputs,campusPrepare,stageAvailable,fillCampusBottle,campusLogistics,CAMPUS_INPUTS} from './campus.js';
/** Deterministic horizontal-plane physics for educational production cells. Units: metres, seconds. */
export const FACTORY_TYPES={
 conveyor:{label:'Transportador',size:[4,1.3,.65],color:'#287d89',control:'Q'},
 crate:{label:'Peça / caixa',size:[.65,.65,.65],color:'#d7a051',control:''},
 sensor:{label:'Sensor de presença',size:[1.1,1.6,.12],color:'#608be2',control:'I'},
 pusher:{label:'Empurrador',size:[1.3,.85,.7],color:'#8797ad',control:'Q'},
 wall:{label:'Barreira',size:[.35,3,1.2],color:'#657481',control:''},
 source:{label:'Alimentador',size:[1.2,1.2,.3],color:'#5a9682',control:'Q'},
 sink:{label:'Estação de recolha',size:[1.7,1.7,.3],color:'#aa8266',control:''},
 motor:{label:'Motor / máquina',size:[1.5,1.2,1],color:'#749aab',control:'Q'},
 lamp:{label:'Sinalizador',size:[.5,.5,1.7],color:'#c7a969',control:'Q'},
 robot:{label:'Robô paletizador',size:[1.65,1.65,3.8],color:'#d9dce1',control:'Q'},
 pallet:{label:'Palete de saída',size:[1.6,1.6,.18],color:'#a38760',control:''},
 fence:{label:'Vedação de segurança',size:[.12,3,2.1],color:'#d6af2d',control:''},
 cabinet:{label:'Armário de controlo',size:[.85,.65,1.9],color:'#a7b3bd',control:''},
 gantry:{label:'Pórtico de inspeção',size:[1.35,1.6,2.2],color:'#215d8f',control:''},
 rack:{label:'Estante de armazém',size:[4,1,3],color:'#186a90',control:''},
 'bottle-source':{label:'Alimentador de garrafas',size:[1.2,1.3,1.8],color:'#287d89',control:'Q'},
 bottle:{label:'Garrafa',size:[.28,.28,.62],color:'#89b6c4',control:''},
 washer:{label:'Lavadora',size:[1.65,1.85,2.1],color:'#43829b',control:'Q'},
 inspector:{label:'Inspetora',size:[1.35,1.65,2.0],color:'#4e80ae',control:'Q'},
 filler:{label:'Enchedora',size:[1.65,1.9,2.6],color:'#278d9a',control:'Q'},
 capper:{label:'Capsuladora',size:[1.45,1.7,2.25],color:'#4d7ba3',control:'Q'},
 labeler:{label:'Rotuladora',size:[1.55,1.65,2.0],color:'#417f9d',control:'Q'},
 packer:{label:'Encaixotadora · 24 lugares',size:[1.8,2.1,2.5],color:'#245c86',control:'Q'},
 tank:{label:'Tanque de processo',size:[2,2,3],color:'#99aeb7',control:'I'},
 pump:{label:'Bomba centrífuga',size:[1.45,.85,.85],color:'#2d6d94',control:'Q'},
 valve:{label:'Válvula motorizada',size:[1.0,.65,1.05],color:'#7a949f',control:'Q'},
 centrifuge:{label:'Centrifugadora',size:[1.65,1.15,1.35],color:'#9daeb4',control:'Q'},
 pipe:{label:'Tubagem (cenário)',size:[2,.32,.50],color:'#9daeb4',control:''},
 compressor:{label:'Compressor',size:[1.8,.85,1.2],color:'#36759a',control:'Q'},
 'hmi-terminal':{label:'Terminal HMI (cenário)',size:[.8,.65,1.65],color:'#788a9b',control:''},
 mixer:{label:'Misturador de processo',size:[1.7,1.7,2.4],color:'#6794a1',control:'Q'},
 agv:{label:'AGV de transporte',size:[1.9,1.3,.65],color:'#d2a742',control:'Q'},
 truck:{label:'Camião de expedição',size:[6.2,2.5,2.9],color:'#527d90',control:'Q'},
 dock:{label:'Cais de carga',size:[3.7,3.2,1.15],color:'#75838c',control:''},
 filter:{label:'Filtro industrial pressurizado',size:[3.3,2.1,2.6],color:'#6794a1',control:'Q'},
 'heat-exchanger':{label:'Permutador de calor',size:[2.5,1.6,2.2],color:'#81969f',control:''},
 forklift:{label:'Empilhador industrial',size:[2.7,1.3,2.4],color:'#d7ac33',control:'Q'},
 transformer:{label:'Transformador de potência',size:[3.2,2,2.7],color:'#86969d',control:''},
 ...CONSTRUCTION_TYPES,
 button:{label:'Botão virtual',size:[.6,.6,1],color:'#609985',control:'I'}
};
export const newFactory=()=>({enabled:false,width:14,depth:10,objects:[],fluidLinks:[]});
const finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const safeAddress=a=>typeof a==='string'&&/^(?:I|AI|Q|AQ)\d{1,3}(?:\.\d{1,3})?$/.test(a);
export function createObject(type,index=0){
 const t=FACTORY_TYPES[type];if(!t)throw Error('Equipamento 3D desconhecido.');
 return {id:crypto.randomUUID(),type,name:t.label+' '+(index+1),x:2+(index%5)*2,z:2+Math.floor(index/5)%4*2,rotation:0,width:t.size[0],depth:t.size[1],height:t.size[2],speed:type==='source'?1:1,tag:'',active:false,...(type==='tank'?{capacity:1000,initialLevel:500,levelLimit:800}:{})};
}
export function bounds(o,pose=o){const swap=o.rotation===90||o.rotation===270,w=swap?o.depth:o.width,d=swap?o.width:o.depth;return {l:pose.x-w/2,r:pose.x+w/2,t:pose.z-d/2,b:pose.z+d/2};}
export function overlap(a,b){return a.l<b.r-1e-7&&a.r>b.l+1e-7&&a.t<b.b-1e-7&&a.b>b.t+1e-7;}
export const inside=(a,w,d)=>a.l>=-1e-8&&a.r<=w+1e-8&&a.t>=-1e-8&&a.b<=d+1e-8;
export function validateFactory(f){
 const errors=[],warnings=[],ids=new Set(),inputs=new Set();
 if(!f||typeof f.enabled!=='boolean'||!finite(f.width,4,100)||!finite(f.depth,4,100)||!Array.isArray(f.objects)||f.objects.length>200)return {valid:false,errors:['Fábrica inválida: dimensões 4–100 m, máximo 200 objetos.'],warnings};
 for(const o of f.objects){
  const t=FACTORY_TYPES[o.type];if(!t||typeof o.id!=='string'||!o.id||ids.has(o.id)||typeof o.name!=='string'||!o.name||o.name.length>60||![0,90,180,270].includes(o.rotation)||!finite(o.x,0,100)||!finite(o.z,0,100)||![o.width,o.depth,o.height].every(n=>finite(n,.1,15))||!finite(o.speed,.1,5)||typeof o.active!=='boolean'||typeof o.tag!=='string'||o.tag.length>32){errors.push('Objeto 3D inválido: '+o.name);continue;}ids.add(o.id);
  if(o.asset!==undefined&&!validateAssetRef(o.asset))errors.push('Modelo 3D associado inválido: '+o.name);
  if(o.initialLoad!==undefined&&(o.type!=='pallet'||!Number.isInteger(o.initialLoad)||o.initialLoad<0||o.initialLoad>11))errors.push('Carga inicial de palete inválida: '+o.name);
  if(o.type==='tank'&&(!finite(o.capacity,1,100000)||!finite(o.initialLevel,0,o.capacity)||!finite(o.levelLimit,0,o.capacity)))errors.push('Capacidade ou nível inválido: '+o.name);
  if(!inside(bounds(o),f.width,f.depth))errors.push(o.name+' está fora do piso.');
  if(o.tag){if(!safeAddress(o.tag)||!t.control||(t.control==='I'?!/^I\d/.test(o.tag):!/^Q\d|^AQ\d/.test(o.tag)))errors.push('Endereço incompatível: '+o.name);else if(t.control==='I'){if(inputs.has(o.tag))errors.push('Entrada 3D repetida: '+o.tag);inputs.add(o.tag);}}
 }
 for(let i=0;i<f.objects.length;i++)for(let j=i+1;j<f.objects.length;j++){const a=f.objects[i],b=f.objects[j];if(['wall','motor','crate'].includes(a.type)&&['wall','motor','crate'].includes(b.type)&&overlap(bounds(a),bounds(b)))warnings.push('Sobreposição inicial: '+a.name+' / '+b.name);}
 const links=f.fluidLinks||[];if(!Array.isArray(links)||links.length>30)errors.push('Ligações de fluido inválidas.');else{const used=new Set();for(const l of links){const find=(id,type)=>f.objects.some(o=>o.id===id&&o.type===type);if(!l||typeof l.id!=='string'||used.has(l.id)||used.has(l.pump)||l.from===l.to||!find(l.from,'tank')||!find(l.to,'tank')||!find(l.pump,'pump')||!find(l.valve,'valve')||!finite(l.rate,1,1000))errors.push('Ligação de fluido inválida.');else{used.add(l.id);used.add(l.pump);if(l.requires!==undefined&&!f.objects.some(o=>o.id===l.requires&&['mixer','centrifuge','filter'].includes(o.type)))errors.push('Interbloqueio de fluido inválido.');if(l.waste!==undefined&&(!find(l.waste,'tank')||l.waste===l.from||l.waste===l.to||!finite(l.yield,.01,.99)))errors.push('Separação de fluido inválida.');if(l.yield!==undefined&&l.waste===undefined)errors.push('Separação sem reservatório de rejeitado.');}}}
 if(f.visualQuality!==undefined&&!['eco','balanced','high'].includes(f.visualQuality))errors.push('Qualidade visual inválida.');
 if(f.physics!==undefined&&(!f.physics||!finite(f.physics.acceleration,.2,25)||!finite(f.physics.congestionSeconds,.2,20)))errors.push('Parâmetros de movimento inválidos.');
 if(Array.isArray(links))errors.push(...validateCampus(f));
 errors.push(...validateActuation(f,[...inputs,...(f.campus?[...CAMPUS_INPUTS,...(f.campus.version===2?V2_INPUTS:[])].map(([a])=>a):[])]));
 return {valid:!errors.length,errors,warnings};
}
export function initFactory(f=newFactory()){return {pieces:Object.fromEntries(f.objects.filter(o=>['crate','bottle'].includes(o.type)).map(o=>[o.id,{...o,origin:o.id}])),active:{},buttons:{},sourceClock:{},commands:{},robots:{},palletLoads:Object.fromEntries(f.objects.filter(o=>o.type==='pallet').map(o=>[o.id,o.initialLoad||0])),collisions:[],collisionCount:0,produced:0,completed:0,time:0,processing:{},rejected:0,packedBottles:0,grades:0,levels:Object.fromEntries(f.objects.filter(o=>o.type==='tank').map(o=>[o.id,o.initialLevel])),flowByLink:{},materialMoved:0,motion:Object.create(null),stationProgress:Object.create(null),velocity:{},driveSpeed:{},jamTime:{},congestion:0,campus:initCampus(f),actuation:initActuation(f),actuatorPositions:{}};}
const enabled=(o,values)=>o.tag?!!values[o.tag]:o.active;
const direction=o=>[[1,0],[0,1],[-1,0],[0,-1]][o.rotation/90];
export function factoryInputs(f,s){const inputs={};if(!f?.enabled||!s)return inputs;
 for(const o of f.objects)if(o.tag){if(o.type==='button')inputs[o.tag]=!!s.buttons[o.id];else if(o.type==='tank')inputs[o.tag]=(s.levels[o.id]||0)>=o.levelLimit;else if(o.type==='sensor')inputs[o.tag]=Object.values(s.pieces).some(p=>!p.carriedBy&&overlap(bounds(o),bounds(p)));}
 return Object.assign(inputs,campusInputs(f,s),actuationInputs(f,s));
}
export function factoryOwnedInputs(f){return f?.enabled?[...f.objects.filter(o=>['button','sensor','tank'].includes(o.type)).map(o=>o.tag).filter(Boolean),...(f.campus?[...CAMPUS_INPUTS,...(f.campus.version===2?V2_INPUTS:[])].map(([a])=>a):[]),...actuationTags(f)]:[];}
export function stepFactory(f,s,values,dt){
 if(!f?.enabled)return s;
 if(!Number.isFinite(dt)||dt<=0||dt>5000)throw Error('Passo 3D inválido.');
 const validation=validateFactory(f);if(!validation.valid)throw Error(validation.errors.join(' '));
 const objs=f.objects,solid=objs.filter(o=>['wall','motor','fence','cabinet','rack'].includes(o.type)),belts=objs.filter(o=>o.type==='conveyor'),pushers=objs.filter(o=>o.type==='pusher'),sinks=objs.filter(o=>o.type==='sink'),sources=objs.filter(o=>['source','bottle-source'].includes(o.type)),robots=objs.filter(o=>o.type==='robot'),stations=objs.filter(o=>['washer','inspector','filler','capper','labeler','packer'].includes(o.type)),byId=new Map(objs.map(o=>[o.id,o]));
 for(const o of objs){s.active[o.id]=enabled(o,values);s.commands[o.id]=o.tag.startsWith('AQ')?Math.max(0,Math.min(1,Number(values[o.tag]||0)/100)):s.active[o.id]?1:0;}
 const blocked=(piece,pose)=>{const a=bounds(piece,pose);if(!inside(a,f.width,f.depth))return 'Limite do piso';const obstacle=solid.find(o=>overlap(a,bounds(o)))||Object.values(s.pieces).find(o=>o.id!==piece.id&&!o.carriedBy&&overlap(a,bounds(o)));return obstacle?.name||'';};
 const log=(piece,label)=>{const key=piece.id+'|'+label;if(!s.collisions.some(c=>c.key===key)){s.collisions.push({key,part:piece.name,obstacle:label,time:s.time});s.collisionCount++;} };
 s.collisions=[];const steps=Math.ceil(dt/20),h=dt/steps/1000;
 for(let k=0;k<steps;k++){
  s.time+=h*1000;
  campusPrepare(f,s,values,h);stepV2(f,s,values,h);campusLogistics(f,s,h);if(f.actuation?.length)stepActuation(f,s,h);
  if(s.campus&&s.active['campus-agv']&&s.campus.pendingGrades>0&&Object.keys(s.pieces).length<150){const packer=byId.get('campus-packer'),spot=robotPoint(packer,packer.width*.65,0),o={...createObject('crate'),id:'grade-'+(s.campus.gradeSerial+1),name:'Grade de 24 garrafas',grade:true,recipe:s.campus.recipe,x:spot.x,z:spot.z,origin:packer.id};if(!blocked(o,o)){s.campus.gradeSerial++;s.campus.pendingGrades--;s.pieces[o.id]=o;}}

  for(const src of sources.filter(o=>s.active[o.id]&&v2SourceAvailable(s,o))){
   s.sourceClock[src.id]=(s.sourceClock[src.id]||0)+h;if(s.sourceClock[src.id]<1/src.speed||Object.keys(s.pieces).length>=150)continue;
   const box={...createObject(src.type==='bottle-source'?'bottle':'crate'),id:'part-'+(s.produced+1),name:(src.type==='bottle-source'?'Garrafa ':'Peça ')+(s.produced+1),x:src.x,z:src.z,origin:src.id};if(!blocked(box,box)){s.pieces[box.id]=box;s.produced++;v2SourceUsed(s,src);s.sourceClock[src.id]=0;}
  }
  for(const r of robots){
   const a=s.robots[r.id] ||= {phase:'idle',elapsed:0,heldId:'',cycles:0,target:robotPoint(r,0,1.7),height:2};
   if(!s.active[r.id])continue;
   const pick=robotPoint(r,0,2),drop=robotPoint(r,2.1,0);
   if(a.phase==='idle'){
    a.target=pick;a.height=1.65;
    const ready=!s.campus||(s.palletLoads['campus-pallet']||0)<f.campus.palletCapacity;const piece=ready&&Object.values(s.pieces).find(p=>p.type==='crate'&&(!s.campus||p.grade)&&!p.carriedBy&&Math.hypot(p.x-pick.x,p.z-pick.z)<.72);
    if(piece){a.heldId=piece.id;a.from={x:piece.x,z:piece.z};piece.carriedBy=r.id;a.phase='lift';a.elapsed=0;}
   }else{
    const p=s.pieces[a.heldId];if(!p){a.phase='idle';a.heldId='';continue;}
    const pallet=objs.find(o=>o.type==='pallet'&&Math.hypot(o.x-drop.x,o.z-drop.z)<1);
    const count=pallet?(s.palletLoads[pallet.id]||0)%12:0;
    const dest=pallet?{x:pallet.x+(count%2-.5)*.7,z:pallet.z+(Math.floor(count/2)%2-.5)*.7}:drop;
    a.elapsed+=h*Math.max(.2,r.speed);const t=Math.min(1,a.elapsed/.65),u=t*t*(3-2*t);
    if(a.phase==='lift'){a.target=a.from;a.height=1.4+u*1.35;if(t===1){a.phase='transfer';a.elapsed=0;}}
    else if(a.phase==='transfer'){a.target={x:a.from.x+(dest.x-a.from.x)*u,z:a.from.z+(dest.z-a.from.z)*u};a.height=2.75;if(t===1){a.phase='lower';a.elapsed=0;}}
    else if(a.phase==='lower'){a.target=dest;a.height=2.75+((pallet?.height||.18)+Math.floor(count/4)*.65+.65-2.75)*u;if(t===1){if(pallet)s.palletLoads[pallet.id]=(s.palletLoads[pallet.id]||0)+1;delete s.pieces[p.id];if(!p.grade)s.completed++;a.cycles++;a.heldId='';a.phase='idle';}}
    if(s.pieces[p.id])Object.assign(p,{x:a.target.x,z:a.target.z,y:a.height-p.height});
   }
  }
  for(const l of f.fluidLinks||[]){const to=byId.get(l.to),waste=byId.get(l.waste),yieldRate=waste?l.yield:1,open=s.active[l.pump]&&s.active[l.valve]&&(!l.requires||s.active[l.requires]);const vol=open?Math.max(0,Math.min(l.rate*h*(s.commands[l.pump]||0),s.levels[l.from],(to.capacity-s.levels[l.to])/yieldRate,waste?(waste.capacity-s.levels[l.waste])/(1-yieldRate):Infinity)):0;s.levels[l.from]-=vol;s.levels[l.to]+=vol*yieldRate;if(waste)s.levels[l.waste]+=vol*(1-yieldRate);s.flowByLink[l.id]=vol/h;s.materialMoved+=vol;if(s.campus){s.campus.transfers[l.id]=(s.campus.transfers[l.id]||0)+vol;if(waste&&l.id==='campus-link-diesel')s.campus.rejectedLiquid+=vol*(1-yieldRate);}}
  if(f.physics)for(const d of [...belts,...pushers]){const goal=s.active[d.id]?d.speed*(s.commands[d.id]??1):0;const prior=s.driveSpeed[d.id]||0;s.driveSpeed[d.id]=goal===0?0:Math.min(goal,prior+f.physics.acceleration*h);}
  const blockedNow=new Set();
  for(const p of Object.values(s.pieces)){
   if(p.carriedBy)continue;
   if(p.type==='bottle'){
    p.finished||={};const stage=stations.find(o=>!p.finished[o.id]&&Math.abs(p.x-o.x)<.14&&Math.abs(p.z-o.z)<o.depth*.42);
    if(stage){if(!stageAvailable(f,s,stage))continue;const q=s.processing[p.id]||{station:stage.id,time:0};q.time+=h*Math.max(.1,stage.speed);s.processing[p.id]=q;const filled=stage.type==='filler'?fillCampusBottle(s,p,h,stage):true;
     if(q.time>=.55&&filled){p.finished[stage.id]=true;p[stage.type]=true;delete s.processing[p.id];if(stage.type==='inspector'&&(!p.washer||(s.campus?.faults['I3.4']&&Number(p.id.split('-').pop())%3===0))){s.rejected++;delete s.pieces[p.id];}if(stage.type==='packer'){if(p.filler&&p.capper&&p.labeler&&p.inspector&&p.washer){s.completed++;s.packedBottles++;v2PackUsed(s);s.grades=Math.floor(s.packedBottles/24);if(s.campus&&s.packedBottles%24===0)s.campus.pendingGrades++;}else s.rejected++;delete s.pieces[p.id];}}continue;}
   }
   const b=bounds(p),drive=pushers.find(o=>s.active[o.id]&&overlap(b,bounds(o)))||belts.find(o=>s.active[o.id]&&overlap(b,bounds(o)));
   if(drive){const waiting=p.type==='crate'&&objs.some(o=>o.type==='robot'&&(s.active[o.id]||s.campus&&p.grade)&&Math.hypot(p.x-robotPoint(o,0,2).x,p.z-robotPoint(o,0,2).z)<.57);if(waiting)continue;const [x,z]=direction(drive),power=s.commands[drive.id]??1,vel=f.physics?(s.driveSpeed[drive.id]||0):drive.speed*power,next={x:p.x+x*vel*h,z:p.z+z*vel*h},hit=blocked(p,next);if(hit){log(p,hit);blockedNow.add(p.id);s.velocity[p.id]=0;}else{Object.assign(p,next);s.velocity[p.id]=vel;}}
   if(!drive)s.velocity[p.id]=0;
   if(sinks.some(o=>overlap(bounds(o),bounds(p)))){delete s.pieces[p.id];s.completed++;}
  }
  if(f.physics){let jam=false;for(const id of Object.keys(s.pieces)){s.jamTime[id]=blockedNow.has(id)?(s.jamTime[id]||0)+h:0;if(s.jamTime[id]>=f.physics.congestionSeconds)jam=true;}for(const id of Object.keys(s.jamTime))if(!s.pieces[id]){delete s.jamTime[id];delete s.velocity[id];}s.congestion=Object.values(s.jamTime).filter(t=>t>=f.physics.congestionSeconds).length;if(s.campus?.v2){const v=s.campus.v2;if(jam&&!v.jamActive)v.jamCount++;v.jamActive=jam;v.congestion=s.congestion;}}
 }
 s.motion ||= {};s.stationProgress={};for(const o of objs){s.motion[o.id] ||= 0;if(FACTORY_TYPES[o.type]?.control==='Q'&&s.active[o.id]&&(!s.campus||stageAvailable(f,s,o)))s.motion[o.id]+=dt/1000*(f.physics&&['conveyor','pusher'].includes(o.type)?(s.driveSpeed[o.id]||0):Math.max(.05,s.commands[o.id]||0)*o.speed);}
 for(const q of Object.values(s.processing))s.stationProgress[q.station]=Math.min(1,q.time/.55);
 return s;
}
export function campusFactoryExample(){return makeCampus(createObject);}
export function campusFactoryV2(){return extendCampus(makeCampus(createObject),createObject);}
export function factoryExample(){
 const f={...newFactory(),enabled:true};const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 add('source',2,4,{tag:'Q0.0',speed:.45});add('conveyor',5.5,4,{width:8,tag:'Q0.0',speed:1.5});add('sensor',7,4,{tag:'I0.2'});add('sink',10,4);add('lamp',9,2,{tag:'Q0.1'});add('button',2,2,{tag:'I0.0'});add('button',3.3,2,{tag:'I0.1',name:'Paragem'});add('wall',12,4,{name:'Barreira de segurança'});return f;
}

export function robotPoint(o,x,z){const a=o.rotation*Math.PI/180;return {x:o.x+x*Math.cos(a)-z*Math.sin(a),z:o.z+x*Math.sin(a)+z*Math.cos(a)};}
export function industrialFactoryExample(){
 const f={...newFactory(),enabled:true,width:16,depth:12};
 const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 add('source',1.8,7,{name:'AL-01 · Alimentação',tag:'Q0.0',speed:.24});
 add('conveyor',4.5,7,{name:'TR-01 · Transporte',width:6,tag:'Q0.0',speed:1.55});
 add('conveyor',9,7,{name:'TR-02 · Transferência',width:3,tag:'Q0.0',speed:1.25});
 add('gantry',4.2,7,{name:'CV-01 · Inspeção'});
 add('gantry',6.3,7,{name:'CV-02 · Verificação'});
 add('sensor',9.7,7,{name:'B-01 · Presença na recolha',tag:'I0.2'});
 add('robot',10,5,{name:'RB-01 · Paletizador',tag:'Q0.1',speed:.8});
 add('pallet',12.1,5,{name:'PL-01 · Palete',height:.45,initialLoad:5});
 add('conveyor',12.1,5,{name:'TR-03 · Saída de paletes',width:2.8,depth:1.8,active:false,height:.23});
 add('fence',7.9,3.4,{depth:3.4});add('fence',10.2,1.75,{depth:4.7,rotation:90});add('fence',13.8,3.7,{depth:4});add('fence',13.8,6.6,{depth:1.7});
 add('source',1.8,3.2,{name:'AL-02 · Linha auxiliar',tag:'Q0.0',speed:.21});
 add('conveyor',4.25,3.2,{name:'TR-04 · Linha auxiliar',width:5.7,tag:'Q0.0',speed:1.55});
 add('gantry',3.3,3.2,{name:'CV-03 · Inspeção auxiliar'});
 add('sink',7,3.2,{name:'RC-02 · Recolha auxiliar',width:1.2,depth:1.2});
 add('cabinet',2.2,1.8,{name:'QE-02 · Quadro de linha'});
 add('crate',2.5,3.2,{name:'Caixa de inspeção'});
 add('crate',5.2,3.2,{name:'Caixa de inspeção'});
 add('cabinet',12.7,2.8,{name:'QE-01 · Armário'});
 add('lamp',8.7,4.1,{name:'H-01 · Marcha',tag:'Q0.1'});
 add('lamp',3.2,5.75,{name:'H-02 · Transporte',tag:'Q0.0'});
 add('button',2.2,5.5,{name:'S1 · Marcha',tag:'I0.0'});
 add('button',3.0,5.5,{name:'S0 · Paragem',tag:'I0.1'});
 for(const x of [2.4,4.9,7.6,9.65])add('crate',x,7,{name:'Caixa inicial'});
 return f;
}

/** Independent editable bottle-line and fluid-transfer examples. */
export function beverageFactoryExample(){
 const f={...newFactory(),enabled:true,width:26,depth:12,environment:'warehouse'};
 const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 add('bottle-source',2.2,6,{name:'AL-01 · Garrafas vazias',tag:'Q0.0',speed:1.2});
 for(let i=0;i<3;i++)add('conveyor',5.5+i*7.7,6,{width:7.7,tag:'Q0.0',speed:1.2});
 for(const [i,t] of ['washer','inspector','filler','capper','labeler','packer'].entries())add(t,4.5+i*3.1,6,{tag:'Q0.'+(i+1),name:FACTORY_TYPES[t].label,speed:1.5});
 add('sensor',12.25,6,{tag:'I0.2'});add('button',2.4,8.2,{tag:'I0.0',name:'Marcha'});add('button',3.4,8.2,{tag:'I0.1',name:'Paragem'});add('cabinet',5.5,8.2);add('hmi-terminal',8.5,8.2);add('rack',21,9.3);add('pallet',23,6);add('lamp',20,8,{tag:'Q0.0'});for(let i=0;i<3;i++)add('fence',7.4+i*5.7,4.5,{rotation:90,depth:5.7});return f;
}
export function fluidFactoryExample(){
 const f={...newFactory(),enabled:true,width:20,depth:12,environment:'warehouse'};
 const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 const a=add('tank',3,5,{name:'TK-01 · Origem',capacity:2000,initialLevel:1600,levelLimit:1800});
 const b=add('tank',14,5,{name:'TK-02 · Destino',capacity:1200,initialLevel:100,levelLimit:1000,tag:'I0.2'});
 const pump=add('pump',6,5,{tag:'Q0.0',name:'P-01 · Bomba'}),valve=add('valve',10,5,{tag:'Q0.1',name:'V-01 · Válvula'});f.fluidLinks.push({id:crypto.randomUUID(),from:a.id,to:b.id,pump:pump.id,valve:valve.id,rate:20});
 add('centrifuge',8,2.5,{name:'Centrifugadora demonstrativa'});add('compressor',11,2.5);add('cabinet',4,8);add('button',6,8,{name:'Marcha',tag:'I0.0'});add('button',7,8,{name:'Paragem',tag:'I0.1'});add('hmi-terminal',9,8);return f;
}
