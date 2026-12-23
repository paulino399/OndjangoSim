import {byId} from './catalog.js';
import {groupPins} from './physical.js';
const esc=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[s]));
export function schematic(circuit){
 const endpoints=new Set(circuit.wires.flatMap(w=>[w.a,w.b])),parent=new Map();
 for(const c of circuit.components)for(const p of byId(c.type).pins)parent.set(c.id+':'+p,c.id+':'+p);
 const find=a=>{let b=parent.get(a);if(b===undefined)return a;while(b!==parent.get(b))b=parent.get(b);return b;},unite=(a,b)=>{if(parent.has(a)&&parent.has(b))parent.set(find(a),find(b));};
 for(const w of circuit.wires)unite(w.a,w.b);
 for(const c of circuit.components){const d=byId(c.type);if(d.model==='board')for(const g of groupPins(d.pins))for(const p of g.slice(1))unite(c.id+':'+g[0],c.id+':'+p);if(d.kind==='hbridge')for(const q of ['GND2','GND3','GND4'])unite(c.id+':GND1',c.id+':'+q);if(d.model==='mcu'){const groups=c.type.startsWith('microbit')?[['D0','A0']]:c.type==='uno'?[['GND','GND2','GND3'],['SDA','A4'],['SCL','A5']]:[['GND','GND2','GND3','GND4'],['3V3','3V3B','3V3C']];for(const g of groups)for(const p of g.slice(1))unite(c.id+':'+g[0],c.id+':'+p);}}
 const nets=new Map();for(const e of endpoints){const r=find(e);if(!nets.has(r))nets.set(r,[]);nets.get(r).push(e);}
 const names=new Map();let seq=1;for(const [r,es] of nets){names.set(r,'N'+String(seq++).padStart(2,'0'));}
 let parts=circuit.components.filter(c=>byId(c.type).model!=='board');let cols=Math.min(3,Math.max(1,parts.length)),rows=Math.ceil(parts.length/cols),width=1100,height=Math.max(520,175+rows*270+Math.ceil(nets.size/2)*24);
 let obj=[],ports=new Map();const tx=(x,y,s,size=14,anchor='middle',fill='#203742')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="ui-monospace,monospace" font-size="${size}" fill="${fill}">${esc(s)}</text>`;
 const ln=(x,y,a,b)=>`<path d="M${x} ${y} L${a} ${b}" stroke="#25796e" stroke-width="2" fill="none"/>`;
 const rect=(x,y,w,h,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fdfcf8" stroke="#293e46" stroke-width="2"/>`;
 const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fdfcf8" stroke="#293e46" stroke-width="2"/>`;
 const tag=(x,y,e,side)=>{const root=find(e),label=names.get(root);if(!label)return;if(!ports.has(root))ports.set(root,[]);ports.get(root).push({x:x+side*35,y,side});obj.push(ln(x,y,x+side*35,y),`<circle cx="${x+side*35}" cy="${y}" r="3" fill="#25796e"/>`,tx(x+side*40,y-5,label,12,side===1?'start':'end','#25796e'));};
 obj.push(`<rect width="${width}" height="${height}" fill="#f9faf7"/><rect x="22" y="22" width="${width-44}" height="${height-44}" fill="none" stroke="#a9b5b3"/>`,tx(52,62,circuit.title,22,'start'),tx(width-50,60,'ONDJANGO / ESQUEMA ELÉTRICO',13,'end','#55766d'));
 parts.forEach((c,i)=>{
  const d=byId(c.type),x=70+i%cols*(width-140)/cols+(width-140)/cols/2,y=140+Math.floor(i/cols)*270;
  obj.push(tx(x,y-33,c.id+' · '+d.name,14));
  const two=['resistor','ldr','led','diode','source','generator','motor','switch','meter','oscilloscope','capacitor','inductor','zener','speaker','buzzer','lamp','variableResistor','photodiode'].includes(d.model);
  if(two){
   let a=x-42,b=x+42,cy=y+48;obj.push(ln(x-77,cy,a,cy),ln(b,cy,x+77,cy));
   if(['resistor','ldr','variableResistor','photodiode'].includes(d.model)){obj.push(rect(a,cy-12,84,24));if(d.model==='ldr')obj.push(`<path d="M${x-32} ${cy-35} l18 15 m-6 -18 l18 15" stroke="#293e46" fill="none" stroke-width="2"/>`);obj.push(tx(x,cy+35,String(c.props.ohms||'')+' Ω',12));}
   else if(d.model==='capacitor'){obj.push(ln(a,cy,x-8,cy),ln(x+8,cy,b,cy),`<path d="M${x-8} ${cy-28} V${cy+28} M${x+8} ${cy-28} V${cy+28}" stroke="#293e46" stroke-width="3"/>`,tx(x,cy+46,c.props.uf+' µF',12));}
   else if(d.model==='inductor'){obj.push(`<path d="M${a} ${cy} q10 -25 20 0 q10 -25 20 0 q10 -25 20 0 q10 -25 20 0 l4 0" fill="none" stroke="#293e46" stroke-width="2"/>`,tx(x,cy+34,c.props.mh+' mH',12));}
   else if(['led','diode','zener'].includes(d.model)){obj.push(ln(a,cy,x-24,cy),ln(x+20,cy,b,cy),`<path d="M${x-24} ${cy-22} L${x+20} ${cy} L${x-24} ${cy+22} Z M${x+20} ${cy-25} V${cy+25}" stroke="#293e46" fill="#fffdf7" stroke-width="2"/>`);if(d.model==='led')obj.push(`<path d="M${x+8} ${cy-26} l16 -16 m-5 18 l16 -16" stroke="#293e46" stroke-width="2" fill="none"/>`);}
   else if(d.model==='switch'){obj.push(ln(a,cy,x-27,cy),ln(x+27,cy,b,cy),circle(x-27,cy,4),circle(x+27,cy,4),`<path d="M${x-27} ${cy} L${x+22} ${c.props.closed?cy:cy-24}" stroke="#293e46" stroke-width="3"/>`);}
   else {obj.push(ln(a,cy,x-40,cy),ln(x+40,cy,b,cy),circle(x,cy,40),tx(x,cy+5,({source:'±',generator:'∿',motor:'M',meter:'V',oscilloscope:'∿',speaker:'S',buzzer:'BZ',lamp:'×'})[d.model],26));}
   let p=d.pins[0],q=d.pins[1];obj.push(tx(x-67,cy+20,p,11),tx(x+67,cy+20,q,11));tag(x-77,cy,c.id+':'+p,-1);tag(x+77,cy,c.id+':'+q,1);
  }else{
   let pins=d.pins.filter(p=>endpoints.has(c.id+':'+p));if(!pins.length)pins=d.pins.slice(0,8);
   let count=Math.ceil(pins.length/2),step=Math.min(20,180/Math.max(1,count)),h=Math.max(66,count*step+16),xx=x-55,yy=y-8;obj.push(rect(xx,yy,110,h,5));
   pins.forEach((p,j)=>{let r=j>=count,cy=yy+12+(r?j-count:j)*step,px=r?xx+110:xx;obj.push(ln(px,cy,px+(r?16:-16),cy),tx(px+(r?-7:7),cy+4,p,11,r?'end':'start'));tag(px+(r?16:-16),cy,c.id+':'+p,r?1:-1);});
  }
 });
 // Where exactly two opposing ports lie in neighbouring symbol columns,
 // draw a direct orthogonal connection; other nets keep unambiguous labels.
 const traces=[];
 for(const a of ports.values())if(a.length===2){
  const [l,r]=a.slice().sort((x,y)=>x.x-y.x);
  const mid=(l.x+r.x)/2;
  if(l.side===1&&r.side===-1&&r.x-l.x>12&&r.x-l.x<220&&Math.abs(l.y-r.y)<95)
   traces.push(`<path d="M${l.x} ${l.y} H${mid} V${r.y} H${r.x}" stroke="#25796e" stroke-width="1.6" fill="none"/>`);
 }
 obj.splice(3,0,...traces);
 let yy=140+rows*270;obj.push(tx(52,yy-15,'REDES ELÉTRICAS · terminais com a mesma etiqueta estão ligados',14,'start'));
 let j=0;for(const [r,es] of nets){let x=j%2?565:52,y=yy+Math.floor(j/2)*24;const short=es.filter(e=>!byId(circuit.components.find(c=>e.startsWith(c.id+':'))?.type)?.model?.includes('board'));let label=(short.length?short:es).join(' · ');if(label.length>63)label=label.slice(0,60)+'…';obj.push(tx(x,y,names.get(r)+'  '+label,11,'start'));j++;}
 obj.push(tx(52,height-39,'Modelo educativo · não utilizar como projeto de instalação real',10,'start','#667f79'));
 return `<svg xmlns="http://www.w3.org/2000/svg" class="el-schematic-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Esquema elétrico"><title>${esc(circuit.title)}</title>${obj.join('')}</svg>`;
}
