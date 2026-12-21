/** V2.1 equipment catalog and virtual installation geometry. Units: m, s. */
export const CONSTRUCTION_TYPES={
 'pneumatic-cylinder':{label:'Cilindro pneumático de dupla ação',size:[2.0,.48,.65],color:'#a9c2ce',control:''},
 'hydraulic-cylinder':{label:'Cilindro hidráulico de dupla ação',size:[2.5,.65,.85],color:'#7892a7',control:''},
 'pneumatic-valve':{label:'Distribuidor eletropneumático',size:[.85,.58,.65],color:'#41859e',control:'Q'},
 'hydraulic-valve':{label:'Distribuidor eletro-hidráulico',size:[1.15,.85,.85],color:'#b79147',control:'Q'},
 'air-preparation':{label:'Unidade de preparação de ar FRL',size:[1.25,.48,1.15],color:'#5c92a5',control:''},
 'hydraulic-unit':{label:'Central hidráulica',size:[2.1,1.25,1.5],color:'#446b83',control:'Q'},
 'gearbox':{label:'Redutor mecânico',size:[1.1,.9,.95],color:'#447a9f',control:'Q'},
 'belt-drive':{label:'Transmissão por correia',size:[1.7,.7,.95],color:'#687d86',control:'Q'},
 'linear-slide':{label:'Guia linear motorizada',size:[2.5,.8,.55],color:'#527d99',control:'Q'},
 'bearing':{label:'Mancal e rolamento',size:[.65,.45,.6],color:'#a0a9ad',control:''},
 'workbench':{label:'Bancada de manutenção',size:[2.2,1.0,1.1],color:'#587e97',control:''},
 'lift-table':{label:'Mesa elevatória de tesoura',size:[2.1,1.4,1.35],color:'#d2a742',control:'Q'}
};
const SYSTEMS={
 pneumatic:new Set(['compressor','pneumatic-cylinder','pneumatic-valve','air-preparation']),
 hydraulic:new Set(['hydraulic-unit','hydraulic-cylinder','hydraulic-valve']),
 mechanical:new Set(['motor','gearbox','belt-drive','linear-slide','bearing','workbench','lift-table']),
 transport:new Set(['conveyor','source','sink','crate','bottle','bottle-source','agv','forklift','truck','dock','pallet','rack','robot','pusher','packer']),
 process:new Set(['tank','pump','valve','centrifuge','filter','heat-exchanger','pipe','mixer','washer','inspector','filler','capper','labeler']),
 control:new Set(['sensor','button','lamp','cabinet','hmi-terminal','transformer','gantry','wall','fence'])
};
export const CATEGORIES=[['all','Todos'],['pneumatic','Pneumática'],['hydraulic','Hidráulica'],['mechanical','Mecânica'],['transport','Transporte e logística'],['process','Processos e fluidos'],['control','Controlo e infraestrutura']];
export function categoryOf(type){return Object.keys(SYSTEMS).find(k=>SYSTEMS[k].has(type))||'control';}
export const cellPresets={
 pneumatic:{label:'Bancada pneumática',width:10,depth:5,parts:[
  ['compressor',1.3,1.3],['air-preparation',3.3,1.3],['pneumatic-valve',5.0,1.3],['pneumatic-cylinder',7.4,1.3],['workbench',4.6,3.8]
 ],circuit:{kind:'pneumatic',source:0,regulator:1,valve:2,cylinder:3}},
 hydraulic:{label:'Bancada hidráulica',width:10,depth:5,parts:[
  ['hydraulic-unit',1.6,1.5],['hydraulic-valve',4.2,1.5],['hydraulic-cylinder',7.2,1.5],['workbench',4.6,3.8]
 ],circuit:{kind:'hydraulic',source:0,valve:1,cylinder:2}},
 mechanical:{label:'Transmissões mecânicas',width:10,depth:5,parts:[
  ['motor',1.3,1.4],['gearbox',3.05,1.4],['belt-drive',5.1,1.4],['bearing',6.9,1.4],['linear-slide',3.1,3.7],['lift-table',7.25,3.7]
 ]},
 conveyor:{label:'Módulo de transporte',width:12,depth:5,parts:[
  ['source',1.4,2.5],['conveyor',5.8,2.5,{width:7.8}],['sensor',7.7,2.5],['sink',10.6,2.5],['lamp',10.6,1]
 ]}
};
export const snap=(n,grid=.5)=>Math.round(n/grid)*grid;
export function footprint(o){const rot=o.rotation===90||o.rotation===270,w=rot?o.depth:o.width,d=rot?o.width:o.depth;return {l:o.x-w/2,r:o.x+w/2,t:o.z-d/2,b:o.z+d/2};}
export function fits(a,f){return a.l>=-1e-8&&a.r<=f.width+1e-8&&a.t>=-1e-8&&a.b<=f.depth+1e-8;}
export function intersects(a,b){return a.l<b.r-1e-7&&a.r>b.l+1e-7&&a.t<b.b-1e-7&&a.b>b.t+1e-7;}
export function placeAt(f,o,x,z,{grid=.5,rotation=0,allowOverlap=false}={}){
 if(![.25,.5,1,2].includes(grid)||![0,90,180,270].includes(rotation)||![x,z].every(Number.isFinite))throw Error('Posição ou grelha inválida.');
 const p={...o,x:snap(x,grid),z:snap(z,grid),rotation};if(!fits(footprint(p),f))throw Error('A instalação ultrapassa o piso. Escolha outra posição.');
 if(!allowOverlap&&f.objects.some(q=>q.id!==p.id&&intersects(footprint(q),footprint(p))))throw Error('Espaço ocupado. Escolha outra posição ou permita sobreposição intencional.');
 return p;
}
export function installPreset(f,key,x,z,create,{grid=.5}={}){
 const preset=cellPresets[key];if(!preset)throw Error('Módulo desconhecido.');
 x=snap(x,grid);z=snap(z,grid);
 const rect={l:x,r:x+preset.width,t:z,b:z+preset.depth};
 if(!fits(rect,f)||f.objects.some(o=>intersects(rect,footprint(o))))throw Error('O módulo necessita de uma área livre de '+preset.width+' × '+preset.depth+' m; escolha o canto superior esquerdo.');
 if(f.objects.length+preset.parts.length>200)throw Error('Limite de 200 equipamentos.');
 const list=preset.parts.map(([type,dx,dz,extra],i)=>({...create(type,f.objects.length+i),x:x+dx,z:z+dz,...extra}));
 if(list.some(o=>!fits(footprint(o),f)))throw Error('Módulo fora do piso.');
 return {objects:list,circuit:preset.circuit?{kind:preset.circuit.kind,source:list[preset.circuit.source].id,valve:list[preset.circuit.valve].id,cylinder:list[preset.circuit.cylinder].id,...(preset.circuit.regulator!==undefined?{regulator:list[preset.circuit.regulator].id}:{})}:null};
}

/** Shared floor-plan and WebGL preview, in canonical floor coordinates. */
export function placementRect(f,v,x,z,catalog){
 if(!v||v.mode==='select')return null;x=snap(x,v.grid);z=snap(z,v.grid);
 let rect;if(v.mode==='preset'){const q=cellPresets[v.preset];if(!q)return null;rect={l:x,r:x+q.width,t:z,b:z+q.depth};}
 else{const q=catalog[v.type];if(!q)return null;const turn=[90,270].includes(v.rotation),w=turn?q.size[1]:q.size[0],d=turn?q.size[0]:q.size[1];rect={l:x-w/2,r:x+w/2,t:z-d/2,b:z+d/2};}
 const valid=fits(rect,f)&&((v.mode==='place'&&v.allowOverlap)||!f.objects.some(o=>intersects(rect,footprint(o))));
 return {rect,x,z,valid};
}
