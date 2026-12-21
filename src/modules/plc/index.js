import {compile,executeST,evaluateExpression,reservedST} from './st.js';
import {GRAPH_LANGS,validateGraph,executeGraph,validateGrafcet,executeGrafcet,newGraph,newGrafcet} from '../graph/index.js';
export const moduleId='plc',implemented=true;
export const addrPattern=/^(?:(?:AI|AQ|[IQM])(?:\d{1,3}\.\d{1,3}|\d{1,3})|T\d{1,3}|C\d{1,3}|D\d{1,3}|[A-Z_][A-Z_0-9]{0,31})$/i;
export const normalizeAddr=a=>String(a??'').trim().toUpperCase().replace(/^%?IX(?=\d)/,'I').replace(/^%?QX(?=\d)/,'Q').replace(/^%?IW(?=\d)/,'AI').replace(/^%?QW(?=\d)/,'AQ').replace(/^%?MW(?=\d)/,'D').replace(/^%/,'');
export const validAddr=a=>addrPattern.test(normalizeAddr(a))&&!['__PROTO__','CONSTRUCTOR','PROTOTYPE'].includes(normalizeAddr(a))&&!reservedST(normalizeAddr(a));
export const inputAddr=a=>/^(?:I|AI)\d{1,3}(?:\.\d{1,3})?$/.test(normalizeAddr(a));
export const outputAddr=a=>/^(?:Q|AQ)\d{1,3}(?:\.\d{1,3})?$/.test(normalizeAddr(a));
export const writableAddr=a=>validAddr(a)&&!inputAddr(a);
export const conditionTypes=['NO','NC','RISING','FALLING','EQ','NE','GT','GE','LT','LE'];
export const actionTypes=['COIL','NOT_COIL','SET','RESET','TON','TOF','TP','CTU','CTD','MOV','ADD','SUB','MUL','DIV'];
const key=()=>crypto.randomUUID();
export const contact=(address='I0.0',type='NO',value=0)=>({id:key(),type,address:normalizeAddr(address),value});
export const rung=(address='Q0.0')=>({id:key(),name:'Rede',branches:[[contact()]],action:{type:'COIL',address:normalizeAddr(address),preset:1000,reset:'',source:0,value:0}});
export const makeVariable=(address='I0.0',name='',initial=false)=>({address:normalizeAddr(address),name,initial});
export const createRuntime=()=>({values:Object.create(null),blocks:Object.create(null),edges:Object.create(null),rungs:Object.create(null),activeStep:null,cycles:0,elapsed:0,errors:[]});
const val=(r,arg)=>typeof arg==='number'||typeof arg==='boolean'?arg:typeof arg==='string'&&arg.trim()!==''&&Number.isFinite(Number(arg))?Number(arg):r.values[normalizeAddr(arg)]??false;
const bool=v=>Boolean(v);
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function evalCondition(c,r){
 const v=val(r,c.address),w=val(r,c.value);
 const last=r.edges[c.id]??false;r.edges[c.id]=bool(v);
 switch(c.type){case 'NO':return bool(v);case 'NC':return !bool(v);case 'RISING':return bool(v)&&!last;case 'FALLING':return !bool(v)&&last;case 'EQ':return Number(v)===Number(w);case 'NE':return Number(v)!==Number(w);case 'GT':return Number(v)>Number(w);case 'GE':return Number(v)>=Number(w);case 'LT':return Number(v)<Number(w);case 'LE':return Number(v)<=Number(w);default:throw Error('Contacto não suportado');}
}
function action(a,id,on,r,dt){
 const address=normalizeAddr(a.address);
 if(!writableAddr(address))throw Error('Endereço de escrita inválido: '+address);
 const preset=Number(a.preset),previous=r.blocks[id]||{elapsed:0,count:0,previous:false,q:false,initialized:false};
 const b={...previous}; const rising=on&&!b.previous;b.previous=on;
 const set=v=>{r.values[address]=v;b.q=bool(v);};
 switch(a.type){
 case 'COIL':set(on);break;case 'NOT_COIL':set(!on);break;case 'SET':if(on)set(true);break;case 'RESET':if(on)set(false);break;
 case 'TON':b.elapsed=on?Math.min(preset,b.elapsed+dt):0;set(on&&b.elapsed>=preset);break;
 case 'TOF':if(on){b.elapsed=0;set(true);}else if(b.q){b.elapsed=Math.min(preset,b.elapsed+dt);set(b.elapsed<preset);}else set(false);break;
 case 'TP':if(rising&&!b.q){b.elapsed=0;b.q=true;}if(b.q){const q=b.elapsed<preset;b.elapsed=Math.min(preset,b.elapsed+dt);set(q);}else set(false);break;
 case 'CTU':case 'CTD':{
  if(!b.initialized){b.count=a.type==='CTD'?preset:0;b.initialized=true;}
  if(a.reset&&bool(val(r,a.reset)))b.count=a.type==='CTD'?preset:0;
  else if(rising)b.count=Math.max(0,Math.min(1e9,b.count+(a.type==='CTU'?1:-1)));
  set(a.type==='CTU'?b.count>=preset:b.count===0);break;
 }
 case 'MOV':case 'ADD':case 'SUB':case 'MUL':case 'DIV':if(on){const x=Number(val(r,a.source)),y=Number(val(r,a.value));const result=a.type==='MOV'?x:a.type==='ADD'?x+y:a.type==='SUB'?x-y:a.type==='MUL'?x*y:x/y;if(!finite(result))throw Error('Operação aritmética inválida (divisão por zero ou overflow).');set(result);}break;
 default:throw Error('Instrução não suportada: '+a.type);
 }
 r.blocks[id]=b;
}
export function validatePLC(plc){
 const errors=[],warnings=[],vars=new Set(),ids=new Set();
 if(!['LD','FBD','ST','SFC','LD_GRAPH','FBD_GRAPH','GRAFCET'].includes(plc.language))errors.push('Linguagem inválida.');
 for(const v of plc.variables){const a=normalizeAddr(v.address);if(!validAddr(a)||vars.has(a))errors.push('Variável inválida ou repetida: '+a);vars.add(a);if(!['number','boolean'].includes(typeof v.initial))errors.push('Valor inicial inválido: '+a);}
 if(GRAPH_LANGS.includes(plc.language)){const v=validateGraph(plc.graphs?.[plc.language]||newGraph(),plc.functions||[],graphAPI());errors.push(...v.errors);warnings.push(...v.warnings);}
 else if(plc.language==='GRAFCET'){const v=validateGrafcet(plc.grafcet||newGrafcet(),graphAPI());errors.push(...v.errors);warnings.push(...v.warnings);}
 else if(plc.language==='LD'||plc.language==='FBD'){
 for(const n of plc.networks){
  if(!n.id||ids.has(n.id))errors.push('ID de rede inválido ou duplicado.');ids.add(n.id);
  if(!Array.isArray(n.branches)||!n.branches.length||n.branches.some(b=>!Array.isArray(b))){errors.push('Rede sem ramo válido.');continue;}
  for(const branch of n.branches)for(const c of branch){if(!c.id||ids.has(c.id))errors.push('ID de contacto duplicado ou inválido.');ids.add(c.id);if(!conditionTypes.includes(c.type)||!validAddr(c.address))errors.push('Contacto inválido: '+c.address);if(['EQ','NE','GT','GE','LT','LE'].includes(c.type)&&!validOperand(c.value))errors.push('Comparador inválido: '+c.address);}
  const a=n.action||{};if(!actionTypes.includes(a.type)||!writableAddr(a.address))errors.push('Saída inválida: '+a.address);
  if(['TON','TOF','TP','CTU','CTD'].includes(a.type)&&(!Number.isFinite(Number(a.preset))||Number(a.preset)<1||Number(a.preset)>1e9||(['CTU','CTD'].includes(a.type)&&!Number.isInteger(Number(a.preset)))))errors.push('Preset inválido: '+a.address);
  if(a.reset&&!validAddr(a.reset))errors.push('Reset inválido: '+a.reset);
  if(['MOV','ADD','SUB','MUL','DIV'].includes(a.type)&&(!validOperand(a.source)||!validOperand(a.value)))errors.push('Operando inválido: '+a.address);
  if(n.branches.some(b=>!b.length))warnings.push('Ramo vazio: condição sempre verdadeira.');
 }
 if(!plc.networks.length)warnings.push('Programa sem redes.');
 }else if(plc.language==='ST'){try{compileST(plc.st||'');}catch(e){errors.push(e.message);}}
 else if(plc.language==='SFC'){
  const steps=plc.steps||[];if(!steps.length)errors.push('Adicione etapas SFC.');
  for(const s of steps){if(!s.id||ids.has(s.id))errors.push('Etapa inválida.');ids.add(s.id);if(!writableAddr(s.output))errors.push('Saída SFC inválida.');if(s.condition&&!validAddr(s.condition))errors.push('Transição inválida.');}
  for(const s of steps)if(s.condition&&!ids.has(s.next))errors.push('Destino de transição inexistente.');
 }
 return {valid:!errors.length,errors,warnings};
}
function validOperand(v){return typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'||typeof v==='string'&&v.trim()!==''&&(Number.isFinite(Number(v))||validAddr(v));}
export function initRuntime(plc){const r=createRuntime();for(const v of plc.variables||[])if(validAddr(v.address))r.values[normalizeAddr(v.address)]=v.initial;return r;}
function scanInternal(plc,r,inputs={},dt=100){
 if(!Number.isFinite(dt)||dt<=0||dt>10000)throw Error('Período de ciclo inválido.');
 const validation=validatePLC(plc);if(!validation.valid)throw Error(validation.errors.join(' '));
 for(const [a,v] of Object.entries(inputs))if(inputAddr(a)&&(typeof v==='boolean'||Number.isFinite(v)))r.values[normalizeAddr(a)]=v;
 r.errors=[];
 if(plc.language==='LD'||plc.language==='FBD')for(const n of plc.networks){
  const contacts=n.branches.map(b=>b.map(c=>evalCondition(c,r))),branches=contacts.map(b=>b.every(Boolean)),on=branches.some(Boolean);
  action(n.action,n.id,on,r,dt);r.rungs[n.id]={on,branches,contacts,output:r.values[normalizeAddr(n.action.address)]};
 }
 else if(plc.language==='ST')executeST(compileST(plc.st||''),r);
 else if(GRAPH_LANGS.includes(plc.language))executeGraph(plc.graphs?.[plc.language]||newGraph(),plc.functions||[],r,dt,graphAPI());
 else if(plc.language==='GRAFCET')executeGrafcet(plc.grafcet||newGrafcet(),r,dt,graphAPI());
 else if(plc.language==='SFC'){
  const steps=plc.steps||[];let active=steps.find(s=>s.id===r.activeStep)||steps[0];
  if(active){if(active.condition&&bool(val(r,active.condition)))active=steps.find(s=>s.id===active.next)||active;
   r.activeStep=active.id;for(const s of steps)r.values[normalizeAddr(s.output)]=false;r.values[normalizeAddr(active.output)]=true;}
 }
 r.cycles++;r.elapsed+=dt;return r;
}
// Commit a scan only after it succeeds; faults preserve the previous image and time.
export function scan(plc,r,inputs={},dt=100){
 const next=structuredClone(r);
 scanInternal(plc,next,inputs,dt);
 Object.assign(r,next);return r;
}
const parserAPI=()=>({validAddr,writableAddr,normalizeAddr});
export function compileST(src){return compile(src,parserAPI());}
export function compileExpression(src){return compile(src,parserAPI(),{expressionOnly:true});}
function graphAPI(){return {validAddr,writableAddr,normalizeAddr,compileExpression,evaluateExpression,val,action};}
export {evaluateExpression};
