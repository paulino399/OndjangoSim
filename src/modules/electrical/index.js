import {componentById} from '../../data/components.js';
export const moduleId='electrical',implemented=true;
export const snap=(v,step=20)=>Math.round(v/step)*step;
export const pointKey=e=>JSON.stringify([e.component,e.terminal]);
export const terminalExists=(diagram,e)=>diagram.components.some(c=>c.id===e.component && componentById(c.ref)?.terminals.includes(e.terminal));
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function addComponent(diagram,ref,x=140,y=120){
 const item=componentById(ref);if(!item)throw Error('Referência desconhecida.');
 if(diagram.components.length>=150)throw Error('Limite de 150 componentes por esquema.');
 let n=1;while(diagram.components.some(c=>c.label===ref+n))n++;
 const c={id:crypto.randomUUID(),ref,label:ref+n,x:clamp(snap(x),80,1600),y:clamp(snap(y),80,1000),rotation:0,closed:['QF','FU','QS','MP'].includes(ref),params:{}};
 diagram.components.push(c);return c;
}
export function moveComponent(diagram,id,x,y){const c=diagram.components.find(c=>c.id===id);if(!c||!Number.isFinite(x)||!Number.isFinite(y))throw Error('Posição inválida.');c.x=clamp(snap(x),80,1600);c.y=clamp(snap(y),80,1000);return c;}
export function removeComponent(diagram,id){diagram.components=diagram.components.filter(c=>c.id!==id);diagram.connections=diagram.connections.filter(w=>w.a?.component!==id&&w.b?.component!==id);}
export function connect(diagram,a,b){
 if(!terminalExists(diagram,a)||!terminalExists(diagram,b))throw Error('Selecione dois terminais válidos.');
 if(pointKey(a)===pointKey(b))throw Error('Não é possível ligar um terminal a si próprio.');
 if(diagram.connections.some(w=>[pointKey(w.a),pointKey(w.b)].sort().join() === [pointKey(a),pointKey(b)].sort().join()))throw Error('Esta ligação já existe.');
 if(diagram.connections.length>=600)throw Error('Limite de ligações atingido.');
 const w={id:crypto.randomUUID(),a:{...a},b:{...b},color:'normal'};diagram.connections.push(w);return w;
}
export function terminalPosition(c,t){
 const terminals=componentById(c.ref)?.terminals||[],i=terminals.indexOf(t);
 if(i<0)return null;
 const n=Math.ceil(terminals.length/2),left=i<n,k=left?i:i-n,sideCount=left?n:terminals.length-n;
 const x=left?-66:66,y=sideCount===1?0:(k-(sideCount-1)/2)*15;
 const angle=(c.rotation||0)*Math.PI/180;
 return {x:c.x+x*Math.cos(angle)-y*Math.sin(angle),y:c.y+x*Math.sin(angle)+y*Math.cos(angle)};
}
function graph(){const g=new Map();return {add(a,b){if(!g.has(a))g.set(a,new Set());if(!g.has(b))g.set(b,new Set());g.get(a).add(b);g.get(b).add(a);},reach(start){const seen=new Set(start),queue=[...start];for(let i=0;i<queue.length;i++)for(const next of g.get(queue[i])||[])if(!seen.has(next)){seen.add(next);queue.push(next);}return seen;}};}
const pair=(c,a,b)=>[pointKey({component:c.id,terminal:a}),pointKey({component:c.id,terminal:b})];
const contacts={QF:['1','2'],FU:['1','2'],QS:['1','2'],NO:['13','14'],SB:['13','14'],NC:['21','22'],EST:['21','22'],AUX:['13','14'],FR:['95','96']};
const loads={KM:['A1','A2'],KA:['A1','A2'],KT:['A1','A2'],HL:['X1','X2'],M1:['L','N']};
export function evaluateDC(diagram,previous={}){
 const sources=diagram.components.filter(c=>c.ref==='PS');
 if(sources.length!==1)return {available:false,fault:sources.length>1?'Modelo CC admite uma única fonte ideal.':'Adicione uma fonte PS para a análise CC.',energized:{},positive:[],negative:[],liveWires:[]};
 const g=graph();
 for(const w of diagram.connections)if(terminalExists(diagram,w.a)&&terminalExists(diagram,w.b))g.add(pointKey(w.a),pointKey(w.b));
 for(const c of diagram.components){
  const pairNames=contacts[c.ref];
  if(pairNames){
   const linked=c.ref==='AUX'&&c.params?.linkedTo?!!previous[c.params.linkedTo]:!!c.closed;
   const conductive=['NC','EST','FR'].includes(c.ref)?!linked:linked;
   if(conductive)g.add(...pair(c,...pairNames));
  }
  if(c.ref==='KA'&&previous[c.id])g.add(...pair(c,'13','14'));
 }
 const source=sources[0],plus=pointKey({component:source.id,terminal:'+'}),minus=pointKey({component:source.id,terminal:'−'});
 const pos=g.reach([plus]),neg=g.reach([minus]),fault=pos.has(minus)?'Curto-circuito ideal entre + e −.':null;
 const energized={};
 for(const c of diagram.components){const load=loads[c.ref];if(!load)continue;const [a,b]=pair(c,...load);energized[c.id]=!fault&&((pos.has(a)&&neg.has(b))||(pos.has(b)&&neg.has(a)));}
 return {available:true,fault,energized,positive:[...pos],negative:[...neg],liveWires:fault?[]:diagram.connections.filter(w=>pos.has(pointKey(w.a))&&pos.has(pointKey(w.b))).map(w=>w.id)};
}
export function validateElectrical(d,kind='control'){
 const errors=[],warnings=[],ids=new Set(),labels=new Set(),used=new Set();
 for(const c of d.components){
  if(typeof c.id!=='string'||ids.has(c.id))errors.push('Identificador de componente repetido ou inválido.');
  ids.add(c.id);if(!componentById(c.ref))errors.push('Componente sem referência válida: '+c.ref);
  if(!Number.isFinite(c.x)||!Number.isFinite(c.y)||![0,90,180,270].includes(c.rotation??0))errors.push('Posição ou rotação inválida: '+c.label);
  if(!c.label||labels.has(c.label))errors.push('Etiqueta vazia ou repetida: '+c.label);labels.add(c.label);
 }
 const wires=new Set();
 for(const w of d.connections){
  if(!w.a||!w.b||!terminalExists(d,w.a)||!terminalExists(d,w.b)){errors.push('Ligação com terminal inexistente.');continue;}
  const a=pointKey(w.a),b=pointKey(w.b),key=[a,b].sort().join();if(a===b||wires.has(key))errors.push('Ligação duplicada ou ao próprio terminal.');wires.add(key);used.add(a);used.add(b);
 }
 for(const c of d.components)if(componentById(c.ref)?.terminals.every(t=>!used.has(pointKey({component:c.id,terminal:t}))))warnings.push(c.label+' sem ligações.');
 if(!d.components.length)warnings.push('Esquema vazio.');
 if(kind==='control'){const res=evaluateDC(d);if(res.available&&res.fault)errors.push(res.fault);else if(!res.available)warnings.push(res.fault);}
 else warnings.push('Potência: apenas validação de conectividade; sem cálculo trifásico.');
 return {errors,warnings,valid:!errors.length};
}
