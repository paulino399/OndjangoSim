export const HMI_TYPES={button:'Botão (pulso)',toggle:'Interruptor',indicator:'Indicador',numeric:'Valor numérico',gauge:'Medidor',trend:'Tendência',setpoint:'Setpoint',label:'Texto'};
const validTag=a=>typeof a==='string'&&/^(?:(?:AI|AQ|[IQM])\d{1,3}(?:\.\d{1,3})?|[TCD]\d{1,3}|[A-Z_][A-Z_0-9]{0,31})$/.test(a)&&!['__PROTO__','CONSTRUCTOR','PROTOTYPE'].includes(a);
export const commandTag=a=>/^(?:I|AI)\d{1,3}(?:\.\d{1,3})?$/.test(a);
export const newHMI=()=>({width:900,height:520,widgets:[],alarms:[],recipes:[],historyTags:['Q0.0','AI0']});
export const newWidget=(type,i=0)=>({id:crypto.randomUUID(),type,label:HMI_TYPES[type],x:20+(i%4)*210,y:20+Math.floor(i/4)*125,width:type==='trend'?330:190,height:type==='trend'?180:105,tag:type==='label'?'':(['button','toggle'].includes(type)?'I0.0':type==='setpoint'?'AI0':'Q0.0'),min:0,max:100,unit:'',value:1});
const range=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
export function validateHMI(h){
 const errors=[],warnings=[],ids=new Set();
 if(!h||!range(h.width,400,1600)||!range(h.height,300,1200)||!Array.isArray(h.widgets)||h.widgets.length>80||!Array.isArray(h.alarms)||h.alarms.length>60||!Array.isArray(h.recipes)||h.recipes.length>30||!Array.isArray(h.historyTags)||h.historyTags.length>32)return {valid:false,errors:['Configuração HMI inválida.'],warnings};
 for(const w of h.widgets){if(!HMI_TYPES[w.type]||typeof w.id!=='string'||!w.id||ids.has(w.id)||typeof w.label!=='string'||w.label.length>60||!range(w.x,0,h.width)||!range(w.y,0,h.height)||!range(w.width,80,h.width)||!range(w.height,55,h.height)||w.x+w.width>h.width||w.y+w.height>h.height||!Number.isFinite(w.min)||!Number.isFinite(w.max)||w.min>=w.max||!Number.isFinite(w.value)||typeof w.unit!=='string'||w.unit.length>16||w.type!=='label'&&!validTag(w.tag)||['button','toggle','setpoint'].includes(w.type)&&!commandTag(w.tag))errors.push('Objeto HMI inválido: '+w.label);ids.add(w.id);}
 for(const a of h.alarms){if(typeof a.id!=='string'||!a.id||ids.has(a.id)||typeof a.label!=='string'||!a.label||a.label.length>100||!validTag(a.tag)||!['>','>=','<','<=','==','!='].includes(a.op)||!Number.isFinite(a.threshold)||!['warning','critical','info'].includes(a.priority))errors.push('Alarme inválido: '+a.label);ids.add(a.id);}
 for(const r of h.recipes){if(typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.name!=='string'||!r.name||r.name.length>60||!Array.isArray(r.values)||!r.values.length||r.values.length>25||r.values.some(v=>!commandTag(v.tag)||!Number.isFinite(v.value))||new Set(r.values.map(v=>v.tag)).size!==r.values.length)errors.push('Receita inválida: '+r.name);ids.add(r.id);}
 if(h.historyTags.some(a=>!validTag(a))||new Set(h.historyTags).size!==h.historyTags.length)errors.push('Endereços de histórico inválidos ou repetidos.');
 return {valid:!errors.length,errors,warnings};
}
export const initHMI=()=>({samples:[],alarms:{},events:[],lastSample:-Infinity});
const compare=(v,op,t)=>op==='>'?v>t:op==='>='?v>=t:op==='<'?v<t:op==='<='?v<=t:op==='=='?v===t:v!==t;
export function stepHMI(config,s,values,time){
 if(!config)return s;
 const tags=[...new Set([...config.historyTags,...config.widgets.filter(w=>w.type==='trend').map(w=>w.tag)])].slice(0,48);
 if(time-s.lastSample>=100){s.samples.push({time,values:Object.fromEntries(tags.map(a=>[a,Number(values[a]??0)]))});s.samples=s.samples.slice(-600);s.lastSample=time;}
 for(const a of config.alarms){const v=Number(values[a.tag]??0),active=compare(v,a.op,a.threshold),old=s.alarms[a.id]||{active:false,ack:false,value:0};if(active!==old.active){s.events.unshift({time,label:a.label,event:active?'ATIVO':'NORMAL',value:v,priority:a.priority});if(active)old.ack=false;old.since=time;}Object.assign(old,{active,value:v});s.alarms[a.id]=old;}
 s.events=s.events.slice(0,400);return s;
}
export function acknowledge(config,s,id,time){const a=config.alarms.find(a=>a.id===id),v=s.alarms[id];if(!a||!v||!v.active||v.ack)return false;v.ack=true;s.events.unshift({time,label:a.label,event:'RECONHECIDO',value:v.value,priority:a.priority});s.events=s.events.slice(0,400);return true;}
export function recipeValues(config,id){const r=config.recipes.find(r=>r.id===id);if(!r)throw Error('Receita inexistente.');return Object.fromEntries(r.values.map(x=>[x.tag,x.tag.startsWith('AI')?x.value:!!x.value]));}
export function hmiExample(){const h=newHMI();const add=(type,label,tag,x,y,width=190,height=105,extra={})=>h.widgets.push({id:crypto.randomUUID(),type,label,tag,x,y,width,height,min:0,max:100,unit:'',value:1,...extra});add('label','ESTAÇÃO DE PRODUÇÃO','',20,15,860,55);add('button','Marcha','I0.0',20,84);add('button','Paragem','I0.1',230,84);add('indicator','Motor','Q0.0',440,84);add('indicator','Sensor','I0.2',650,84);add('setpoint','Velocidade solicitada','AI0',20,204,190,115,{unit:'%'});add('gauge','Comando motor','AQ0',230,204,190,115,{unit:'%'});add('trend','Velocidade / comando','AQ0',440,204,400,190,{unit:'%'});add('numeric','Setpoint','AI0',20,334);h.alarms=[{id:crypto.randomUUID(),label:'Setpoint elevado',tag:'AI0',op:'>',threshold:80,priority:'warning'}];h.recipes=[{id:crypto.randomUUID(),name:'Produção lenta',values:[{tag:'AI0',value:30}]},{id:crypto.randomUUID(),name:'Produção rápida',values:[{tag:'AI0',value:75}]}];h.historyTags=['I0.0','I0.1','I0.2','Q0.0','AI0','AQ0'];return h;}
