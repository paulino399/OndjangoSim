import {createProject,validateProject,duplicateProject,normalizeMetadata} from './project.js';
export const PROJECT_KEY='industriallab.projects.v1';
export const PREF_KEY='industriallab.preferences.v1';
export class ProjectRepository {
  constructor(storage, key=PROJECT_KEY){this.storage=storage; this.key=key;}
  list(){
    const raw=this.storage.getItem(this.key);
    if(raw===null)return [];
    let list;
    try{list=JSON.parse(raw);}catch{throw Error('Os dados locais estão danificados. Não foram sobrescritos.');}
    if(!Array.isArray(list))throw Error('O armazenamento local tem um formato inválido.');
    list.forEach(validateProject);
    if(new Set(list.map(p=>p.id)).size!==list.length)throw Error('Identificadores de projetos duplicados.');
    return list;
  }
  write(list){
    list.forEach(validateProject);
    if(new Set(list.map(p=>p.id)).size!==list.length)throw Error('Identificadores de projetos duplicados.');
    try{this.storage.setItem(this.key,JSON.stringify(list));}catch{throw Error('Não foi possível guardar. Verifique o espaço e as permissões do navegador.');}
  }
  get(id){return this.list().find(p=>p.id===id)||null;}
  add(data){const p=createProject(data);this.write([...this.list(),p]);return p;}
  update(id,data){
    const list=this.list();const old=list.find(p=>p.id===id);
    if(!old)throw Error('Projeto não encontrado.');
    const p={...old,...normalizeMetadata({...old,...data}),updatedAt:new Date().toISOString()};
    this.write(list.map(x=>x.id===id?p:x));return p;
  }
  remove(id){const list=this.list();if(!list.some(p=>p.id===id))throw Error('Projeto não encontrado.');this.write(list.filter(p=>p.id!==id));}
  duplicate(id){const original=this.get(id);if(!original)throw Error('Projeto não encontrado.');const p=duplicateProject(original);this.write([...this.list(),p]);return p;}
  import(p){validateProject(p);const list=this.list(); const incoming=list.some(x=>x.id===p.id)?duplicateProject(p):structuredClone(p);this.write([...list,incoming]);return incoming;}
  saveModules(id,modules){const list=this.list();const old=list.find(p=>p.id===id);if(!old)throw Error('Projeto não encontrado.');const p={...old,modules:structuredClone(modules),updatedAt:new Date().toISOString()};this.write(list.map(x=>x.id===id?p:x));return p;}
}
export function getPreferences(storage){
  try{const p=JSON.parse(storage.getItem(PREF_KEY)||'{}');return {theme:p.theme==='light'?'light':'dark',recentComponents:Array.isArray(p.recentComponents)?p.recentComponents.filter(x=>typeof x==='string').slice(0,6):[]};}catch{return {theme:'dark',recentComponents:[]};}
}
export function savePreferences(storage,p){try{storage.setItem(PREF_KEY,JSON.stringify(p));}catch{throw Error('Não foi possível guardar as preferências.');}}
