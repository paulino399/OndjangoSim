import {materialRecord} from './index.js';
const DB='industriallab-course-library',STORE='materials';
function openDB(){return new Promise((ok,fail)=>{if(!globalThis.indexedDB){fail(Error('Armazenamento de materiais indisponível.'));return;}const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'});};r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error||Error('Não foi possível abrir a biblioteca.'));r.onblocked=()=>fail(Error('Feche outras janelas do IndustrialLab e tente novamente.'));});}
async function request(mode,fn){const db=await openDB();return new Promise((ok,fail)=>{const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));let result; r.onsuccess=()=>{result=r.result;};r.onerror=()=>{};tx.oncomplete=()=>{db.close();ok(result);};tx.onabort=tx.onerror=()=>{db.close();fail(tx.error||r.error||Error('Falha no armazenamento.'));};});}
export async function listMaterials(){const rows=await request('readonly',s=>s.getAll());return rows.map(({blob,...m})=>m).sort((a,b)=>b.date.localeCompare(a.date));}
export const getMaterial=id=>request('readonly',s=>s.get(id));
export async function addMaterial(file,category,title){const row=materialRecord(file,category,title);await request('readwrite',s=>s.add(row));const {blob,...info}=row;return info;}
export const removeMaterial=id=>request('readwrite',s=>s.delete(id));
