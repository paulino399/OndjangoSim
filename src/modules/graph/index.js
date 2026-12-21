/** DAG-based signal networks and parallel GRAFCET; no executable user JavaScript. */
export const NODE_TYPES={
 RAIL:['Alimentação lógica',0],INPUT:['Variável de entrada',0],CONST:['Constante',0],NA:['Contacto NA (série/paralelo)',1],NF:['Contacto NF (série/paralelo)',1],RISING:['Flanco ↑',1],FALLING:['Flanco ↓',1],NOT:['NOT',1],AND:['AND',2],OR:['OR',2],XOR:['XOR',2],COMPARE:['Comparação',2],ARITH:['Aritmética',2],FUNC:['Função reutilizável',2],COIL:['Bobina (BOOL)',1],VALUE:['Escrever valor numérico',1],SET:['SET',1],RESET:['RESET',1],TON:['TON',1],TOF:['TOF',1],TP:['TP',1],CTU:['CTU',1],CTD:['CTD',1]
};
const own=(o,k)=>Object.hasOwn(o,k);
export const GRAPH_LANGS=['LD_GRAPH','FBD_GRAPH'];
export const newGraph=()=>({nodes:[],links:[]});
export const newGrafcet=()=>({steps:[],transitions:[]});
export const nodePorts=type=>NODE_TYPES[type]?.[1]??0;
export function newNode(type,x=70,y=70){
 if(!own(NODE_TYPES,type))throw Error('Bloco desconhecido.');
 return {id:crypto.randomUUID(),type,label:type,x:Math.round(x/10)*10,y:Math.round(y/10)*10,address:['INPUT','NA','NF','RISING','FALLING'].includes(type)?'I0.0':['TON','TOF','TP'].includes(type)?'T0':['CTU','CTD'].includes(type)?'C0':type==='VALUE'?'Q0.0':'Q0.0',value:1,operator:type==='ARITH'?'ADD':'GE',ref:'',preset:1000,reset:''};
}
export function addGraphLink(g,from,to,port=0){
 const a=g.nodes.find(n=>n.id===from),b=g.nodes.find(n=>n.id===to);if(!a||!b||a===b||!Number.isInteger(port)||port<0||port>=nodePorts(b.type))throw Error('Ligue uma saída a uma entrada válida.');
 if(g.links.some(l=>l.from===from&&l.to===to&&l.port===port))throw Error('Ligação repetida.');
 if(!['NA','NF','COIL','SET','RESET','TON','TOF','TP','CTU','CTD'].includes(b.type)&&g.links.some(l=>l.to===to&&l.port===port))throw Error('Este pino já tem origem; remova a ligação anterior.');
 const l={id:crypto.randomUUID(),from,to,port};g.links.push(l);return l;
}
export function removeGraphNode(g,id){g.nodes=g.nodes.filter(n=>n.id!==id);g.links=g.links.filter(l=>l.from!==id&&l.to!==id);}
export function graphOrder(g){
 const incoming=new Map(g.nodes.map(n=>[n.id,0])),out=new Map(g.nodes.map(n=>[n.id,[]]));
 for(const l of g.links){if(!incoming.has(l.to)||!out.has(l.from))throw Error('Ligação sem bloco.');incoming.set(l.to,incoming.get(l.to)+1);out.get(l.from).push(l.to);}
 const q=g.nodes.filter(n=>incoming.get(n.id)===0).map(n=>n.id),order=[];
 while(q.length){const id=q.shift();order.push(id);for(const t of out.get(id)){incoming.set(t,incoming.get(t)-1);if(incoming.get(t)===0)q.push(t);}}
 if(order.length!==g.nodes.length)throw Error('Ciclo combinatório no grafo. Use memória PLC entre ciclos.');
 return order;
}
export function validateGraph(g,definitions,api){
 const errors=[],warnings=[],ids=new Set(),linkIds=new Set(),functions=new Set();
 if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.links))return {valid:false,errors:['Crie um grafo.'],warnings};
 for(const f of definitions||[]){if(!/^[A-Z_][A-Z_0-9]{0,31}$/.test(f.name)||functions.has(f.name))errors.push('Nome de função inválido ou duplicado: '+f.name);functions.add(f.name);try{const ast=api.compileExpression(f.expression);const visit=n=>{if(n.address&&!['IN1','IN2'].includes(n.address))throw Error('Use apenas IN1 e IN2.');if(n.a)visit(n.a);if(n.b)visit(n.b);};visit(ast);}catch(e){errors.push('Função '+f.name+': '+e.message);}}
 for(const n of g.nodes){
  if(!own(NODE_TYPES,n.type)||ids.has(n.id))errors.push('Bloco inválido ou duplicado: '+n.label);ids.add(n.id);
  if(['INPUT','NA','NF','RISING','FALLING'].includes(n.type)&&!api.validAddr(n.address))errors.push('Endereço de leitura inválido: '+n.label);
  if(['COIL','VALUE','SET','RESET','TON','TOF','TP','CTU','CTD'].includes(n.type)&&!api.writableAddr(n.address))errors.push('Destino inválido: '+n.label);
  if(['TON','TOF','TP','CTU','CTD'].includes(n.type)&&(!Number.isFinite(n.preset)||n.preset<1||n.preset>1e9||(['CTU','CTD'].includes(n.type)&&!Number.isInteger(n.preset))))errors.push('Preset inválido: '+n.label);
  if(n.reset&&!api.validAddr(n.reset))errors.push('Reset inválido: '+n.label);
  if(n.type==='FUNC'&&!functions.has(n.ref))errors.push('Função inexistente: '+n.ref);
  if(n.type==='COMPARE'&&!['EQ','NE','GT','GE','LT','LE'].includes(n.operator))errors.push('Comparador inválido.');
  if(n.type==='ARITH'&&!['ADD','SUB','MUL','DIV','MOD'].includes(n.operator))errors.push('Operação inválida.');
  for(let port=0;port<nodePorts(n.type);port++){const ins=g.links.filter(l=>l.to===n.id&&l.port===port);if(!ins.length)errors.push(n.label+': pino '+(port+1)+' sem ligação.');else if(ins.length>1&&!['NA','NF','COIL','SET','RESET','TON','TOF','TP','CTU','CTD'].includes(n.type))errors.push(n.label+': pino com várias origens.');}
 }
 for(const l of g.links){const a=g.nodes.find(n=>n.id===l.from),b=g.nodes.find(n=>n.id===l.to),k=l.from+'|'+l.to+'|'+l.port;if(!a||!b||a===b||!Number.isInteger(l.port)||l.port<0||l.port>=nodePorts(b.type)||linkIds.has(k))errors.push('Ligação inválida/duplicada.');linkIds.add(k);}
 try{graphOrder(g);}catch(e){errors.push(e.message);}
 if(!g.nodes.length)warnings.push('Grafo vazio.');
 return {valid:!errors.length,errors,warnings};
}
export function executeGraph(g,definitions,r,dt,api){
 const results=Object.create(null),order=graphOrder(g),byId=new Map(g.nodes.map(n=>[n.id,n]));
 for(const id of order){
  const n=byId.get(id),inputs=Array.from({length:nodePorts(n.type)},(_,port)=>g.links.filter(l=>l.to===id&&l.port===port).map(l=>results[l.from]));
  const x=inputs[0]?.[0],y=inputs[1]?.[0],on=!!inputs[0]?.some(Boolean);let v;
  switch(n.type){
  case 'RAIL':v=true;break;case 'INPUT':v=api.val(r,n.address);break;case 'CONST':v=n.value;break;
  case 'NA':v=on&&!!api.val(r,n.address);break;case 'NF':v=on&&!api.val(r,n.address);break;
  case 'RISING':case 'FALLING':{const signal=!!api.val(r,n.address),old=!!r.edges[id];r.edges[id]=signal;v=on&&(n.type==='RISING'?signal&&!old:!signal&&old);break;}
  case 'NOT':v=!x;break;case 'AND':v=!!x&&!!y;break;case 'OR':v=!!x||!!y;break;case 'XOR':v=!!x!==!!y;break;
  case 'COMPARE':{const a=Number(x),b=Number(y);v={EQ:a===b,NE:a!==b,GT:a>b,GE:a>=b,LT:a<b,LE:a<=b}[n.operator];break;}
  case 'ARITH':{const a=Number(x),b=Number(y);v=n.operator==='ADD'?a+b:n.operator==='SUB'?a-b:n.operator==='MUL'?a*b:n.operator==='DIV'?a/b:a%b;break;}
  case 'FUNC':{const f=definitions.find(f=>f.name===n.ref);v=api.evaluateExpression(api.compileExpression(f.expression),{...r,values:{IN1:x,IN2:y}});break;}
  case 'VALUE':v=Number(x);if(!Number.isFinite(v))throw Error('Valor de saída numérico inválido.');r.values[api.normalizeAddr(n.address)]=v;break;
  default:api.action({type:n.type,address:n.address,preset:n.preset,reset:n.reset},id,on,r,dt);v=api.val(r,n.address);
  }
  if(typeof v==='number'&&!Number.isFinite(v))throw Error('Resultado inválido no bloco '+n.label);
  results[id]=v;
 }
 r.graph=results;return results;
}
export function newStep(name='Etapa',initial=false,x=70,y=70){return {id:crypto.randomUUID(),name,initial,x,y,outputs:[]};}
export function validateGrafcet(g,api){
 const errors=[],warnings=[],steps=new Set(g?.steps?.map(s=>s.id)||[]),ts=new Set();
 if(!g||!Array.isArray(g.steps)||!Array.isArray(g.transitions))return {valid:false,errors:['Crie um GRAFCET.'],warnings};
 if(!g.steps.some(s=>s.initial))errors.push('Defina pelo menos uma etapa inicial.');
 if(steps.size!==g.steps.length)errors.push('ID de etapa repetido.');
 for(const s of g.steps)for(const a of s.outputs)if(!api.writableAddr(a))errors.push('Ação inválida em '+s.name+': '+a);
 for(const t of g.transitions){
  if(ts.has(t.id)||!t.from.length||!t.to.length||new Set(t.from).size!==t.from.length||new Set(t.to).size!==t.to.length||[...t.from,...t.to].some(x=>!steps.has(x)))errors.push('Transição inválida: '+t.name);
  ts.add(t.id);if(!Number.isFinite(t.delay)||t.delay<0||t.delay>1e9)errors.push('Tempo inválido: '+t.name);
  try{api.compileExpression(t.condition||'TRUE');}catch(e){errors.push(t.name+': '+e.message);}
 }
 for(const s of g.steps)if(!g.transitions.some(t=>t.from.includes(s.id)))warnings.push(s.name+': sem transição de saída.');
 return {valid:!errors.length,errors,warnings};
}
export function executeGrafcet(g,r,dt,api){
 const prev=r.grafcet||{active:g.steps.filter(s=>s.initial).map(s=>s.id),ages:Object.create(null),fired:[]};
 const active=new Set(prev.active),ages=Object.fromEntries(prev.active.map(id=>[id,(prev.ages[id]||0)+dt]));
 const consumed=new Set(),produced=new Set(),fired=[];
 // Evaluate all transitions against pre-scan marking. A shared predecessor resolves conflicts by list order.
 for(const t of g.transitions){
  if(t.from.every(x=>active.has(x)&&!consumed.has(x)&&(ages[x]||0)>=t.delay)&&api.evaluateExpression(api.compileExpression(t.condition||'TRUE'),r)){
   t.from.forEach(x=>consumed.add(x));t.to.forEach(x=>produced.add(x));fired.push(t.id);
  }
 }
 for(const x of consumed)active.delete(x);for(const x of produced){active.add(x);ages[x]=0;}
 for(const s of g.steps)for(const a of s.outputs)r.values[api.normalizeAddr(a)]=false;
 for(const s of g.steps)if(active.has(s.id))for(const a of s.outputs)r.values[api.normalizeAddr(a)]=true;
 r.grafcet={active:[...active],ages:Object.fromEntries([...active].map(x=>[x,ages[x]||0])),fired};r.activeStep=r.grafcet.active[0]||null;
}
export function exampleGraph(language='LD_GRAPH'){
 const g=newGraph(),n=(type,x,y,address)=>{const a=newNode(type,x,y);if(address)a.address=address;g.nodes.push(a);return a;},l=(a,b,p=0)=>addGraphLink(g,a.id,b.id,p);
 if(language==='LD_GRAPH'){const rail=n('RAIL',50,110),start=n('NA',250,50,'I0.0'),hold=n('NA',250,210,'Q0.0'),stop=n('NF',460,110,'I0.1'),out=n('COIL',670,110,'Q0.0');l(rail,start);l(rail,hold);l(start,stop);l(hold,stop);l(stop,out);}
 else{const a=n('INPUT',50,60,'I0.0'),b=n('INPUT',50,220,'I0.1'),not=n('NOT',250,220),and=n('AND',440,110),out=n('COIL',670,110,'Q0.0');l(b,not);l(a,and);l(not,and,1);l(and,out);}
 return g;
}
export function exampleGrafcet(){
 const g=newGrafcet(),s=(name,initial,x,y,out)=>{const a=newStep(name,initial,x,y);a.outputs=out?[out]:[];g.steps.push(a);return a;},t=(name,from,to,condition='TRUE',delay=0)=>g.transitions.push({id:crypto.randomUUID(),name,from:from.map(x=>x.id),to:to.map(x=>x.id),condition,delay});
 const a=s('Espera',true,350,55),b=s('Motor A',false,120,240,'Q0.0'),c=s('Motor B',false,580,240,'Q0.1'),d=s('Fim',false,350,460,'Q0.2');
 t('Marcha', [a],[b,c],'I0.0');t('Junção AND',[b,c],[d],'I0.1',500);t('Reiniciar',[d],[a],'I0.2');return g;
}
