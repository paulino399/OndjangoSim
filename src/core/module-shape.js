import {validateTraining} from '../modules/training/index.js';
import {validateBooster} from '../modules/booster/index.js';
import {validateFactory} from '../modules/factory/index.js';
import {validateNetwork} from '../modules/network/index.js';
import {validateHMI} from '../modules/hmi/index.js';
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const txt=(x,max=100)=>typeof x==='string'&&x.length<=max;
const num=x=>typeof x==='number'&&Number.isFinite(x);
const arr=(x,max,fn)=>Array.isArray(x)&&x.length<=max&&x.every(fn);
const id=x=>txt(x)&&x.length>0;
const op=x=>txt(x,64)||num(x)||typeof x==='boolean';
const endpoint=x=>obj(x)&&id(x.component)&&txt(x.terminal,20);
function check(ok,msg){if(!ok)throw Error('Formato inválido: '+msg);}
export function validateModuleShape(m){
 for(const [key,validator] of [['training',validateTraining],['booster',validateBooster],['factory',validateFactory],['network',validateNetwork],['hmi',validateHMI]])if(m[key]!==undefined){const result=validator(m[key]);check(result.valid,key+' — '+result.errors.join(' '));}

 for(const diagram of [m.electrical.control,m.electrical.power]){
  check(arr(diagram.components,150,c=>obj(c)&&id(c.id)&&txt(c.ref,20)&&txt(c.label,40)&&num(c.x)&&num(c.y)&&[0,90,180,270].includes(c.rotation??0)&&typeof(c.closed??false)==='boolean'&&(c.params===undefined||obj(c.params))),'componentes do esquema');
  check(arr(diagram.connections,600,w=>obj(w)&&id(w.id)&&endpoint(w.a)&&endpoint(w.b)&&['normal','red','blue','green'].includes(w.color??'normal')),'fios do esquema');
 }
 const plc=m.plc;
 check(arr(plc.variables,512,v=>obj(v)&&txt(v.address,32)&&txt(v.name,60)&&(num(v.initial)||typeof v.initial==='boolean')),'variáveis PLC');
 check(arr(plc.networks,200,n=>obj(n)&&id(n.id)&&txt(n.name,60)&&arr(n.branches,30,b=>arr(b,60,c=>obj(c)&&id(c.id)&&txt(c.type,16)&&txt(c.address,32)&&(c.value===undefined||op(c.value))))&&obj(n.action)&&txt(n.action.type,16)&&txt(n.action.address,32)&&(n.action.preset===undefined||num(n.action.preset))&&(n.action.reset===undefined||txt(n.action.reset,32))&&(n.action.source===undefined||op(n.action.source))&&(n.action.value===undefined||op(n.action.value))),'redes PLC');
 check(plc.st===undefined||txt(plc.st,12000),'texto ST');
 check(plc.steps===undefined||arr(plc.steps,100,s=>obj(s)&&id(s.id)&&txt(s.name,60)&&txt(s.output,32)&&txt(s.condition,32)&&txt(s.next)),'etapas SFC');

 const circuit=m.electrical.analysis;
 if(circuit!==undefined){
  check(obj(circuit)&&['DC','AC'].includes(circuit.mode)&&num(circuit.frequency)&&arr(circuit.nodes,60,n=>txt(n,20))&&txt(circuit.probeA,20)&&txt(circuit.probeB,20)&&txt(circuit.probeElement)&&(circuit.interlocks===undefined||arr(circuit.interlocks,20,g=>arr(g,20,x=>txt(x,32))))&&arr(circuit.elements,160,e=>obj(e)&&id(e.id)&&txt(e.type,20)&&txt(e.name,40)&&[e.a,e.b,e.c,e.d].every(n=>txt(n,20))&&[e.value,e.phase,e.resistance,e.ratio,e.baseHz,e.limit].every(num)&&typeof e.closed==='boolean'&&txt(e.control,32)),'circuito quantitativo');
 }
 if(plc.graphs!==undefined){check(obj(plc.graphs)&&Object.keys(plc.graphs).every(k=>['LD_GRAPH','FBD_GRAPH'].includes(k)),'grafos PLC');
  for(const g of Object.values(plc.graphs))check(obj(g)&&arr(g.nodes,200,n=>obj(n)&&id(n.id)&&txt(n.type,20)&&txt(n.label,60)&&num(n.x)&&num(n.y)&&txt(n.address,32)&&op(n.value)&&txt(n.operator,16)&&txt(n.ref,32)&&num(n.preset)&&txt(n.reset,32))&&arr(g.links,500,l=>obj(l)&&id(l.id)&&id(l.from)&&id(l.to)&&num(l.port)),'grafo PLC');
 }
 check(plc.functions===undefined||arr(plc.functions,50,f=>obj(f)&&txt(f.name,32)&&txt(f.expression,1000)),'funções PLC');
 check(plc.watch===undefined||arr(plc.watch,50,x=>txt(x,32)),'Watch Table');
 if(plc.grafcet!==undefined)check(obj(plc.grafcet)&&arr(plc.grafcet.steps,100,s=>obj(s)&&id(s.id)&&txt(s.name,60)&&typeof s.initial==='boolean'&&num(s.x)&&num(s.y)&&arr(s.outputs,20,a=>txt(a,32)))&&arr(plc.grafcet.transitions,200,t=>obj(t)&&id(t.id)&&txt(t.name,60)&&arr(t.from,30,id)&&arr(t.to,30,id)&&txt(t.condition,1000)&&num(t.delay)),'GRAFCET');
 if(m.pneumatic!==undefined)check(obj(m.pneumatic)&&typeof m.pneumatic.enabled==='boolean'&&[m.pneumatic.pressure,m.pneumatic.bore,m.pneumatic.rod,m.pneumatic.stroke,m.pneumatic.flow,m.pneumatic.load,m.pneumatic.responseMs].every(num)&&txt(m.pneumatic.valve,20)&&[m.pneumatic.extend,m.pneumatic.retract,m.pneumatic.extendLimit,m.pneumatic.retractLimit,m.pneumatic.pressureInput].every(a=>txt(a,32)),'sistema pneumático');
 if(m.integration!==undefined)check(obj(m.integration)&&arr(m.integration.links,200,l=>obj(l)&&id(l.id)&&id(l.componentId)&&txt(l.address,32)&&['input','output'].includes(l.direction)&&['contact','energized'].includes(l.signal)&&['control','power'].includes(l.kind)),'pontes esquema/PLC');
 const a=m.assembly,c=a.cabinet;
 check(c===null||(obj(c)&&[c.width,c.height,c.depth].every(x=>num(x)&&x>=100&&x<=2500)),'dimensões do quadro');
 check(arr(a.rails,100,r=>obj(r)&&id(r.id)&&num(r.x)&&num(r.y)&&num(r.width)),'calhas');
 check(arr(a.components,300,c=>obj(c)&&id(c.id)&&txt(c.ref,20)&&txt(c.label,40)&&id(c.railId)&&[c.x,c.y,c.width,c.height,c.depth].every(num)),'componentes do quadro');
 check(arr(a.connections,600,w=>obj(w)&&id(w.id)&&id(w.a)&&id(w.b)&&txt(w.ta,20)&&txt(w.tb,20)&&['red','blue','green'].includes(w.color)),'cabos do quadro');
 check(arr(m.simulation.equipment,200,x=>obj(x)&&id(x.id)&&txt(x.type,20)&&txt(x.name,80)&&txt(x.source)&&['above','below'].includes(x.mode)&&[x.threshold,x.rate,x.initial].every(num)),'equipamentos de simulação');
 check(arr(m.io.mappings,300,x=>obj(x)&&id(x.id)&&id(x.equipmentId)&&txt(x.address,32)),'mapa de E/S');
}
