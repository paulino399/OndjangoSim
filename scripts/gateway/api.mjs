import {readFile} from 'node:fs/promises';
import {validateTargets,readTarget} from './readers.mjs';
export async function createGateway(configPath){
 const targets=configPath?validateTargets(JSON.parse(await readFile(configPath,'utf8'))):[],enabled=!!configPath;let busy=false,lastStart=0;
 const reply=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
 return async(req,res,url)=>{
  if(!url.pathname.startsWith('/api/gateway/'))return false;
  const host=req.headers.host||'',origin=req.headers.origin;
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)||origin&&origin!=='http://'+host){reply(res,403,{error:'Acesso local e mesma origem obrigatórios.'});return true;}
  if(url.pathname==='/api/gateway/targets'&&req.method==='GET'){reply(res,200,{enabled,targets:targets.map(({id,name,protocol})=>({id,name,protocol}))});return true;}
  if(!enabled){reply(res,403,{error:'Gateway desativado. Configure explicitamente --gateway.'});return true;}
  if(url.pathname!=='/api/gateway/read'||req.method!=='POST'||req.headers['x-industriallab-lab']!=='1'||!String(req.headers['content-type']).startsWith('application/json')){reply(res,403,{error:'Operação não autorizada.'});return true;}
  let raw='';try{for await(const chunk of req){raw+=chunk;if(raw.length>1024){reply(res,413,{error:'Pedido demasiado grande.'});return true;}}const b=JSON.parse(raw);if(Object.keys(b).length!==1||typeof b.id!=='string')throw Error('Apenas ID de destino autorizado.');const target=targets.find(t=>t.id===b.id);if(!target)throw Error('Destino não autorizado.');
   if(busy||Date.now()-lastStart<500){reply(res,429,{error:'Aguarde a leitura anterior.'});return true;}busy=true;lastStart=Date.now();const start=performance.now();try{const value=await readTarget(target);reply(res,200,{id:target.id,protocol:target.protocol,value,elapsedMs:Math.round(performance.now()-start),readOnly:true});}finally{busy=false;}
  }catch(err){reply(res,400,{error:err.message});}return true;
 };
}
