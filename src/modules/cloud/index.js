import {validateProject,exportProject} from '../../core/project.js';
import {authError,checkedOtp,checkedPassword} from './auth.js';
export const CLOUD_KEY='industriallab.cloud.config.v1';
export function validateCloudConfig(url,key){
 let u;try{u=new URL(url.trim());}catch{throw Error('URL Supabase inválido.');}
 if(u.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/.test(u.hostname)||u.username||u.password||u.port||(u.pathname!=='/'&&u.pathname!=='')||u.search||u.hash)throw Error('Introduza o URL HTTPS oficial do projeto Supabase (https://… .supabase.co).');
 key=key.trim();if(!key.startsWith('sb_publishable_')){
  try{const part=key.split('.')[1];const decoded=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));if(decoded.role!=='anon')throw Error();}catch{throw Error('Use apenas uma chave publishable ou anon pública; nunca service_role ou secret.');}
 }
 return {url:u.origin,key};
}
export function readCloudConfig(storage){try{const x=JSON.parse(storage.getItem(CLOUD_KEY)||'null');return x?validateCloudConfig(x.url,x.key):null;}catch{return null;}}
export class CloudClient{
 constructor(config,fetcher=globalThis.fetch.bind(globalThis)){this.config=validateCloudConfig(config.url,config.key);this.fetcher=fetcher;this.session=null;}
 async request(path,{method='GET',body,headers={},auth=true}={}){
  if(auth&&!this.session?.access_token)throw Error('Inicie sessão no Supabase.');
  if(auth&&this.session.expires_at&&Date.now()/1000>=this.session.expires_at-10)await this.refresh();
  let response;try{response=await this.fetcher(this.config.url+path,{method,headers:{apikey:this.config.key,'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+this.session.access_token}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)});}catch{throw Error('Não foi possível comunicar com o Supabase. Verifique a ligação à Internet e a URL do projeto.');}
  const text=await response.text();let data=null;try{data=text?JSON.parse(text):null;}catch{data=text;}
  if(!response.ok&&path.startsWith('/auth/v1/'))throw authError(data,response.status);
  if(!response.ok)throw Error(typeof data==='object'?(data?.msg||data?.message||data?.error_description||data?.error||'Erro na nuvem ('+response.status+')'):'Erro na nuvem ('+response.status+')');
  return data;
 }
 remember(data){if(data?.access_token&&data?.user?.id)this.session={...data,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)};return data;}
 authEndpoint(path,redirectTo){return path+(redirectTo?'?redirect_to='+encodeURIComponent(redirectTo):'');}
 async signup(email,password,redirectTo){return this.remember(await this.request(this.authEndpoint('/auth/v1/signup',redirectTo),{method:'POST',auth:false,body:{email:email.trim(),password}}));}
 async resendSignup(email,redirectTo){return this.request(this.authEndpoint('/auth/v1/resend',redirectTo),{method:'POST',auth:false,body:{type:'signup',email:email.trim()}});}
 async sendRecovery(email,redirectTo){return this.request(this.authEndpoint('/auth/v1/recover',redirectTo),{method:'POST',auth:false,body:{email:email.trim()}});}
 async verifyOtp(email,token,type='email'){
  if(!['email','recovery'].includes(type))throw Error('Tipo de verificação inválido.');
  const result=await this.request('/auth/v1/verify',{method:'POST',auth:false,body:{email:email.trim(),token:checkedOtp(token),type}});
  this.remember(result);
  if(!this.session?.access_token||!this.session?.user?.id)throw Error('Não foi possível validar o código. Peça um novo.');
  return result;
 }
 // Resolve the identity with Supabase; do not trust identity or refresh tokens in the URL.
 async acceptRedirect(token){
  const user=await this.request('/auth/v1/user',{auth:false,headers:{Authorization:'Bearer '+token}});
  if(!user?.id||!user?.email)throw Error('Não foi possível validar a conta do link.');
  this.session={access_token:token,user};
  return user;
 }
 async updatePassword(password,confirmation){
  return this.request('/auth/v1/user',{method:'PUT',body:{password:checkedPassword(password,confirmation)}});
 }
 async login(email,password){return this.remember(await this.request('/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email:email.trim(),password}}));}
 async refresh(){if(!this.session?.refresh_token)throw Error('Sessão expirada. Inicie sessão novamente.');try{const r=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',auth:false,body:{refresh_token:this.session.refresh_token}});this.remember(r);}catch(e){this.session=null;throw e;}}
 async logout(){try{if(this.session)await this.request('/auth/v1/logout',{method:'POST'});}finally{this.session=null;}}
 async list(){return await this.request('/rest/v1/projects?select=*&order=updated_at.desc');}
 async upload(project){
  validateProject(project);const p=project;
  const path='/rest/v1/projects?id=eq.'+encodeURIComponent(p.id),rows=await this.request(path+'&select=id,owner_id,updated_at');
  const body={id:p.id,owner_id:this.session?.user.id,name:p.name,description:p.description,project_type:p.type,schema_version:p.schemaVersion,modules:p.modules,created_at:p.createdAt,updated_at:p.updatedAt};
  if(!rows.length)return this.request('/rest/v1/projects',{method:'POST',headers:{Prefer:'return=representation'},body});
  const old=rows[0];if(old.owner_id!==this.session?.user.id)throw Error('Não pode atualizar projeto partilhado em leitura; importe uma cópia local.');
  // Compare-and-swap prevents a concurrent write after the read.
  const out=await this.request(path+'&updated_at=eq.'+encodeURIComponent(old.updated_at),{method:'PATCH',headers:{Prefer:'return=representation'},body});
  if(!out?.length)throw Error('Conflito de sincronização: o projeto mudou na nuvem. Atualize a lista antes de tentar novamente.');
  return out;
 }
 toLocal(row){const p={schemaVersion:row.schema_version,id:row.id,name:row.name,description:row.description,type:row.project_type,createdAt:row.created_at,updatedAt:row.updated_at,modules:row.modules};validateProject(p);return p;}
 async remove(id){return this.request('/rest/v1/projects?id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:{Prefer:'return=representation'}});}
 async shares(id){return this.request('/rest/v1/project_shares?project_id=eq.'+encodeURIComponent(id)+'&select=*');}
 async share(id,recipient){if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(recipient))throw Error('ID de utilizador inválido (UUID).');if(recipient===this.session?.user.id)throw Error('Já é proprietário.');return this.request('/rest/v1/project_shares',{method:'POST',headers:{Prefer:'return=representation'},body:{project_id:id,owner_id:this.session?.user.id,recipient_id:recipient}});}
 async unshare(project,recipient){return this.request('/rest/v1/project_shares?project_id=eq.'+encodeURIComponent(project)+'&recipient_id=eq.'+encodeURIComponent(recipient),{method:'DELETE',headers:{Prefer:'return=representation'}});}
 async backup(project){validateProject(project);const path=encodeURIComponent(this.session.user.id)+'/'+encodeURIComponent(project.id)+'.json';return this.request('/storage/v1/object/industriallab-backups/'+path,{method:'POST',headers:{'x-upsert':'true'},body:JSON.parse(exportProject(project))});}
 async restore(id){const path=encodeURIComponent(this.session.user.id)+'/'+encodeURIComponent(id)+'.json';const p=await this.request('/storage/v1/object/authenticated/industriallab-backups/'+path);validateProject(p);return p;}
}
