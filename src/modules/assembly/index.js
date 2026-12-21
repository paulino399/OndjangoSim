import {componentById} from '../../data/components.js';
export const moduleId='assembly',implemented=true;
export const newCabinet=()=>({width:600,height:800,depth:220});
export const dimensions=ref=>['CPU','COM','EXP','DI','DO','AI','AO'].includes(ref)?[72,100]:['KM','KA','FR','KT'].includes(ref)?[50,90]:['PS','T'].includes(ref)?[90,110]:['QF','FU','QS','MP'].includes(ref)?[36,85]:['N','PE'].includes(ref)?[15,65]:[45,60];
export function ensureCabinet(a){if(!a.cabinet)a.cabinet=newCabinet();return a.cabinet;}
export function addRail(a,y){
 const c=ensureCabinet(a),rail={id:crypto.randomUUID(),x:40,y:Math.round(y||120),width:c.width-80};a.rails.push(rail);return rail;
}
export function placeAssembly(a,ref,railId){
 if(!componentById(ref))throw Error('Componente desconhecido.');
 const rail=a.rails.find(r=>r.id===railId);if(!rail)throw Error('Adicione e selecione uma calha DIN.');
 const [width,height]=dimensions(ref),others=a.components.filter(c=>c.railId===railId).sort((a,b)=>a.x-b.x);let x=rail.x;
 for(const c of others){if(x+width<=c.x)break;x=Math.max(x,c.x+c.width+3);}
 if(x+width>rail.x+rail.width)throw Error('Não há espaço livre na calha selecionada.');
 const c={id:crypto.randomUUID(),ref,label:ref+'-'+(a.components.length+1),railId,x,y:rail.y-height/2,width,height,depth:60};a.components.push(c);return c;
}
export function validateAssembly(a){
 const errors=[],warnings=[];if(!a.cabinet)return {valid:true,errors,warnings:['Crie um quadro.']};const b=a.cabinet;
 if(![b.width,b.height,b.depth].every(x=>Number.isFinite(x)&&x>=100&&x<=2500))errors.push('Dimensões do quadro inválidas (100–2500 mm).');
 for(const r of a.rails)if(![r.x,r.y,r.width].every(Number.isFinite)||r.x<0||r.y<30||r.y>b.height-30||r.width<=0||r.x+r.width>b.width)errors.push('Calha fora do quadro.');
 for(const c of a.components){
  const rail=a.rails.find(r=>r.id===c.railId);
  if(!rail||c.x<rail.x||c.x+c.width>rail.x+rail.width||Math.abs(c.y+c.height/2-rail.y)>1||c.y<0||c.y+c.height>b.height||c.depth>b.depth)errors.push(c.label+' fora da calha ou do quadro.');
  if(!componentById(c.ref))errors.push('Componente desconhecido: '+c.label);
  for(const other of a.components)if(c.id<other.id&&c.x<other.x+other.width&&c.x+c.width>other.x&&c.y<other.y+other.height&&c.y+c.height>other.y)errors.push(c.label+' sobrepõe '+other.label+'.');
 }
 if(new Set(a.components.map(c=>c.label)).size!==a.components.length)errors.push('Etiquetas duplicadas.');
 for(const w of a.connections){const c1=a.components.find(c=>c.id===w.a),c2=a.components.find(c=>c.id===w.b);if(!c1||!c2||c1.id===c2.id||!componentById(c1.ref)?.terminals.includes(w.ta)||!componentById(c2.ref)?.terminals.includes(w.tb))errors.push('Cabo com extremos inválidos.');}
 if(!a.rails.length)warnings.push('Sem calhas DIN.');
 return {valid:!errors.length,errors,warnings};
}
export function removeAssembly(a,id){a.components=a.components.filter(c=>c.id!==id);a.connections=a.connections.filter(w=>w.a!==id&&w.b!==id);}
