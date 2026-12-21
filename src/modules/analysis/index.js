/** Linear, steady-state educational circuit analysis (DC and single-frequency RMS AC).
 * Modified nodal analysis, complex Gaussian elimination. No physical safety/design guarantees. */
const z=(r=0,i=0)=>({r,i});
const add=(a,b)=>z(a.r+b.r,a.i+b.i),sub=(a,b)=>z(a.r-b.r,a.i-b.i),mul=(a,b)=>z(a.r*b.r-a.i*b.i,a.r*b.i+a.i*b.r);
const mag=a=>Math.hypot(a.r,a.i),conj=a=>z(a.r,-a.i);
const div=(a,b)=>{const d=b.r*b.r+b.i*b.i;if(d===0)throw Error('Impedância ou matriz singular.');return z((a.r*b.r+a.i*b.i)/d,(a.i*b.r-a.r*b.i)/d);};
const polar=(v,d)=>z(v*Math.cos(d*Math.PI/180),v*Math.sin(d*Math.PI/180));
export const PHASOR_TYPES={V:'Fonte de tensão',R:'Resistência',L:'Indutância',C:'Capacitância',RL:'Carga R-L / motor equivalente',SW:'Contacto / interruptor',TR:'Transformador ideal',VFD:'Fonte V/f ideal',FUSE:'Proteção ideal'};
const own=(o,k)=>Object.hasOwn(o,k);
export function newCircuit(){return {mode:'DC',frequency:50,nodes:['0'],elements:[],probeA:'0',probeB:'0',probeElement:'',interlocks:[]};}
export function newElement(type,a='0',b='0',name=''){
 if(!own(PHASOR_TYPES,type))throw Error('Tipo desconhecido.');
 return {id:crypto.randomUUID(),type,name:name.trim().slice(0,40)||type,a,b,c:'0',d:'0',value:type==='V'||type==='VFD'?24:type==='R'?100:type==='RL'||type==='L'?.1:type==='C'?.0001:type==='TR'?2:1,phase:0,resistance:type==='RL'?20:.01,ratio:2,baseHz:50,closed:true,control:'',limit:10};
}
export function addNode(c,name){name=String(name).trim();if(!/^[A-Za-z0-9_-]{1,20}$/.test(name)||c.nodes.includes(name))throw Error('Nó inválido ou repetido.');if(c.nodes.length>=60)throw Error('Limite de 60 nós.');c.nodes.push(name);return name;}
export function deleteNode(c,name){if(name==='0')throw Error('Não é possível remover a referência 0.');if(c.elements.some(e=>[e.a,e.b,...(e.type==='TR'?[e.c,e.d]:[])].includes(name)))throw Error('Remova primeiro os elementos associados ao nó.');c.nodes=c.nodes.filter(n=>n!==name);if(c.probeA===name)c.probeA='0';if(c.probeB===name)c.probeB='0';}
const validControl=x=>!x||/^Q\d{1,3}(?:\.\d{1,3})?$/.test(x);
export function validateCircuit(c){
 const errors=[],warnings=[],ids=new Set(),names=new Set();
 if(!['DC','AC'].includes(c.mode)||!Number.isFinite(c.frequency)||c.frequency<1||c.frequency>1000)errors.push('Modo ou frequência inválida (1–1000 Hz).');
 if(!Array.isArray(c.nodes)||c.nodes.length>60||!c.nodes.includes('0')||new Set(c.nodes).size!==c.nodes.length||c.nodes.some(n=>!/^[A-Za-z0-9_-]{1,20}$/.test(n)))errors.push('Lista de nós inválida.');
 if(!Array.isArray(c.elements)||c.elements.length>160)errors.push('Limite de 160 elementos.');
 if(!c.nodes.includes(c.probeA)||!c.nodes.includes(c.probeB))errors.push('Pontas de medição inválidas.');
 for(const e of c.elements){
  if(!own(PHASOR_TYPES,e.type)||!e.id||ids.has(e.id)||!e.name||names.has(e.name))errors.push('Identificação repetida ou elemento inválido: '+e.name);
  ids.add(e.id);names.add(e.name);
  if(!c.nodes.includes(e.a)||!c.nodes.includes(e.b)||e.a===e.b)errors.push('Terminais inválidos: '+e.name);
  if(e.type==='TR'&&(!c.nodes.includes(e.c)||!c.nodes.includes(e.d)||e.c===e.d||c.mode!=='AC'||e.ratio<=0))errors.push('Transformador exige dois pares de nós, razão positiva e CA: '+e.name);
  if(![e.value,e.phase,e.resistance,e.ratio,e.baseHz,e.limit].every(Number.isFinite)||e.resistance<=0||e.baseHz<=0||e.limit<=0||!validControl(e.control))errors.push('Parâmetros inválidos: '+e.name);
  if(['R','L','C','RL'].includes(e.type)&&e.value<=0)errors.push('Valor passivo deve ser positivo: '+e.name);
  if(['V','VFD'].includes(e.type)&&e.value<0)errors.push('Use amplitude positiva e fase para a fonte: '+e.name);
  if(e.type==='VFD'&&c.mode!=='AC')errors.push('Fonte V/f só funciona em CA.');
 }
 if(c.elements.length===0)warnings.push('Adicione elementos ao circuito.');
 if(!c.elements.some(e=>['V','VFD'].includes(e.type)))warnings.push('Circuito sem alimentação.');
 if(c.mode==='DC'&&c.elements.some(e=>e.type==='C'||e.type==='L'))warnings.push('Em CC estacionário C é aberto e L tem resistência de enrolamento.');
 return {valid:!errors.length,errors,warnings};
}
function gauss(A,b){
 const n=b.length,M=A.map((row,i)=>[...row,b[i]]);
 // Scale rows before pivoting to reduce large impedance disparities.
 for(let i=0;i<n;i++){const m=Math.max(...M[i].slice(0,n).map(mag));if(!m)throw Error('Sistema singular: nó flutuante, fonte incompatível ou referência em falta.');M[i]=M[i].map(x=>div(x,z(m)));}
 for(let k=0;k<n;k++){
  let pivot=k;for(let i=k+1;i<n;i++)if(mag(M[i][k])>mag(M[pivot][k]))pivot=i;
  if(mag(M[pivot][k])<1e-11)throw Error('Sistema singular ou mal condicionado. Verifique nós flutuantes e fontes em paralelo.');
  [M[k],M[pivot]]=[M[pivot],M[k]];const p=M[k][k];for(let j=k;j<=n;j++)M[k][j]=div(M[k][j],p);
  for(let i=0;i<n;i++)if(i!==k){const f=M[i][k];if(mag(f)>0)for(let j=k;j<=n;j++)M[i][j]=sub(M[i][j],mul(f,M[k][j]));}
 }
 return M.map(row=>row[n]);
}
function impedance(e,c,values,tripped){
 const w=2*Math.PI*c.frequency,ac=c.mode==='AC';
 switch(e.type){case 'R':return z(e.value);case 'RL':return z(e.resistance,ac?w*e.value:0);case 'L':return z(e.resistance,ac?w*e.value:0);
 case 'C':return ac?z(0,-1/(w*e.value)):null;
 case 'SW':return (e.control?!!values[e.control]:e.closed)?z(e.resistance):null;
 case 'FUSE':return e.closed&&!tripped.has(e.id)?z(e.resistance):null;
 default:return null;}
}
function solveOnce(c,values,tripped){
 const nodes=c.nodes.filter(n=>n!=='0'),index=new Map(nodes.map((n,i)=>[n,i])),constraints=c.elements.filter(e=>['V','VFD','TR'].includes(e.type)),n=nodes.length+constraints.length;
 if(!n)return {voltages:{'0':z()},branches:[],warnings:[]};
 const A=Array.from({length:n},()=>Array.from({length:n},()=>z())),b=Array.from({length:n},()=>z());
 const at=(i,j,v)=>{if(i!==undefined&&j!==undefined)A[i][j]=add(A[i][j],v);};
 // High-impedance reference leakage makes an open, isolated node measurable only as an approximation.
 // 1 GΩ to reference, explicitly documented; ideal source contradictions still singular.
 for(let i=0;i<nodes.length;i++)at(i,i,z(1e-9));
 for(const e of c.elements){
  const k=index.get(e.a),l=index.get(e.b),Z=impedance(e,c,values,tripped);
  if(Z){const y=div(z(1),Z);at(k,k,y);at(l,l,y);at(k,l,z(-y.r,-y.i));at(l,k,z(-y.r,-y.i));}
 }
 constraints.forEach((e,j)=>{
  const k=nodes.length+j,terms=e.type==='TR'?[[e.a,1],[e.b,-1],[e.c,-e.ratio],[e.d,e.ratio]]:[[e.a,1],[e.b,-1]];
  for(const [name,v] of terms){const i=index.get(name);at(i,k,z(v));at(k,i,z(v));}
  let v=e.type==='TR'?0:e.type==='VFD'?e.value*Math.min(c.frequency/e.baseHz,1):e.value;
  b[k]=c.mode==='AC'?polar(v,e.phase):z(v);
 });
 const solved=gauss(A,b),voltages=Object.fromEntries([['0',z()],...nodes.map((k,i)=>[k,solved[i]])]);
 const branches=c.elements.map(e=>{
  const voltage=sub(voltages[e.a],voltages[e.b]),Z=impedance(e,c,values,tripped),j=constraints.indexOf(e);
  const current=j>=0?solved[nodes.length+j]:Z?div(voltage,Z):z();
  const power=mul(voltage,conj(current));
  const secondary=e.type==='TR'?{voltage:sub(voltages[e.c],voltages[e.d]),current:mul(current,z(-e.ratio))}:null;
  return {id:e.id,name:e.name,type:e.type,voltage,current,volts:mag(voltage),amps:mag(current),watts:power.r,vars:power.i,va:mag(power),pf:mag(power)>1e-10?Math.abs(power.r)/mag(power):0,secondary,closed:e.type==='SW'?!!Z:e.type==='FUSE'?!!Z:null,tripped:tripped.has(e.id)};
 });
 return {voltages,branches,warnings:[]};
}
export function solveCircuit(c,values={},previousTrips=[]){
 const v=validateCircuit(c);if(!v.valid)throw Error(v.errors.join(' '));
 for(const group of c.interlocks||[])if(group.filter(a=>!!values[a]).length>1)throw Error('Interbloqueio lógico violado: '+group.join(' / '));
 const tripped=new Set(previousTrips||[]);let result;
 for(let i=0;i<=c.elements.length;i++){
  result=solveOnce(c,values,tripped);
  const faults=result.branches.filter(b=>b.type==='FUSE'&&b.amps>c.elements.find(e=>e.id===b.id).limit&&!tripped.has(b.id));
  if(!faults.length)break;faults.forEach(b=>tripped.add(b.id));
 }
 const voltage=sub(result.voltages[c.probeA],result.voltages[c.probeB]),branch=result.branches.find(b=>b.id===c.probeElement);
 const load=result.branches.filter(b=>!['V','VFD','TR'].includes(b.type));
 const watts=load.reduce((s,b)=>s+b.watts,0),vars=load.reduce((s,b)=>s+b.vars,0);
 return {...result,voltage,probeVolts:mag(voltage),probeAmps:branch?.amps??0,probeCurrent:branch?.current??z(),watts,vars,va:Math.hypot(watts,vars),trips:[...tripped],warnings:[...v.warnings,'Referência numérica de 1 GΩ por nó; nós abertos/flutuantes são aproximados.']};
}
export function waveform(c,phasor,count=101){const T=c.mode==='AC'?1/c.frequency:.04;return Array.from({length:count},(_,i)=>{const t=2*T*i/(count-1),angle=2*Math.PI*c.frequency*t;return {t:t*1000,value:c.mode==='AC'?Math.SQRT2*(phasor.r*Math.cos(angle)-phasor.i*Math.sin(angle)):phasor.r};});}
export const CIRCUIT_TEMPLATES=[['dc','CC · Lei de Ohm'],['ac','CA · Série RLC'],['star','Trifásico · Carga estrela'],['delta','Trifásico · Carga triângulo'],['transformer','Transformador ideal'],['vfd','Variador V/f ideal'],['starter','Motor equivalente · arranque direto'],['starter-rev','Motor equivalente · inversão'],['starter-yd','Motor equivalente · estrela-triângulo']];
export function circuitTemplate(type){
 const c=newCircuit(),n=(...names)=>names.forEach(x=>addNode(c,x));
 const el=(kind,a,b,name,props={})=>{const e={...newElement(kind,a,b,name),...props};c.elements.push(e);return e;};
 if(type==='dc'){n('P','X');el('V','P','0','V1',{value:24});el('SW','P','X','S1');el('R','X','0','R1',{value:12});c.probeA='X';c.probeElement=c.elements.at(-1).id;}
 else if(type==='ac'){c.mode='AC';n('L','X','Y');el('V','L','0','V1',{value:230});el('R','L','X','R1',{value:100});el('L','X','Y','L1',{value:.2,resistance:2});el('C','Y','0','C1',{value:.0001});c.probeA='L';c.probeElement=c.elements[1].id;}
 else if(type==='transformer'){c.mode='AC';n('P','S');el('V','P','0','V1',{value:230});el('TR','P','0','T1',{c:'S',d:'0',ratio:10});el('R','S','0','R1',{value:23});c.probeA='S';c.probeElement=c.elements.at(-1).id;}
 else if(['star','delta','vfd','starter','starter-rev','starter-yd'].includes(type)){
  c.mode='AC';n('A','B','C');const phases=[0,-120,120];
  ['A','B','C'].forEach((a,i)=>el(type==='vfd'?'VFD':'V',a,'0','G'+(i+1),{value:230,phase:phases[i]}));
  if(type==='starter-rev'){n('U','V','W');['A','B','C'].forEach((a,i)=>{el('SW',a,['U','V','W'][i],'KF'+(i+1),{control:'Q0.0',resistance:.05});el('SW',a,['W','V','U'][i],'KR'+(i+1),{control:'Q0.1',resistance:.05});});['U','V','W'].forEach((a,i)=>el('RL',a,'0','M'+(i+1),{value:.12,resistance:30}));c.interlocks=[['Q0.0','Q0.1']];c.probeA='U';c.probeB='V';c.probeElement=c.elements.at(-1).id;}
  else if(type==='starter-yd'){n('U1','V1','W1','U2','V2','W2','Nstar');const up=['U1','V1','W1'],dn=['U2','V2','W2'];['A','B','C'].forEach((a,i)=>{el('SW',a,up[i],'KM'+(i+1),{control:'Q0.0',resistance:.05});el('RL',up[i],dn[i],'M'+(i+1),{value:.12,resistance:30});el('SW',dn[i],'Nstar','KY'+(i+1),{control:'Q0.1',resistance:.05});el('SW',dn[i],up[(i+1)%3],'KD'+(i+1),{control:'Q0.2',resistance:.05});});c.interlocks=[['Q0.1','Q0.2']];c.probeA='U1';c.probeB='U2';c.probeElement=c.elements.find(e=>e.name==='M1').id;}
  else if(type==='starter'){n('U','V','W');['A','B','C'].forEach((a,i)=>el('SW',a,['U','V','W'][i],'K'+(i+1),{control:'Q0.0',resistance:.05}));['U','V','W'].forEach((a,i)=>el('RL',a,'0','M'+(i+1),{value:.12,resistance:30}));c.probeA='U';c.probeElement=c.elements.at(-1).id;}
  else{['A','B','C'].forEach((a,i)=>el('RL',a,type==='delta'?['B','C','A'][i]:'0','Z'+(i+1),{value:.12,resistance:30}));c.probeA='A';c.probeB=type==='delta'?'B':'0';c.probeElement=c.elements[3].id;}
 }else throw Error('Modelo desconhecido.');
 return c;
}
