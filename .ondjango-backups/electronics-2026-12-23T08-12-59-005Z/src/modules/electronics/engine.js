import {byId} from './catalog.js';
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
 const seen=new Set(),components=raw.components.map(c=>{if(typeof c.id!=='string'||!/^[-a-zA-Z0-9_]{1,60}$/.test(c.id)||seen.has(c.id))throw Error('Identificador de componente inválido.');seen.add(c.id);const r=component(c.type,c.id,Number(c.x)||14,Number(c.y)||35);r.angle=[0,90,180,270].includes(c.angle)?c.angle:0;Object.assign(r,clampPos(r,r.x,r.y,STAGE_W,STAGE_H));for(const k of Object.keys(r.props)){const v=c.props?.[k];if(typeof r.props[k]==='boolean'){if(typeof v==='boolean')r.props[k]=v;}else if(k==='waveform'){if(['sine','square','triangle'].includes(v))r.props[k]=v;}else if(Number.isFinite(v))r.props[k]=k==='offset'?Math.max(-12,Math.min(12,v)):Math.max(0,Math.min(1e7,v));}return r;});
 const ports=new Set(components.flatMap(c=>byId(c.type).pins.map(p=>end(c.id,p))));
 const wires=[],ws=new Set();for(const w of raw.wires){if(!ports.has(w.a)||!ports.has(w.b)||w.a===w.b)throw Error('Ligação inválida.');let key=[w.a,w.b].sort().join('|');if(ws.has(key))continue;ws.add(key);wires.push({a:w.a,b:w.b,color:colors.includes(w.color)?w.color:colors[0],...(w.kind==='mount'?{kind:'mount'}:{}),...(Array.isArray(w.bends)?{bends:w.bends.slice(0,12).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(([x,y])=>[Math.max(0,Math.min(STAGE_W,x)),Math.max(0,Math.min(STAGE_H,y))])}:{})});}
 return {schema:raw.schema,uid:typeof raw.uid==='string'&&/^[a-z0-9-]{1,60}$/.test(raw.uid)?raw.uid:makeId(),title:String(raw.title||'Circuito').slice(0,100),project:typeof raw.project==='string'?raw.project:'',mode:raw.mode==='practice'?'practice':'demo',components,wires,code:String(raw.code||'').slice(0,20000)};
}
export function empty(title='Circuito sem título'){return {schema:'ondjango-electronics-v1',uid:makeId(),title,project:'',mode:'demo',components:[],wires:[],code:'void setup() {\n}\n\nvoid loop() {\n  delay(1000);\n}\n'};}
function gaussian(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(A[i][i])<1e-14)continue;for(let j=i+1;j<n;j++){const f=A[j][i]/A[i][i];if(Math.abs(f)<1e-18)continue;for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i];}}
 const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let d=b[i];for(let j=i+1;j<n;j++)d-=A[i][j]*x[j];x[i]=Math.abs(A[i][i])>1e-14?d/A[i][i]:0;}return x;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function solve(circuit,outputs={},texts={},time=0){
 const nodes=new Map();for(const c of circuit.components)for(const p of byId(c.type).pins)nodes.set(end(c.id,p),end(c.id,p));
 const find=k=>{let v=nodes.get(k);if(v===undefined)return null;while(v!==nodes.get(v))v=nodes.get(v);return v;};const unite=(a,b)=>{a=find(a);b=find(b);if(a!==null&&b!==null&&a!==b)nodes.set(a,b);};
 circuit.wires.forEach(w=>unite(w.a,w.b));
 for(const c of circuit.components){const d=byId(c.type);if(d.model==='board')for(const grp of groupPins(d.pins))grp.slice(1).forEach(p=>unite(end(c.id,grp[0]),end(c.id,p)));if(d.model==='mcu'){const groups=c.type==='uno'?[['GND','GND2','GND3'],['SDA','A4'],['SCL','A5']]:[['GND','GND2','GND3','GND4'],['3V3','3V3B','3V3C']];for(const g of groups)g.slice(1).forEach(p=>unite(end(c.id,g[0]),end(c.id,p)));}}
 const roots=[...new Set([...nodes.keys()].map(find))],ix=new Map(roots.map((x,i)=>[x,i])),n=roots.length;
 const edges=[];const nonlinear=[];const relayParts=[];const warnings=[];
 const pin=(c,p)=>end(c.id,p),edge=(c,a,b,r,v=0,label='')=>edges.push({id:c.id,a:pin(c,a),b:pin(c,b),r:Math.max(.05,r),v,label});
 for(const c of circuit.components){const d=byId(c.type),p=c.props;switch(d.model){
 case 'source':edge(c,'+','−',.5,clamp(p.volts,0,12),'fonte');break;
 case 'generator':edge(c,'+','−',50,clamp(waveValue(p,time),-24,24),'fonte');break;
 case 'meter':case 'oscilloscope':edge(c,'+','−',1e7);break;
 case 'resistor':edge(c,'1','2',clamp(p.ohms,.1,1e7));break;
 case 'ldr':edge(c,'1','2',Math.max(100,100000*Math.pow(.003,clamp(p.light,0,100)/100)));break;
 case 'pot':edge(c,'1','W',Math.max(.1,p.ohms*clamp(p.position,0,100)/100));edge(c,'W','2',Math.max(.1,p.ohms*(1-clamp(p.position,0,100)/100)));break;
 case 'switch':edge(c,'1','2',p.closed?.1:1e10);break;
 case 'led':case 'diode':nonlinear.push({id:c.id,a:pin(c,'A'),b:pin(c,'K'),r:d.model==='led'?20:5,v:clamp(p.vf,.2,4),on:false,label:d.model});break;
 case 'motor':edge(c,'+','−',clamp(p.ohms,1,1e6));break;
 case 'mcu':{let pw=c.type==='uno'?'5V':'3V3',v=c.type==='uno'?5:3.3;edge(c,pw,'GND',1,v,'fonte');if(c.type==='uno')edge(c,'3V3','GND',2,3.3,'fonte');for(const q of d.pins.filter(x=>/^D\d+$/.test(x))){let out=outputs[c.id]?.[q];if(typeof out==='number')edge(c,q,'GND',45,v*clamp(out,0,1),'GPIO');}break;}
 case 'relay':edge(c,'VCC','GND',160);relayParts.push({c,on:false});break;
 case 'display':edge(c,'VCC','GND',1000);break;
 }}
 let result=[],converged=false,all=[];
 const volt=k=>result[ix.get(find(k))]??0;
 for(let iteration=0;iteration<30;iteration++){
  const A=Array.from({length:n},()=>Array(n).fill(0)),b=Array(n).fill(0);
  for(let i=0;i<n;i++)A[i][i]+=1e-8;
  all=[...edges,...nonlinear.filter(d=>d.on),...relayParts.map(({c,on})=>({id:c.id,a:pin(c,'COM'),b:pin(c,on?'NO':'NC'),r:.1,v:0,label:'contacto'}))];
  for(const e of all){const i=ix.get(find(e.a)),j=ix.get(find(e.b));if(i===j)continue;const g=1/e.r;A[i][i]+=g;A[j][j]+=g;A[i][j]-=g;A[j][i]-=g;b[i]+=e.v*g;b[j]-=e.v*g;}
  // Reference each connected electrical network at a known source/MCU negative (or first node).
  const graph=Array.from({length:n},()=>[]);for(const e of all){let i=ix.get(find(e.a)),j=ix.get(find(e.b));graph[i]?.push(j);graph[j]?.push(i);}
  const marked=new Set();const connected=(i,set)=>{if(set.has(i))return;set.add(i);for(const j of graph[i]||[])connected(j,set);};for(let i=0;i<n;i++){if(marked.has(i))continue;const set=new Set();connected(i,set);set.forEach(j=>marked.add(j));const source=edges.find(e=>e.label==='fonte'&&set.has(ix.get(find(e.b))));let g=source?ix.get(find(source.b)):i;A[g][g]+=1e6;}
  result=gaussian(A,b);let changed=false;
  for(const d of nonlinear){const f=volt(d.a)-volt(d.b);const next=d.on?f>=d.v-1e-5:f>d.v+1e-5;if(next!==d.on){d.on=next;changed=true;}}
  for(const r of relayParts){const {c}=r,pow=volt(pin(c,'VCC'))-volt(pin(c,'GND')),signal=volt(pin(c,'IN'))-volt(pin(c,'GND'));const next=pow>=3.5&&signal>=2;if(next!==r.on){r.on=next;changed=true;}}
  if(!changed){converged=true;break;}
 }
 const values={};for(const c of circuit.components){const d=byId(c.type),pins=Object.fromEntries(d.pins.map(p=>[p,volt(pin(c,p))]));const current=all.filter(e=>e.id===c.id).map(e=>(volt(e.a)-volt(e.b)-e.v)/e.r);const mA=Math.max(0,...current.map(x=>Math.abs(x*1000)));
 const active=d.model==='led'?mA>.2:d.model==='relay'?relayParts.find(r=>r.c.id===c.id)?.on:d.model==='motor'?Math.abs(pins['+']-pins['−'])>.1:false;
 let text='';if(d.model==='display'){const mc=circuit.components.find(q=>byId(q.type).model==='mcu'&&find(pin(q,q.type==='uno'?'SDA':'D2'))===find(pin(c,'SDA'))&&find(pin(q,q.type==='uno'?'SCL':'D1'))===find(pin(c,'SCL'))&&find(pin(q,'GND'))===find(pin(c,'GND')));if(mc&&pins.VCC-pins.GND>2.8)text=texts[mc.id]?.lcd||'';}if(c.type==='esp-oled')text=texts[c.id]?.oled||'';
 values[c.id]={pins,mA,active,text};
 if(d.model==='led'&&mA>25)warnings.push(c.id+': corrente elevada no LED virtual.');
 if((d.model==='source'||d.model==='generator'||d.model==='mcu')&&mA>150)warnings.push(c.id+': possível sobrecarga ou curto-circuito na fonte virtual.');
 }
 if(!converged)warnings.push('O circuito não convergiu; resultados apenas indicativos.');
 return {values,warnings,converged,voltage:(a,b)=>volt(a)-volt(b),same:(a,b)=>find(a)!==null&&find(a)===find(b)};
}
// A compact interpreter of intentionally supported Arduino-like statements. Never evaluates JS or C++.
const COMMAND=/^(pinMode|digitalWrite|analogWrite|delay|Serial\.begin|Serial\.println|lcd\.print|display\.println)\s*\((.*)\)\s*$/;
export function compile(code,board){
 if(!board)throw Error('Adicione uma placa programável à bancada.');
 const stripped=code.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').trim();
 const blocks={};let remaining=stripped.replace(/void\s+(setup|loop)\s*\(\s*\)\s*\{([^{}]*)\}/g,(_,name,body)=>{if(name in blocks)throw Error('Bloco '+name+' duplicado.');blocks[name]=body;return '';}).trim();
 if(remaining||!('loop'in blocks))throw Error('Use apenas void setup() e void loop(), sem variáveis, condições ou bibliotecas nesta versão.');
 const valid=byId(board.type).pins, modes={};
 function parse(body){return body.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const m=COMMAND.exec(s);if(!m)throw Error('Comando não suportado: '+s.slice(0,80));const [,op,arg]=m;if(op==='Serial.println'){const read=/^(digitalRead|analogRead)\s*\(\s*(D?\d+|A0)\s*\)$/.exec(arg.trim());if(read){let pin=read[2];if(/^\d+$/.test(pin))pin='D'+pin;if(!valid.includes(pin)||(read[1]==='analogRead'&&pin!=='A0'))throw Error('Entrada inválida: '+pin);return {op:'serialRead',pin,analog:read[1]==='analogRead'};}}
 if(['Serial.println','lcd.print','display.println'].includes(op)){let a;try{a=JSON.parse(arg);}catch{throw Error(op+' espera texto entre aspas.');}if(typeof a!=='string')throw Error('Texto inválido.');return {op,value:a.slice(0,120)};}
 if(op==='delay'||op==='Serial.begin'){if(!/^\d+$/.test(arg.trim()))throw Error('Valor numérico necessário: '+s);return {op,value:clamp(Number(arg),op==='delay'?20:1,60000)};}
 let [pin,v,...extra]=arg.split(',').map(x=>x.trim());if(/^\d+$/.test(pin))pin='D'+pin;if(extra.length||!valid.includes(pin)||!/^D\d+$/.test(pin))throw Error('GPIO inválido nesta placa: '+pin);
 if(op==='pinMode'){if(!['OUTPUT','INPUT'].includes(v))throw Error('Modo esperado: OUTPUT ou INPUT.');modes[pin]=v;return {op,pin,value:v};}
 if(modes[pin]!=='OUTPUT')throw Error('Configure '+pin+' como OUTPUT em pinMode antes de escrever.');
 if(op==='digitalWrite'){if(['HIGH','LOW'].includes(v))return {op,pin,value:v==='HIGH'?1:0};const r=/^digitalRead\s*\(\s*(D?\d+)\s*\)$/.exec(v);if(r){let input=r[1];if(/^\d+$/.test(input))input='D'+input;if(!valid.includes(input)||modes[input]!=='INPUT')throw Error('Configure '+input+' como INPUT.');return {op:'digitalCopy',pin,input};}const a=/^analogRead\s*\(\s*A0\s*\)\s*>\s*(\d+)\s*\?\s*HIGH\s*:\s*LOW$/.exec(v);if(a&&Number(a[1])<=1023&&valid.includes('A0'))return {op:'analogThreshold',pin,threshold:Number(a[1])};throw Error('Use HIGH, LOW, digitalRead(Dx) ou analogRead(A0) > limite ? HIGH : LOW.');}
 if(!/^\d+$/.test(v)||Number(v)>255)throw Error('PWM deve estar entre 0 e 255.');return {op,pin,value:Number(v)/255};
 });}return {setup:parse(blocks.setup||''),loop:parse(blocks.loop)};
}
export function runtime(compiled,boardId,log,read=()=>0){const out={},texts={},program=[...compiled.setup],loop=compiled.loop;let phase='setup',index=0,wait=0,halt=false,elapsed=0;
 function step(ms){if(halt)return;elapsed+=ms;wait-=ms;let budget=100;while(wait<=0&&budget--){let p=phase==='setup'?program:loop;if(index>=p.length){if(phase==='setup'){phase='loop';index=0;continue;}index=0;if(!loop.length||!loop.some(x=>x.op==='delay')){wait=100;break;}}const ins=(phase==='setup'?program:loop)[index++];if(!ins)continue;const {op,pin,value}=ins;if(op==='digitalWrite'||op==='analogWrite')(out[boardId]??={})[pin]=value;else if(op==='digitalCopy')(out[boardId]??={})[pin]=read(ins.input,false)?1:0;else if(op==='analogThreshold')(out[boardId]??={})[pin]=read('A0',true)>ins.threshold?1:0;else if(op==='serialRead')log(String(read(pin,ins.analog)));else if(op==='delay')wait+=value;else if(op==='Serial.println')log(value);else if(op==='lcd.print'||op==='display.println')(texts[boardId]??={})[op==='lcd.print'?'lcd':'oled']=value;}if(budget<=0){halt=true;log('Execução pausada: limite de instruções.');}}return {out,texts,step,get elapsed(){return elapsed},stop:()=>{halt=true;}};}
