export const MAX_MODEL_BYTES=24*1024*1024;
export const BUILTIN_MODELS=[
 {id:'builtin:pump-skid',name:'SK-20 · Bomba centrífuga detalhada',file:'pump-skid.glb',type:'pump',mode:'loop'},
 {id:'builtin:smart-valve',name:'MV-20 · Válvula motorizada',file:'smart-valve.glb',type:'valve',mode:'state'},
 {id:'builtin:servo-motor',name:'SM-20 · Motor elétrico com ventilação',file:'servo-motor.glb',type:'motor',mode:'loop'}
];
export const validModelId=id=>typeof id==='string'&&(BUILTIN_MODELS.some(m=>m.id===id)||/^local:[0-9a-f]{64}$/.test(id));
export function validateAssetRef(a){return !!a&&typeof a==='object'&&validModelId(a.id)&&typeof a.name==='string'&&a.name.length>0&&a.name.length<=100&&['stretch','uniform'].includes(a.fit)&&[0,90,180,270].includes(a.rotation)&&Number.isInteger(a.clip)&&a.clip>=-1&&a.clip<=63&&(a.mode===undefined||['loop','state'].includes(a.mode));}
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
const allowedExtensions=new Set(['KHR_materials_unlit','KHR_materials_clearcoat','KHR_materials_transmission','KHR_materials_ior','KHR_materials_specular','KHR_materials_sheen','KHR_materials_emissive_strength','KHR_materials_volume','KHR_materials_anisotropy','KHR_texture_transform','KHR_mesh_quantization','KHR_materials_iridescence','KHR_materials_dispersion','EXT_mesh_gpu_instancing']);
const dataURI=/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/(?:png|jpeg|webp));base64,[A-Za-z0-9+/=\r\n]+$/;
export function inspectModel(bytes,name='model.glb'){
 const a=bytes instanceof ArrayBuffer?new Uint8Array(bytes):new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 assert(a.byteLength>20&&a.byteLength<=MAX_MODEL_BYTES,'Modelo vazio ou superior a 24 MB.');
 const ext=name.split('.').pop().toLowerCase();assert(['glb','gltf'].includes(ext),'Use um ficheiro GLB ou glTF 2.0 auto-contido.');
 let j,binLength=0;
 try{
  if(ext==='glb'){
   const v=new DataView(a.buffer,a.byteOffset,a.byteLength);assert(v.getUint32(0,true)===0x46546c67&&v.getUint32(4,true)===2&&v.getUint32(8,true)===a.length,'Cabeçalho GLB 2.0 inválido.');
   const len=v.getUint32(12,true);assert(v.getUint32(16,true)===0x4e4f534a&&len>0&&20+len<=a.length,'Chunk JSON GLB inválido.');
   j=JSON.parse(new TextDecoder().decode(a.slice(20,20+len)).trim());let off=20+len;while(off<a.length){assert(off+8<=a.length,'Chunk GLB incompleto.');const n=v.getUint32(off,true),type=v.getUint32(off+4,true);assert(off+8+n<=a.length,'Chunk GLB fora do ficheiro.');if(type===0x004e4942){assert(binLength===0,'GLB contém múltiplos chunks binários.');binLength=n;}off+=8+n;}
  }else j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));
 }catch(e){throw Error('Modelo 3D inválido: '+e.message);}
 assert(j&&j.asset?.version==='2.0','O ficheiro deve usar glTF 2.0.');
 const arr=(key,max)=>{const a=j[key]??[];assert(Array.isArray(a)&&a.length<=max,'Limite do modelo: '+key);return a;};
 const nodes=arr('nodes',3000),meshes=arr('meshes',1000),accessors=arr('accessors',5000),buffers=arr('buffers',64),views=arr('bufferViews',6000),images=arr('images',128),animations=arr('animations',64);
 assert(meshes.length>0&&nodes.length>0,'O modelo não contém geometria.');
 for(const ext of arr('extensionsRequired',40))assert(allowedExtensions.has(ext),'Extensão glTF não suportada: '+ext+'. Exporte sem compressão externa.');
 for(const [i,b] of buffers.entries()){
  assert(Number.isInteger(b.byteLength)&&b.byteLength>=0&&b.byteLength<=MAX_MODEL_BYTES,'Buffer inválido.');
  if(b.uri===undefined)assert(ext==='glb'&&i===0&&b.byteLength<=binLength,'Buffer externo ausente. Converta para GLB.');
  else assert(typeof b.uri==='string'&&dataURI.test(b.uri)&&b.uri.startsWith('data:application/'),'Buffers externos bloqueados. Exporte GLB auto-contido.');
 }
 for(const v of views)assert(Number.isInteger(v.buffer)&&buffers[v.buffer]&&Number.isInteger(v.byteLength)&&v.byteLength>=0&&Number.isInteger(v.byteOffset??0)&&(v.byteOffset??0)>=0&&(v.byteOffset??0)+v.byteLength<=buffers[v.buffer].byteLength,'BufferView inválida.');
 for(const im of images){if(im.uri!==undefined)assert(typeof im.uri==='string'&&dataURI.test(im.uri)&&im.uri.startsWith('data:image/'),'Texturas externas bloqueadas. Exporte GLB auto-contido.');else assert(['image/png','image/jpeg','image/webp'].includes(im.mimeType)&&Number.isInteger(im.bufferView)&&views[im.bufferView],'Textura incorporada inválida.');}
 for(const a of accessors)assert(Number.isInteger(a.count)&&a.count>=0&&a.count<=2e6,'Accessor glTF demasiado grande.');
 let vertices=0,primitives=0;
 for(const mesh of meshes){assert(Array.isArray(mesh.primitives)&&mesh.primitives.length<=250,'Primitivas inválidas.');for(const p of mesh.primitives){primitives++;const pos=accessors[p.attributes?.POSITION];assert(pos&&pos.type==='VEC3','Geometria sem posição válida.');vertices+=pos.count;}}
 assert(vertices<=2e6&&primitives<=2500,'Modelo demasiado complexo (máximo 2 milhões de vértices e 2 500 primitivas).');
 // Restrict all URI properties, including unusual extension payloads; do not make external requests.
 const inspect=(x,depth=0)=>{assert(depth<80,'Estrutura glTF demasiado profunda.');if(x&&typeof x==='object'){for(const [k,v] of Object.entries(x)){assert(!['__proto__','constructor','prototype'].includes(k),'Chave glTF inválida.');if(k==='uri')assert(typeof v==='string'&&dataURI.test(v),'URI externa não permitida.');inspect(v,depth+1);}}};inspect(j);
 // Node hierarchy must be acyclic, with valid children.
 const trail=new Set(),done=new Set(),visit=i=>{assert(Number.isInteger(i)&&nodes[i],'Nó glTF inválido.');assert(!trail.has(i),'Hierarquia glTF cíclica.');if(done.has(i))return;trail.add(i);for(const n of nodes[i].children||[])visit(n);trail.delete(i);done.add(i);};for(let i=0;i<nodes.length;i++)visit(i);
 return {format:ext,vertices,primitives,clips:animations.map((a,i)=>String(a.name||'Animação '+(i+1)).slice(0,100)),bytes:a.byteLength};
}
