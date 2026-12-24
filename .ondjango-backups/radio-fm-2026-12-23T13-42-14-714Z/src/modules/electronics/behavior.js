// ONDJANGO NIVEL11 REALISTA V2
import {nivel11Behavior} from './nivel11-behavior.js';
/* Functional educational models. Virtual terminal names, not certified manufacturer pin maps.
 * Sequential models commit state once per integration step, never per solver iteration. */
import {byId} from './catalog.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mask=n=>(1<<n)-1;
const bool=v=>Number(!!v);
export function behavioral(c,P,previous={},dt=.01,circuit=[]){
 const d=byId(c.type),kind=d.kind,p=c.props,outputs=[],contacts=[],meta={},mem={...previous};
 if(kind?.startsWith('n11'))return nivel11Behavior(kind,c,P,previous,dt);
 const g=kind==='hbridge'?'GND1':'GND';
 const supply=()=>Math.max(0,P('VCC')-P(g)),vcc=supply(),powered=vcc>=1.8;
 const H=k=>P(k)-P(g)>Math.max(.7,vcc*.5);
 const out=(pin,value,ref=g,r=35)=>outputs.push({pin,ref,value:Math.max(-24,Math.min(24,value)),r});
 const digital=(pin,value)=>{if(powered)out(pin,value?vcc:0);};
 const contact=(a,b,r,v=0)=>contacts.push({a,b,r,v});
 const edgeRise=(pin,label=pin)=>H(pin)&&!previous[label];
 const edgeFall=(pin,label=pin)=>!H(pin)&&!!previous[label];
 const remember=k=>{mem[k]=H(k);};
 if(kind==='photoSwitch'){contact('C','E',1000000/(1+clamp(p.light,0,100)*100));meta.text='Luz '+p.light+'%';}
 else if(kind==='digitalSensor'){let active=p.sensorLevel>=50;if(c.type==='reflect'&&p.receiveIR){active=circuit.some(x=>x.type==='ir-remote'&&x.props.enabled);meta.irKey=circuit.find(x=>x.type==='ir-remote'&&x.props.enabled)?.props.key||0;}digital('OUT',active);meta.active=powered&&active;meta.text=active?'DETEÇÃO':'REPOUSO';}
 else if(kind==='ultra4'||kind==='ultra3'){const triggered=kind==='ultra3'||H('TRIG');const pulse=powered&&triggered?Math.round(clamp(p.distance,2,400)*58):0;if(kind==='ultra4')digital('ECHO',pulse>0);meta.pulseUs=pulse;meta.text=p.distance+' cm · '+pulse+' µs';meta.active=pulse>0;}
 else if(kind==='keypad'){let key=clamp(Math.round(p.key),0,16);if(key){let i=key-1;contact('R'+(Math.floor(i/4)+1),'C'+(i%4+1),.2);meta.active=true;meta.text='Tecla '+('123A456B789C*0#D'[i]);}else meta.text='Sem tecla';}
 else if(kind==='remote'){meta.active=p.enabled;meta.text=p.enabled?'IR · tecla '+p.key:'IR · repouso';}
 else if(kind==='pixels'){let lit=powered&&H('DIN');meta.active=lit;meta.color=p.color;meta.brightness=lit?p.brightness:0;meta.text=lit?d.count+' LEDs · '+p.brightness+'%':'DESLIGADO';}
 else if(kind==='servo'){const target=powered?clamp((P('SIG')-P('GND'))/Math.max(1,vcc)*180,0,180):0;let start=previous.angle||0;mem.angle=start+clamp(target-start,-300*dt,300*dt);meta.angle=mem.angle;meta.active=powered;meta.text=Math.round(mem.angle)+'°';}
 else if(kind==='sevenseg'){
  meta.segments=Array.from({length:4},(_,i)=>'ABCDEFG'.split('').map(k=>P(k)-P('DIG'+(i+1))>1.3));
  meta.active=meta.segments.some(r=>r.some(Boolean));meta.text=meta.active?'Segmentos ativos':'DESLIGADO';
 }
 else if(['pnp','tip120','nmos','pmos','nmos-power','pmos-power'].includes(kind)){
  if(kind==='pnp'){let on=P('E')-P('B')>.65;contact('E','B',on?150:1e9,on?.7:0);contact('E','C',on?10:1e9);meta.active=on;}
  else if(kind==='tip120'){let on=P('B')-P('E')>1.2;contact('B','E',on?150:1e9,on?1.2:0);contact('C','E',on?8:1e9);meta.active=on;}
  else {const on=kind.startsWith('p')?P('S')-P('G')>2:P('G')-P('S')>2;contact('D','S',on?1.5:1e9);contact('G','S',1e7);meta.active=on;}
  meta.text=meta.active?'CONDUÇÃO':'CORTE';
 }
 else if(kind==='relayCoil'){const on=Math.abs(P('COIL+')-P('COIL−'))>=p.volts*.75;contact('COIL+','COIL−',160);contact('COM','NO',on?.2:1e9);meta.active=on;meta.text=on?'CONTACTO FECHADO':'CONTACTO ABERTO';}
 else if(kind==='dual555'){
  for(let i=1;i<=2;i++){let on=!!previous['on'+i];if(!powered||!H('RESET'+i))on=false;else if(P('THR'+i)-P('GND')>vcc*2/3)on=false;else if(P('TRIG'+i)-P('GND')<vcc/3)on=true;mem['on'+i]=on;digital('OUT'+i,on);contact('DIS'+i,'GND',on?1e9:15);}
  meta.active=mem.on1||mem.on2;meta.text='1:'+bool(mem.on1)+' · 2:'+bool(mem.on2);
 }
 else if(kind==='hbridge'){
  const vs=Math.max(0,P('VS')-P('GND1'));for(let i=1;i<=4;i++)if(powered&&H('EN'+Math.ceil(i/2)))out('OUT'+i,H('IN'+i)?vs:0,'GND1',10);meta.active=powered&&(H('EN1')||H('EN2'));
 }
 else if(['nand','nor','and','or','xor','not','and3','nor3','nand4','and4'].includes(kind)){
  const count=kind==='not'?6:kind.endsWith('3')?3:kind.endsWith('4')?2:4,n=kind==='not'?1:kind.endsWith('3')?3:kind.endsWith('4')?4:2;
  for(let i=1;i<=count;i++){const x='ABCD'.slice(0,n).split('').map(k=>H(k+i));let y=kind==='not'?!x[0]:kind.startsWith('nand')?!x.every(Boolean):kind.startsWith('nor')?!x.some(Boolean):kind.startsWith('and')?x.every(Boolean):kind==='or'?x.some(Boolean):x.filter(Boolean).length%2===1;digital('Y'+i,y);}
 }
 else if(kind==='dff'||kind==='jk'){
  for(let i=1;i<=2;i++){let q=!!previous['q'+i];if(!powered||!H('CLR'+i))q=false;else if(kind==='dff'&&!H('PRE'+i))q=true;else if(kind==='dff'?edgeRise('CLK'+i):edgeFall('CLK'+i)){if(kind==='dff')q=H('D'+i);else{const j=H('J'+i),k=H('K'+i);q=j&&k?!q:j?true:k?false:q;}}mem['q'+i]=q;remember('CLK'+i);digital('Q'+i,q);digital('NQ'+i,!q);}
  meta.text='Q1='+bool(mem.q1)+' · Q2='+bool(mem.q2);
 }
 else if(kind==='latch'){for(let i=1;i<=4;i++){const q=H('EN'+(i<=2?1:2))?H('D'+i):!!previous['q'+i];mem['q'+i]=q;digital('Q'+i,q);digital('NQ'+i,!q);}}
 else if(kind==='counter4'||kind==='decade'){let n=previous.n||0;const reset=kind==='decade'?H('RESET'):H('RESET1')&&H('RESET2');if(reset||!powered)n=0;else if(edgeRise('CLK')&&(kind!=='decade'||!H('EN')))n=(n+1)%(kind==='decade'?10:16);remember('CLK');mem.n=n;
  if(kind==='decade'){for(let i=0;i<10;i++)digital('Q'+i,i===n);digital('CARRY',n<5);}else for(let i=0;i<4;i++)digital('Q'+i,n&(1<<i));meta.text='Contagem '+n;
 }
 else if(kind==='adder'){let a=0,b=0;for(let i=0;i<4;i++){a+=bool(H('A'+i))<<i;b+=bool(H('B'+i))<<i;}let sum=a+b+bool(H('CIN'));for(let i=0;i<4;i++)digital('S'+i,sum&(1<<i));digital('COUT',sum>=16);meta.text=a+' + '+b+' = '+sum;}
 else if(kind==='shift'){let shift=previous.shift||0,latch=previous.latch||0;if(!H('CLR'))shift=0;else if(edgeRise('CLK'))shift=((shift<<1)|bool(H('DATA')))&255;
  if(edgeRise('LATCH'))latch=shift;remember('CLK');remember('LATCH');mem.shift=shift;mem.latch=latch;if(!H('OE'))for(let i=0;i<8;i++)digital('Q'+i,latch&(1<<i));digital('QH',shift&128);meta.text='Registo '+latch.toString(2).padStart(8,'0');
 }
 else if(kind==='bcd'){let n=H('LE')?(previous.n||0):bool(H('A'))+2*bool(H('B'))+4*bool(H('C'))+8*bool(H('D'));mem.n=n;const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];const segments=!H('LT')?'abcdefg':!H('BI')?'':digits[n]||'';for(const k of 'abcdefg')digital(k,segments.includes(k));meta.text='BCD '+n;}
 return {outputs,contacts,meta,mem};
}
