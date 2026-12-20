import {validateModuleShape} from './module-shape.js';
export const SCHEMA_VERSION = 1;
export const TYPES = Object.freeze([
  ['installation','Instalação elétrica'],['motor','Comando de motores'],['plc','Automação PLC'],
  ['conveyor','Transportador industrial'],['pump','Controlo de bombas'],['process','Processo industrial'],['custom','Projeto personalizado']
]);
export const typeLabel = type => TYPES.find(([id])=>id===type)?.[1] || 'Personalizado';
const knownType = t => TYPES.some(([id])=>id===t);
const str = (v,max) => typeof v==='string' && v.length<=max;
const date = v => typeof v==='string' && Number.isFinite(Date.parse(v));
const plainObject = v => !!v && typeof v==='object' && !Array.isArray(v);
const safeData = (value,depth=0) => {
  if(depth>32) return false;
  if(value===null || ['string','boolean'].includes(typeof value)) return true;
  if(typeof value==='number') return Number.isFinite(value);
  if(Array.isArray(value)) return value.length<=10000 && value.every(v=>safeData(v,depth+1));
  if(!plainObject(value)) return false;
  return Object.keys(value).length<=1000 && Object.keys(value).every(k=>!['__proto__','constructor','prototype'].includes(k)&&safeData(value[k],depth+1));
};
export function emptyModules(){
  return {
    electrical:{control:{components:[],connections:[]},power:{components:[],connections:[]}},
    plc:{language:'LD',networks:[],variables:[],st:'',steps:[]},assembly:{cabinet:null,rails:[],components:[],connections:[]},
    simulation:{equipment:[],settings:{cycleMs:100}},io:{mappings:[]}
  };
}
export function normalizeMetadata(data){
  const name=typeof data.name==='string'?data.name.trim():'';
  const description=typeof data.description==='string'?data.description.trim():'';
  if(!name || name.length>100) throw Error('O nome deve ter entre 1 e 100 caracteres.');
  if(description.length>1000) throw Error('A descrição não pode exceder 1000 caracteres.');
  if(!knownType(data.type)) throw Error('Selecione um tipo de projeto válido.');
  return {name,description,type:data.type};
}
export function createProject(data, now=new Date().toISOString(), id=crypto.randomUUID()){
  return {schemaVersion:SCHEMA_VERSION,id,...normalizeMetadata(data),createdAt:now,updatedAt:now,modules:emptyModules()};
}
export function validateProject(p){
  if(!plainObject(p) || p.schemaVersion!==SCHEMA_VERSION) throw Error('Versão de projeto inválida ou não suportada.');
  if(!safeData(p)) throw Error('Estrutura JSON inválida.');
  if(!str(p.id,100)||!p.id.trim()||!str(p.name,100)||!str(p.description,1000)||!date(p.createdAt)||!date(p.updatedAt)) throw Error('Metadados de projeto inválidos.');
  normalizeMetadata(p);
  const m=p.modules;
  const arrayFields=(obj,fields)=>plainObject(obj) && fields.every(s=>Array.isArray(obj[s]));
  if(!plainObject(m)||!plainObject(m.electrical)||!arrayFields(m.electrical.control,['components','connections'])||
      !arrayFields(m.electrical.power,['components','connections'])||!arrayFields(m.plc,['networks','variables'])||!['LD','FBD','ST','SFC','LD_GRAPH','FBD_GRAPH','GRAFCET'].includes(m.plc.language)||(m.plc.st!==undefined&&typeof m.plc.st!=='string')||(m.plc.steps!==undefined&&!Array.isArray(m.plc.steps))||
      !arrayFields(m.assembly,['rails','components','connections'])||!(m.assembly.cabinet===null||plainObject(m.assembly.cabinet))||
      !arrayFields(m.simulation,['equipment'])||!plainObject(m.simulation.settings)||!Number.isFinite(m.simulation.settings.cycleMs)||m.simulation.settings.cycleMs<=0||
      !arrayFields(m.io,['mappings'])) throw Error('Estrutura dos módulos inválida.');
  validateModuleShape(m);
  return true;
}
export function parseProject(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>5*1024*1024) throw Error('O ficheiro excede o limite de 5 MB.');
  let p;
  try {p=JSON.parse(text);}catch{throw Error('O ficheiro não é um JSON válido.');}
  validateProject(p);
  return p;
}
export function exportProject(p){validateProject(p); return JSON.stringify(p,null,2);}
export function duplicateProject(p, {id=crypto.randomUUID(),now=new Date().toISOString(),name=p.name.slice(0,89)+' (cópia)'}={}){
  validateProject(p);
  return {...structuredClone(p),...normalizeMetadata({...p,name}),id,createdAt:now,updatedAt:now};
}
export function queryProjects(projects,{search='',type='all',sort='recent'}={}){
  const simplify=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const q=simplify(search.trim());
  return projects.filter(p=>(type==='all'||p.type===type)&&simplify([p.name,p.description,typeLabel(p.type)].join(' ')).includes(q)).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'pt'):sort==='oldest'?a.updatedAt.localeCompare(b.updatedAt):b.updatedAt.localeCompare(a.updatedAt));
}
