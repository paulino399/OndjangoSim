import {BUILTIN_MODELS,inspectModel,MAX_MODEL_BYTES,validModelId} from './format.js';
const DB='industriallab.models.v2',STORE='assets';
function db(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error('Não foi possível abrir a biblioteca 3D local.'));});}
async function trans(mode,fn){const d=await db();return new Promise((ok,no)=>{const tx=d.transaction(STORE,mode),r=fn(tx.objectStore(STORE));let v;r.onsuccess=()=>v=r.result;r.onerror=()=>no(r.error);tx.oncomplete=()=>{d.close();ok(v);};tx.onabort=()=>{d.close();no(tx.error||Error('Não foi possível guardar o modelo.'));};});}
export async function listModels(){const own=await trans('readonly',s=>s.getAll());return [...BUILTIN_MODELS.map(m=>({...m,builtin:true})),...own.map(({blob,...m})=>m)];}
export async function modelInfo(id){if(!validModelId(id))throw Error('Identificador de modelo inválido.');const m=BUILTIN_MODELS.find(m=>m.id===id);if(m)return {...m,builtin:true};const r=await trans('readonly',s=>s.get(id));if(!r)throw Error('Modelo não instalado neste navegador. Reimporte o ficheiro original.');return r;}
export async function modelBytes(id){const m=await modelInfo(id);if(m.builtin){const r=await fetch('/public/models/'+m.file);if(!r.ok)throw Error('Modelo integrado indisponível.');return {name:m.file,bytes:await r.arrayBuffer(),m};}return {name:m.name,bytes:await m.blob.arrayBuffer(),m};}
export async function importModel(file,{verify}={}){
 if(!file||file.size>MAX_MODEL_BYTES)throw Error('Selecione um GLB/glTF até 24 MB.');
 const bytes=await file.arrayBuffer(),meta=inspectModel(bytes,file.name);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join(''),id='local:'+hash;
 const existing=await trans('readonly',s=>s.get(id));if(existing)return {...existing,blob:undefined};
 const assets=await listModels(),local=assets.filter(a=>!a.builtin);if(local.length>=50||local.reduce((n,a)=>n+a.bytes,0)+file.size>150*1024*1024)throw Error('Biblioteca local cheia (50 modelos/150 MB).');
 if(verify)await verify(bytes,file.name);
 const entry={id,name:file.name.length<=100?file.name:file.name.slice(0,95)+"."+meta.format,...meta,createdAt:new Date().toISOString(),blob:file};await trans('readwrite',s=>s.put(entry));return {...entry,blob:undefined};
}
export async function removeModel(id){if(!/^local:[0-9a-f]{64}$/.test(id))throw Error('Os modelos do catálogo integrado não podem ser eliminados.');return trans('readwrite',s=>s.delete(id));}
