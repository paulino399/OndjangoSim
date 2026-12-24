// ONDJANGO NIVEL11 REALISTA V2
import {byId} from './catalog.js';
import {behavioral} from './behavior.js';
import {geom,bounds,pinWorld,clampPos,groupPins,waveValue} from './physical.js';
export const W=185,H=190,STAGE_W=1200,STAGE_H=690;
export const colors=['#ef696b','#599df8','#f2ca63','#57d7a1','#b898fa','#a8b7c8','#242c32','#f0853c'];
export const end=(id,pin)=>id+':'+pin;
export const clone=x=>JSON.parse(JSON.stringify(x));
export const makeId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
export function component(type,id,x,y,props={}){const d=byId(type);if(!d?.model)throw Error('Componente sem modelo de simulação.');return {id,type,x,y,angle:0,props:{...d.defaults,...props}};}
export function pinPoint(c,p){return pinWorld(c,p);}
export function normalize(raw){
 if(!raw||raw.schema!=='ondjango-electronics-v1'||!Array.isArray(raw.components)||!Array.isArray(raw.wires))throw Error('Formato de circuito inválido.');
 if(raw.components.length>60||raw.wires.length>200)throw Error('Circuito demasiado grande (máx. 60 componentes e 200 ligações).');
 const seen=new Set(),components=raw.components.map(c=>{if(typeof c.id!=='string'||!/^[-a-zA-Z0-9_]{1,60}$/.test(c.id)||seen.has(c.id))throw Error('Identificador de componente inválido.');seen.add(c.id);const r=component(c.type,c.id,Number(c.x)||14,Number(c.y)||35);r.angle=[0,90,180,270].includes(c.angle)?c.angle:0;Object.assign(r,clampPos(r,r.x,r.y,STAGE_W,STAGE_H));for(const k of Object.keys(r.props)){const v=c.props?.[k];if(typeof r.props[k]==='boolean'){if(typeof v==='boolean')r.props[k]=v;}else if(k==='color'){if(['red','green','blue','yellow','white','amber'].includes(v))r.props[k]=v;}else if(k==='waveform'){if(['sine','square','triangle'].includes(v))r.props[k]=v;}else if(Number.isFinite(v))r.props[k]=(k==='offset'||k==='triggerLevel'||k.startsWith('shift'))?Math.max(-24,Math.min(24,v)):Math.max(0,Math.min(1e7,v));}return r;});
 const ports=new Set(components.flatMap(c=>byId(c.type).pins.map(p=>end(c.id,p))));
 const wires=[],ws=new Set();for(const w of raw.wires){if(!ports.has(w.a)||!ports.has(w.b)||w.a===w.b)throw Error('Ligação inválida.');let key=[w.a,w.b].sort().join('|');if(ws.has(key))continue;ws.add(key);wires.push({a:w.a,b:w.b,color:colors.includes(w.color)?w.color:colors[0],...(w.kind==='mount'?{kind:'mount'}:{}),...(Array.isArray(w.bends)?{bends:w.bends.slice(0,12).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(([x,y])=>[Math.max(0,Math.min(STAGE_W,x)),Math.max(0,Math.min(STAGE_H,y))])}:{})});}
 return {schema:raw.schema,uid:typeof raw.uid==='string'&&/^[a-z0-9-]{1,60}$/.test(raw.uid)?raw.uid:makeId(),title:String(raw.title||'Circuito').slice(0,100),project:typeof raw.project==='string'?raw.project:'',mode:raw.mode==='practice'?'practice':'demo',components,wires,code:String(raw.code||'').slice(0,20000)};
}
export function empty(title='Circuito sem título'){return {schema:'ondjango-electronics-v1',uid:makeId(),title,project:'',mode:'demo',components:[],wires:[],code:'void setup() {\n}\n\nvoid loop() {\n  delay(1000);\n}\n'};}
function gaussian(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(A[i][i])<1e-14)continue;for(let j=i+1;j<n;j++){const f=A[j][i]/A[i][i];if(Math.abs(f)<1e-18)continue;for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i];}}
 const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let d=b[i];for(let j=i+1;j<n;j++)d-=A[i][j]*x[j];x[i]=Math.abs(A[i][i])>1e-14?d/A[i][i]:0;}return x;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function solve(circuit,outputs={},texts={},time=0,state=null,dt=.01){
 const nodes=new Map();for(const c of circuit.components)for(const p of byId(c.type).pins)nodes.set(end(c.id,p),end(c.id,p));
 const find=k=>{let v=nodes.get(k);if(v===undefined)return null;while(v!==nodes.get(v))v=nodes.get(v);return v;};const unite=(a,b)=>{a=find(a);b=find(b);if(a!==null&&b!==null&&a!==b)nodes.set(a,b);};
 circuit.wires.forEach(w=>unite(w.a,w.b));
 for(const c of circuit.components){const d=byId(c.type);if(d.model==='board')for(const grp of groupPins(d.pins))grp.slice(1).forEach(p=>unite(end(c.id,grp[0]),end(c.id,p)));if(d.kind==='hbridge')for(const q of ['GND2','GND3','GND4'])unite(end(c.id,'GND1'),end(c.id,q));if(d.model==='mcu'){const groups=c.type.startsWith('microbit')?[['D0','A0']]:['uno','n11-uno','n11-nano'].includes(c.type)?[['GND','GND2','GND3'],['SDA','A4'],['SCL','A5']]:[['GND','GND2','GND3','GND4'],['3V3','3V3B','3V3C']];for(const g of groups)g.slice(1).forEach(p=>unite(end(c.id,g[0]),end(c.id,p)));}}
 const roots=[...new Set([...nodes.keys()].map(find))],ix=new Map(roots.map((x,i)=>[x,i])),n=roots.length;
 const edges=[];const nonlinear=[];const relayParts=[];const controlled=[];const warnings=[];
 const pin=(c,p)=>end(c.id,p),edge=(c,a,b,r,v=0,label='')=>edges.push({id:c.id,a:pin(c,a),b:pin(c,b),r:Math.max(.05,r),v,label});
 for(const c of circuit.components){const d=byId(c.type),p=c.props;switch(d.model){
 case 'source':edge(c,'+','−',.5,clamp(p.volts,0,12),'fonte');break;
 case 'generator':edge(c,'+','−',50,clamp(waveValue(p,time),-24,24),'fonte');break;
 case 'capacitor':{const [a,b]=d.pins;const cap=clamp(p.uf,.000001,100000)*1e-6;if(state)edge(c,a,b,dt/cap+clamp(p.esr??0,0,1e4),state[c.id]?.v||0,'capacitor');else edge(c,a,b,1e10);break;}
 case 'inductor':{const L=clamp(p.mh,.001,100000)*.001;const r=L/dt;edge(c,'1','2',state?r+1:1,state?-r*(state[c.id]?.i||0):0,'inductor');break;}
 case 'speaker':edge(c,'+','−',clamp(p.ohms,4,10000));break;
 case 'buzzer':edge(c,'+','−',p.activeBuzzer?500:10000);break;
 case 'rgb':for(const [ch,v] of [['R',1.9],['G',2.2],['B',2.8]])nonlinear.push({id:c.id,a:pin(c,ch),b:pin(c,'K'),r:20,v,on:false,label:ch});break;
 case 'zener':nonlinear.push({id:c.id,a:pin(c,'A'),b:pin(c,'K'),r:5,v:clamp(p.vf,.2,4),on:false,label:'zener'});nonlinear.push({id:c.id,a:pin(c,'K'),b:pin(c,'A'),r:10,v:clamp(p.breakdown,1,18),on:false,label:'zener'});break;
 case 'npn':nonlinear.push({id:c.id,a:pin(c,'B'),b:pin(c,'E'),r:120,v:.7,on:false,label:'base'});controlled.push({c,kind:'npn',v:0});break;
 case 'opamp':edge(c,'IN+','IN−',1e7);edge(c,'V+','V−',10000);controlled.push({c,kind:'opamp',v:0});break;
 case 'regulator':edge(c,'IN','GND',10000);controlled.push({c,kind:'regulator',v:0});break;
 case 'timer555':edge(c,'VCC','GND',5000);edge(c,'TRIG','GND',1e8);edge(c,'THR','GND',1e8);edge(c,'RESET','GND',1e8);controlled.push({c,kind:'timer555',v:0,on:!!state?.[c.id]?.on});break;
 case 'behavior':{
  const k=d.kind;if(d.pins.includes('VCC')){const g=k==='hbridge'?'GND1':'GND';edge(c,'VCC',g,k==='pixels'?300:10000);for(const q of d.pins.filter(x=>x!==g&&x!=='VCC'&&!x.startsWith('GND')))edge(c,q,g,1e8);}
  if(k==='n11seven')for(const q of 'ABCDEFG')nonlinear.push({id:c.id,a:pin(c,q),b:pin(c,'K'),r:30,v:1.6,on:false,label:q});
  if(k==='sevenseg')for(let i=1;i<=4;i++)for(const q of ['A','B','C','D','E','F','G','DP'])nonlinear.push({id:c.id,a:pin(c,q),b:pin(c,'DIG'+i),r:120,v:1.6,on:false,label:q});
  controlled.push({c,kind:'behavior',v:0,def:{outputs:[],contacts:[],meta:{},mem:{}}});break;}
 case 'analogSensor':edge(c,'VCC','GND',10000);controlled.push({c,kind:'sensor',v:0,supply:0});break;
 case 'variableResistor':edge(c,'1','2',Math.max(1,c.type==='flex'?p.ohms*(1+clamp(p.sensorLevel,0,100)/25):p.ohms/(1+clamp(p.sensorLevel,0,100)/10)));break;
 case 'photodiode':edge(c,'K','A',1000000/(1+clamp(p.light,0,100)*100));break;
 case 'lamp':edge(c,'+','−',clamp(p.ohms,1,1e6));break;
 case 'meter':case 'oscilloscope':edge(c,'+','−',1e7);break;
 case 'scope4':for(let i=1;i<=4;i++)edge(c,'CH'+i,'GND',1e6);break;
 case 'resistor':edge(c,'1','2',clamp(p.ohms,.1,1e7));break;
 case 'ldr':edge(c,'1','2',Math.max(100,100000*Math.pow(.003,clamp(p.light,0,100)/100)));break;
 case 'pot':edge(c,'1','W',Math.max(.1,p.ohms*clamp(p.position,0,100)/100));edge(c,'W','2',Math.max(.1,p.ohms*(1-clamp(p.position,0,100)/100)));break;
 case 'switch':edge(c,'1','2',p.closed?.1:1e10);break;
 case 'led':case 'diode':nonlinear.push({id:c.id,a:pin(c,'A'),b:pin(c,'K'),r:d.model==='led'?20:5,v:clamp(p.vf,.2,4),on:false,label:d.model});break;
 case 'motor':edge(c,'+','−',clamp(p.ohms,1,1e6));break;
 case 'mcu':{let pw=['uno','n11-uno','n11-nano'].includes(c.type)?'5V':'3V3',v=['uno','n11-uno','n11-nano'].includes(c.type)?5:3.3;edge(c,pw,'GND',1,v,'fonte');if(['uno','n11-uno','n11-nano'].includes(c.type))edge(c,'3V3','GND',2,3.3,'fonte');for(const q of d.pins.filter(x=>/^D\d+$/.test(x))){let out=outputs[c.id]?.[q];if(typeof out==='number')edge(c,q,'GND',45,v*clamp(out,0,1),'GPIO');}break;}
 case 'relay':edge(c,'VCC','GND',160);relayParts.push({c,on:false});break;
 case 'display':edge(c,'VCC','GND',1000);break;
 case 'lcd-parallel':edge(c,'VDD','VSS',1000);edge(c,'A','K',150);edge(c,'VO','VSS',100000);break;
 }}
 let result=[],converged=false,all=[];
 const volt=k=>result[ix.get(find(k))]??0;
 for(let iteration=0;iteration<30;iteration++){
  const A=Array.from({length:n},()=>Array(n).fill(0)),b=Array(n).fill(0);
  for(let i=0;i<n;i++)A[i][i]+=1e-8;
  all=[...edges,...nonlinear.filter(d=>d.on),...relayParts.map(({c,on})=>({id:c.id,a:pin(c,'COM'),b:pin(c,on?'NO':'NC'),r:.1,v:0,label:'contacto'})),
  ...controlled.flatMap(o=>{const c=o.c;const e=(a,b,r,v=0)=>({id:c.id,a:pin(c,a),b:pin(c,b),r,v,label:'controlled'});
   if(o.kind==='behavior')return [...o.def.outputs.map(x=>e(x.pin,x.ref,x.r,x.value)),...o.def.contacts.map(x=>e(x.a,x.b,x.r,x.v))];
   if(o.kind==='sensor')return c.type==='gas'?[e('AO','GND',100,o.v),e('DO','GND',100,c.props.sensorLevel>=50?o.supply:0)]:[e('OUT','GND',100,o.v)];
   if(o.kind==='npn')return [e('C','E',o.on?10:1e9)];
   if(o.kind==='timer555')return [e('OUT','GND',15,o.v),e('DIS','GND',o.on?1e9:15)];
   return [e('OUT',o.kind==='opamp'?'V−':'GND',o.kind==='opamp'?5:1,o.v)];
  })];
  for(const e of all){const i=ix.get(find(e.a)),j=ix.get(find(e.b));if(i===j)continue;const g=1/e.r;A[i][i]+=g;A[j][j]+=g;A[i][j]-=g;A[j][i]-=g;b[i]+=e.v*g;b[j]-=e.v*g;}
  // Reference each connected electrical network at a known source/MCU negative (or first node).
  const graph=Array.from({length:n},()=>[]);for(const e of all){let i=ix.get(find(e.a)),j=ix.get(find(e.b));graph[i]?.push(j);graph[j]?.push(i);}
  const marked=new Set();const connected=(i,set)=>{if(set.has(i))return;set.add(i);for(const j of graph[i]||[])connected(j,set);};for(let i=0;i<n;i++){if(marked.has(i))continue;const set=new Set();connected(i,set);set.forEach(j=>marked.add(j));const source=edges.find(e=>e.label==='fonte'&&set.has(ix.get(find(e.b))));let g=source?ix.get(find(source.b)):i;A[g][g]+=1e6;}
  result=gaussian(A,b);let changed=false;
  for(const d of nonlinear){const f=volt(d.a)-volt(d.b);const next=d.on?f>=d.v-1e-5:f>d.v+1e-5;if(next!==d.on){d.on=next;changed=true;}}
  for(const r of relayParts){const {c}=r,pow=volt(pin(c,'VCC'))-volt(pin(c,'GND')),signal=volt(pin(c,'IN'))-volt(pin(c,'GND'));const next=pow>=3.5&&signal>=2;if(next!==r.on){r.on=next;changed=true;}}
  for(const o of controlled){const c=o.c,P=k=>volt(pin(c,k));let v=o.v,on=o.on;
   if(o.kind==='behavior'){const next=behavioral(c,P,state?.[c.id]?.behavior||{},dt,circuit);const sig=v=>JSON.stringify([v.outputs.map(x=>[x.pin,x.ref,Math.round(x.value*10000),x.r]),v.contacts.map(x=>[x.a,x.b,Math.round(x.r*100),Math.round(x.v*10000)])]);if(sig(next)!==sig(o.def))changed=true;o.def=next;continue;}
   if(o.kind==='sensor'){const supply=Math.max(0,P('VCC')-P('GND'));o.supply=supply;v=supply*clamp(c.props.sensorLevel,0,100)/100;}
   if(o.kind==='npn')on=P('B')-P('E')>.65;
   if(o.kind==='opamp'){const supply=Math.max(0,P('V+')-P('V−'));v=clamp((P('IN+')-P('IN−'))*clamp(c.props.gain,1,1000),0,supply);}
   if(o.kind==='regulator')v=clamp(P('IN')-P('GND')-1,0,c.props.volts);
   if(o.kind==='timer555'){const supply=P('VCC')-P('GND');if(supply<2||P('RESET')-P('GND')<.7)on=false;else if(P('THR')-P('GND')>2*supply/3)on=false;else if(P('TRIG')-P('GND')<supply/3)on=true;v=on?supply:0;}
   if(Math.abs(v-o.v)>.0001||on!==o.on){o.v=v;o.on=on;changed=true;}
  }
  if(!changed){converged=true;break;}
 }
 const values={};for(const c of circuit.components){const d=byId(c.type),pins=Object.fromEntries(d.pins.map(p=>[p,volt(pin(c,p))]));const current=all.filter(e=>e.id===c.id).map(e=>(volt(e.a)-volt(e.b)-e.v)/e.r);const mA=Math.max(0,...current.map(x=>Math.abs(x*1000)));
 const channels=d.model==='rgb'?Object.fromEntries(['R','G','B'].map(ch=>[ch,Math.max(0,...all.filter(e=>e.id===c.id&&e.label===ch).map(e=>Math.abs((volt(e.a)-volt(e.b)-e.v)/e.r)*1000))])):null;
 const behavior=d.model==='behavior'?controlled.find(o=>o.c.id===c.id)?.def:null;
 const active=d.model==='behavior'?!!behavior?.meta.active:d.model==='rgb'?Object.values(channels).some(v=>v>.2):d.model==='led'?mA>.2:d.model==='relay'?relayParts.find(r=>r.c.id===c.id)?.on:['lamp','motor','speaker','buzzer'].includes(d.model)?Math.abs(pins['+']-pins['−'])>.1:d.model==='timer555'?!!controlled.find(o=>o.c.id===c.id)?.on:false;
 let text='';if(d.model==='display'){const mc=circuit.components.find(q=>byId(q.type).model==='mcu'&&find(pin(q,['uno','n11-uno','n11-nano'].includes(q.type)?'SDA':'D2'))===find(pin(c,'SDA'))&&find(pin(q,['uno','n11-uno','n11-nano'].includes(q.type)?'SCL':'D1'))===find(pin(c,'SCL'))&&find(pin(q,'GND'))===find(pin(c,'GND')));if(mc&&pins.VCC-pins.GND>2.8)text=texts[mc.id]?.lcd||'';}if(d.model==='lcd-parallel'){
  const pc=circuit.components.find(q=>{const t=texts[q.id];if(byId(q.type).model!=='mcu'||!t?.lcdPins||t.lcdSize?.[0]!==d.cols||t.lcdSize?.[1]!==d.rows)return false;
   return ['RS','E','D4','D5','D6','D7'].every((p,i)=>find(pin(c,p))===find(pin(q,t.lcdPins[i])))&&find(pin(c,'VSS'))===find(pin(q,'GND'))&&find(pin(c,'RW'))===find(pin(q,'GND'));
  });
  if(pc&&pins.VDD-pins.VSS>3.0)text=texts[pc.id].lcd||'';
 }
 if(c.type==='esp-oled'||c.type.startsWith('microbit'))text=texts[c.id]?.oled||'';
 values[c.id]={pins,mA,active,text,...(channels?{channels}:{}),...(d.model==='lcd-parallel'?{contrast:clamp(1-(pins.VO-pins.VSS)/3,0,1),backlight:pins.A-pins.K>1.8}:{})};
 if(behavior){values[c.id].behavior=behavior.meta;values[c.id].text=behavior.meta.text||'';
 if(d.kind==='pixels'&&behavior.meta.active){let colors=null;for(const m of circuit.components.filter(x=>byId(x.type).model==='mcu'))for(const [p,arr] of Object.entries(texts[m.id]?.pixels||{}))if(find(pin(c,'DIN'))===find(pin(m,p))&&find(pin(c,'GND'))===find(pin(m,'GND')))colors=arr;if(colors)values[c.id].behavior.colors=clone(colors);}
 if(state)state[c.id]={behavior:behavior.mem};}
 if(state&&d.model==='capacitor'){const e=all.find(e=>e.id===c.id&&e.label==='capacitor');const i=e?(volt(e.a)-volt(e.b)-e.v)/e.r:0;state[c.id]={v:pins[d.pins[0]]-pins[d.pins[1]]-i*clamp(c.props.esr??0,0,1e4)};}
 if(state&&d.model==='inductor'){let e=all.find(e=>e.id===c.id&&e.label==='inductor');state[c.id]={i:e?(volt(e.a)-volt(e.b)-e.v)/e.r:0};}
 if(state&&d.model==='timer555')state[c.id]={on:active};
 if(d.polarized&&pins['+']-pins['−']<-.2)warnings.push(c.id+': condensador polarizado em inversão.');
 if(d.model==='capacitor'&&Math.abs(pins[d.pins[0]]-pins[d.pins[1]])>(c.props.ratedV??50))warnings.push(c.id+': tensão nominal do condensador ultrapassada.');
 if(d.model==='rgb'&&mA>25)warnings.push(c.id+': corrente elevada no canal RGB.');
 if(d.model==='led'&&mA>25)warnings.push(c.id+': corrente elevada no LED virtual.');
 if((d.model==='source'||d.model==='generator'||d.model==='mcu')&&mA>150)warnings.push(c.id+': possível sobrecarga ou curto-circuito na fonte virtual.');
 }
 if(!converged)warnings.push('O circuito não convergiu; resultados apenas indicativos.');
 return {values,warnings,converged,voltage:(a,b)=>volt(a)-volt(b),same:(a,b)=>find(a)!==null&&find(a)===find(b)};
}
// A compact interpreter of intentionally supported Arduino-like statements. Never evaluates JS or C++.
const COMMAND=/^(pinMode|digitalWrite|analogWrite|pixelWrite|servoWrite|tone|noTone|delay|Serial\.begin|Serial\.println|lcd\.(?:print|begin|setCursor|clear)|display\.println)\s*\((.*)\)\s*$/;
export function compile(code,board){
 if(!board)throw Error('Adicione uma placa programável à bancada.');
 const stripped=code.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').trim();
 const aliases={};let source=stripped.replace(/^\s*#include\s*[<"]LiquidCrystal\.h[>"]\s*$/gm,'').replace(/(?:const\s+)?int\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/g,(_,name,v)=>{aliases[name]=v;return '';});
 let lcdPins=null;
 source=source.replace(/LiquidCrystal\s+lcd\s*\(([^)]*)\)\s*;/g,(_,args)=>{
  if(lcdPins)throw Error('Uma instância LCD paralela por programa.');
  lcdPins=args.split(',').map(p=>{p=p.trim();p=aliases[p]??p;return /^\d+$/.test(p)?'D'+p:p;});
  if(lcdPins.length!==6||new Set(lcdPins).size!==6||lcdPins.some(p=>!byId(board.type).pins.includes(p)||!/^D\d+$/.test(p)))throw Error('LiquidCrystal lcd(rs, e, d4, d5, d6, d7) requer seis GPIO distintos.');
  return '';
 });
 const blocks={};let remaining=source.replace(/void\s+(setup|loop)\s*\(\s*\)\s*\{([^{}]*)\}/g,(_,name,body)=>{if(name in blocks)throw Error('Bloco '+name+' duplicado.');blocks[name]=body;return '';}).trim();
 if(remaining||!('loop'in blocks))throw Error('Use void setup() e void loop(), constantes inteiras e comandos suportados.');
 const valid=byId(board.type).pins, modes={};
 function parse(body){return body.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{if(/^if\s*\(/.test(s)){const cond=/^if\s*\((.+)\)\s+((?:tone|noTone|digitalWrite|analogWrite)\s*\(.*\))$/.exec(s);if(!cond)throw Error('Use if (digitalRead(pino) == HIGH) comando; sem chavetas.');const conditions=cond[1].split('&&').map(part=>{const x=/^\s*digitalRead\(\s*(D?\d+|[A-Za-z_]\w*)\s*\)\s*==\s*(HIGH|LOW)\s*$/.exec(part);if(!x)throw Error('Condição digital não suportada.');let pin=aliases[x[1]]??x[1];if(/^\d+$/.test(pin))pin='D'+pin;if(!valid.includes(pin)||modes[pin]!=='INPUT')throw Error('Configure '+pin+' como INPUT.');return {pin,value:x[2]==='HIGH'?1:0};});return {op:'conditional',conditions,instruction:parse(cond[2])[0]};}
 const m=COMMAND.exec(s);if(!m)throw Error('Comando não suportado: '+s.slice(0,80));const [,op,rawArg]=m;const arg=rawArg.replace(/\b[A-Za-z_]\w*\b/g,k=>rawArg.trim().startsWith('"')?k:(aliases[k]??k));if(op==='Serial.println'){const pulse=/^pulseIn\s*\(\s*(D?\d+)\s*,\s*HIGH\s*\)$/.exec(arg.trim());if(pulse){let pin=pulse[1];if(/^\d+$/.test(pin))pin='D'+pin;if(!valid.includes(pin))throw Error('Entrada de pulso inválida.');return {op:'serialPulse',pin};}const read=/^(digitalRead|analogRead)\s*\(\s*(D?\d+|A0)\s*\)$/.exec(arg.trim());if(read){let pin=read[2];if(/^\d+$/.test(pin))pin='D'+pin;if(!valid.includes(pin)||(read[1]==='analogRead'&&pin!=='A0'))throw Error('Entrada inválida: '+pin);return {op:'serialRead',pin,analog:read[1]==='analogRead'};}}
 if(op==='lcd.begin'||op==='lcd.setCursor'){const a=arg.split(',').map(x=>Number(x.trim()));if(!lcdPins||a.length!==2||a.some(n=>!Number.isInteger(n)||n<0)||op==='lcd.begin'&&!([16,20].includes(a[0])&&[2,4].includes(a[1]))||op==='lcd.setCursor'&&(a[0]>19||a[1]>3))throw Error('Parâmetros LCD inválidos.');return {op,value:a};}
 if(op==='lcd.clear'){if(!lcdPins||arg.trim())throw Error('lcd.clear() requer LiquidCrystal.');return {op};}
 if(['Serial.println','lcd.print','display.println'].includes(op)){let a;try{a=JSON.parse(arg);}catch{throw Error(op+' espera texto entre aspas.');}if(typeof a!=='string')throw Error('Texto inválido.');return {op,value:a.slice(0,120)};}
 if(op==='delay'||op==='Serial.begin'){if(!/^\d+$/.test(arg.trim()))throw Error('Valor numérico necessário: '+s);return {op,value:clamp(Number(arg),op==='delay'?20:1,60000)};}
 let [pin,v,...extra]=arg.split(',').map(x=>x.trim());if(/^\d+$/.test(pin))pin='D'+pin;if(!valid.includes(pin)||!/^D\d+$/.test(pin))throw Error('GPIO inválido nesta placa: '+pin);
 if(op==='pixelWrite'){const nums=[v,...extra].map(Number);if(nums.length!==4||nums.some(x=>!Number.isInteger(x))||nums[0]<0||nums[0]>63||nums.slice(1).some(x=>x<0||x>255))throw Error('pixelWrite(pino, índice 0–63, R, G, B)');return {op,pin,value:nums};}
 if(op==='servoWrite'){const a=Number(v);if(extra.length||!Number.isFinite(a)||a<0||a>180)throw Error('servoWrite(pino, ângulo 0–180)');return {op,pin,value:a};}
 if(op==='tone'){const f=Number(v),duration=extra.length?Number(extra[0]):0;if(extra.length>1||!/^[0-9]+$/.test(v||'')||!Number.isFinite(f)||f<20||f>20000||!Number.isFinite(duration)||duration<0||duration>60000)throw Error('tone(pino, frequência 20–20000 Hz[, duração ms])');return {op,pin,value:f,duration};}
 if(op==='noTone'){if(v!==undefined||extra.length)throw Error('noTone(pino)');return {op,pin};}
 if(extra.length)throw Error('Número de argumentos inválido.');
 if(op==='pinMode'){if(!['OUTPUT','INPUT'].includes(v))throw Error('Modo esperado: OUTPUT ou INPUT.');modes[pin]=v;return {op,pin,value:v};}
 if(modes[pin]!=='OUTPUT')throw Error('Configure '+pin+' como OUTPUT em pinMode antes de escrever.');
 if(op==='digitalWrite'){if(['HIGH','LOW'].includes(v))return {op,pin,value:v==='HIGH'?1:0};const r=/^digitalRead\s*\(\s*(D?\d+)\s*\)$/.exec(v);if(r){let input=r[1];if(/^\d+$/.test(input))input='D'+input;if(!valid.includes(input)||modes[input]!=='INPUT')throw Error('Configure '+input+' como INPUT.');return {op:'digitalCopy',pin,input};}const a=/^analogRead\s*\(\s*A0\s*\)\s*([<>])\s*(\d+)\s*\?\s*HIGH\s*:\s*LOW$/.exec(v);if(a&&Number(a[2])<=1023&&valid.includes('A0'))return {op:'analogThreshold',pin,threshold:Number(a[2]),compare:a[1]};throw Error('Use HIGH, LOW, digitalRead(Dx) ou analogRead(A0) > limite ? HIGH : LOW.');}
 if(!/^\d+$/.test(v)||Number(v)>255)throw Error('PWM deve estar entre 0 e 255.');return {op,pin,value:Number(v)/255};
 });}return {setup:parse(blocks.setup||''),loop:parse(blocks.loop),lcdPins};
}
export function runtime(compiled,boardId,log,read=()=>0){const out={},texts={},tones={},program=[...compiled.setup],loop=compiled.loop;let lcdGrid=[],lcdSize=null,lcdCursor=[0,0];let phase='setup',index=0,wait=0,halt=false,elapsed=0;
 function step(ms){if(halt)return;elapsed+=ms;for(const [p,t] of Object.entries(tones))if(t.end&&elapsed>=t.end)delete tones[p];wait-=ms;let budget=100;while(wait<=0&&budget--){let p=phase==='setup'?program:loop;if(index>=p.length){if(phase==='setup'){phase='loop';index=0;continue;}index=0;if(!loop.length||!loop.some(x=>x.op==='delay')){wait=100;break;}}let ins=(phase==='setup'?program:loop)[index++];if(!ins)continue;if(ins.op==='conditional'){if(!ins.conditions.every(c=>Number(!!read(c.pin,false))===c.value))continue;ins=ins.instruction;}const {op,pin,value}=ins;if(op==='pixelWrite'){const [index,r,g,b]=value;((texts[boardId]??={}).pixels??={})[pin]??={};texts[boardId].pixels[pin][index]=[r,g,b];(out[boardId]??={})[pin]=1;}
 else if(op==='servoWrite'){(out[boardId]??={})[pin]=value/180;}
 else if(op==='tone'){tones[pin]={boardId,pin,frequency:value,end:ins.duration?elapsed+ins.duration:0};(out[boardId]??={})[pin]=.5;}
 else if(op==='noTone'){delete tones[pin];(out[boardId]??={})[pin]=0;}
 else if(op==='digitalWrite'||op==='analogWrite'){delete tones[pin];(out[boardId]??={})[pin]=value;}else if(op==='digitalCopy')(out[boardId]??={})[pin]=read(ins.input,false)?1:0;else if(op==='analogThreshold')(out[boardId]??={})[pin]=(ins.compare==='<'?read('A0',true)<ins.threshold:read('A0',true)>ins.threshold)?1:0;else if(op==='serialPulse')log(String(read(pin,'pulse')));else if(op==='serialRead')log(String(read(pin,ins.analog)));else if(op==='delay')wait+=value;else if(op==='Serial.println')log(value);else if(op==='lcd.begin'){lcdSize=value;lcdGrid=Array.from({length:value[1]},()=>Array(value[0]).fill(' '));lcdCursor=[0,0];Object.assign(texts[boardId]??={},{lcdPins:compiled.lcdPins,lcdSize,lcd:lcdGrid.map(r=>r.join('')).join('\n')});}
 else if(op==='lcd.clear'&&lcdSize){lcdGrid.forEach(r=>r.fill(' '));lcdCursor=[0,0];texts[boardId].lcd=lcdGrid.map(r=>r.join('')).join('\n');}
 else if(op==='lcd.setCursor'&&lcdSize)lcdCursor=[Math.min(lcdSize[0]-1,value[0]),Math.min(lcdSize[1]-1,value[1])];
 else if(op==='lcd.print'&&lcdSize){for(const char of value){const [x,y]=lcdCursor;if(y>=lcdSize[1])break;lcdGrid[y][x]=char;if(++lcdCursor[0]>=lcdSize[0]){lcdCursor[0]=0;lcdCursor[1]++;}}texts[boardId].lcd=lcdGrid.map(r=>r.join('')).join('\n');}
 else if(op==='lcd.print'||op==='display.println')(texts[boardId]??={})[op==='lcd.print'?'lcd':'oled']=value;}if(budget<=0){halt=true;log('Execução pausada: limite de instruções.');}}return {out,texts,tones,step,get elapsed(){return elapsed},stop:()=>{halt=true;}};}

/** Time-domain backward-Euler integration. The UI uses a bounded 10 ms substep.
 * High-frequency waveform visualization/audio is evaluated separately. */
export function transient(circuit,outputs={},texts={},state={},start=0,duration=.1,step=.01,onSample=null){
 const count=Math.max(1,Math.min(5000,Math.ceil(duration/step))),dt=duration/count||step;
 let result;
 for(let i=1;i<=count;i++){result=solve(circuit,outputs,texts,start+i*dt,state,dt);onSample?.(result,start+i*dt);}
 return result;
}
