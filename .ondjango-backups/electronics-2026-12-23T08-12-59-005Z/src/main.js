// ONDJANGO ELECTRONICS STUDIO v1
import {mountElectronics,leaveElectronics,ensureElectronicsNav} from './modules/electronics/view.js';
// OndjangoSim Access Pages V3.2
import {createAccessPortal,isAccessPage} from './ui/access/index.js';
import {getAccessBridge} from './ui/access/bridge.js';
// OndjangoSim Work Orders: integration
import {ordersBoard,openOrder,orderForProject,recordOrderAssessment} from './modules/work-orders/index.js';
import {ordersView,orderDashboard,ordersCSV} from './ui/work-orders.js';
import {mountPythonIDE} from './modules/python-ide/view.js';
import {mountRealisticCell} from './modules/realistic-cell/view.js';
import {mountPLCConfig} from './modules/plc-config/view.js';
import {mountNetworkLab} from './modules/network-lab/view.js';
import {modelsView} from './ui/models.js';
import {listModels,modelBytes,importModel,removeModel} from './modules/models/store.js';
import {mountModel} from './ui/workbench/hardware-3d.js';
import {LABS,trainingFactory,referenceProgram,emptyLabProgram} from './modules/training/index.js';
import {emptyModules} from './core/project.js';
import {ProjectRepository,getPreferences,savePreferences} from './core/storage.js';
import {parseProject,exportProject} from './core/project.js';
import {componentById} from './data/components.js';
import {MODULES} from './modules/index.js';
import {shell,dashboard,projectsView,projectResults,projectView,libraryView,componentResults,componentDetail,settingsView,projectForm,esc,button} from './ui/views.js';
import {icon} from './ui/icons.js';
import {courseById,gradeCourse,readStudy,saveStudy,courseMarkdown} from './modules/academy-study/index.js';
import {listMaterials,getMaterial,addMaterial,removeMaterial} from './modules/academy-study/storage.js';
import {studyHome,materialList,courseView,importDialog} from './ui/study.js';
import {mountHardware} from './ui/workbench/hardware-3d.js';
import {mountFactory} from './ui/workbench/factory.js';
import {campusFactoryV2,initFactory} from './modules/factory/index.js';
import {createWorkbench,templatesView} from './ui/workbench/index.js';
import {parseAuthRedirect} from './modules/cloud/auth.js';
import {TEMPLATES,templateModules} from './core/templates.js';

const app=document.querySelector('#app');
const repo=new ProjectRepository(localStorage);
let prefs=getPreferences(localStorage);
const state={projectFilter:{search:'',type:'all',sort:'recent'},componentFilter:{search:'',category:'all'}};
let toastTimer,preview=null,homePreview=null,materialURL=null,realisticCell=null;
Object.assign(state,{models:[],modelsLoading:false,modelsLoaded:false});
async function refreshModels(){state.modelsLoading=true;try{state.models=await listModels();}catch(e){notify(e.message,true);}finally{state.modelsLoading=false;state.modelsLoaded=true;if(getRoute().page==='models')render();}}
Object.assign(state,{studyMaterials:[],studyLoaded:false,studyLoading:false,studyFilter:{search:'',category:'Todos'},studyChapter:0,studyResult:null,studyCourseId:''});
async function refreshMaterials(){state.studyLoading=true;try{state.studyMaterials=await listMaterials();}catch(e){notify(e.message,true);}finally{state.studyLoading=false;state.studyLoaded=true;if(getRoute().page==='study')render();}}
function filterMaterials(){const q=state.studyFilter.search.trim().toLowerCase(),cat=state.studyFilter.category;const node=document.querySelector('#study-material-list');if(node)node.innerHTML=materialList(state.studyMaterials.filter(m=>(cat==='Todos'||m.category===cat)&&[m.title,m.name,m.category].some(x=>x.toLowerCase().includes(q))),state.studyLoading);}
function releaseDialog(){preview?.dispose();preview=null;if(materialURL){URL.revokeObjectURL(materialURL);materialURL=null;}}
function downloadMaterial(m){let url=URL.createObjectURL(m.blob);const a=document.createElement('a');a.href=url;a.download=m.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}

const wb=createWorkbench({repo,notify,go,download,workOrderFor:findWorkOrder,onLabAssessment:submitWorkAssessment});
function workIdentity(){return wb.workIdentity();}
function currentOrders(){return ordersBoard(localStorage,workIdentity());}
function findWorkOrder(projectId){try{return orderForProject(localStorage,workIdentity(),projectId);}catch(err){console.warn('Ordens de trabalho:',err.message);return null;}}
function submitWorkAssessment(project,result,training){
 try{const r=recordOrderAssessment(localStorage,workIdentity(),project,result,training);
 if(r.matched){notify(r.message+(r.rankUp?' Novo nível: '+r.level+' · '+r.title+'.':''),!r.awarded&&!result.complete);}}
 catch(err){notify('Ordem não registada: '+err.message,true);}
}
function workSummary(){try{return orderDashboard(currentOrders());}catch(err){console.warn('Ordens de trabalho:',err.message);return '';}}
function dashboardWithOrders(projects,prefs){
 const html=dashboard(projects,prefs),summary=workSummary();
 if(!summary)return html;
 const stats=html.indexOf('<div class="stats">');
 if(stats>=0)return html.slice(0,stats)+summary+html.slice(stats);
 // Custom dashboard: append the new card without restructuring existing sections.
 return html+summary;
}
const accessPortal=createAccessPortal({go,bridge:getAccessBridge(wb.handleAuthRedirect),notify});
function notify(message,error=false){
 const el=document.querySelector('#toast');el.textContent=message;el.className=error?'toast visible error':'toast visible';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),4500);
}
function getRoute(){
 const [raw,id]=(location.hash.slice(1)||'home').split('/');
 let decoded='';try{decoded=decodeURIComponent(id||'');}catch{}
 return {page:raw,id:decoded};
}
function go(page){const hash='#'+page;if(location.hash===hash)render();else location.hash=hash;}
function ensurePythonNavigation(root,page){
 const nav=root.querySelector('.sidebar nav')||root.querySelector('aside nav')||root.querySelector('nav[aria-label="Navegação principal"]')||root.querySelector('nav');
 if(!nav)return;
 const links=[...nav.querySelectorAll('a[href]')];
 const getHash=a=>{try{return new URL(a.getAttribute('href'),location.href).hash;}catch{return '';}};
 let link=links.find(a=>getHash(a)==='#python-ide');
 if(!link){
  const after=['#learning','#lab','#study','#plc','#plc-config','#dashboard'].map(hash=>links.find(a=>getHash(a)===hash)).find(Boolean);
  link=document.createElement('a');
  link.href='#python-ide';
  link.className='nav-link';
  const picture=after?.querySelector('svg');
  if(picture){link.append(picture.cloneNode(true));}
  else if(typeof icon==='function'){const graphic=document.createElement('span');graphic.innerHTML=icon('code',19);link.append(...graphic.childNodes);}
  const label=document.createElement('span');label.textContent='Python IDE';link.append(label);
  if(after)after.after(link);else nav.append(link);
 }
 const on=page==='python-ide';
 link.classList.toggle('active',on);
 if(on){
  link.setAttribute('aria-current','page');
  if(!link.querySelector('i'))link.append(document.createElement('i'));
  const crumb=root.querySelector('.crumb strong');if(crumb)crumb.textContent='Python IDE';
 }else{link.removeAttribute('aria-current');link.querySelector('i')?.remove();}
}
let pythonIDE=null;
function render(){
 pythonIDE?.dispose();pythonIDE=null;
 document.documentElement.dataset.theme=prefs.theme;

 leaveElectronics();
 const {page,id}=getRoute();let projects,content;realisticCell?.dispose();realisticCell=null;homePreview?.dispose();homePreview=null;releaseDialog();
 if(isAccessPage(page)){wb.leave();accessPortal.mount(app,page);return;}
 accessPortal.leave();
 try{
  projects=repo.list();
  if(page==='dashboard')content=dashboardWithOrders(projects,prefs);
  else if(page==='orders'){try{content=ordersView(currentOrders(),projects,workIdentity());}catch(err){content='<section class="surface error-panel"><h1>Ordens de trabalho</h1><p>'+esc(err.message)+'</p><p>Os outros módulos e os seus projetos não foram alterados.</p></section>';}}
  else if(page==='projects')content=projectsView(projects,state.projectFilter);
  else if(page==='project'){wb.activate(id);content=projectView(projects.find(x=>x.id===id));}
  else if(page==='templates')content=templatesView();
  else if(page==='library')content=libraryView(state.componentFilter);
  else if(page==='models')content=modelsView(state.models,!state.modelsLoaded||state.modelsLoading);
  else if(page==='study')content=studyHome(readStudy(localStorage),state.studyMaterials,state.studyFilter,!state.studyLoaded||state.studyLoading);
  else if(page==='course'){if(state.studyCourseId!==id){state.studyCourseId=id;state.studyChapter=0;state.studyResult=null;}content=courseView(courseById(id),readStudy(localStorage),state.studyChapter,state.studyResult);}
  else if(page==='python-ide')content='<div id="python-ide"></div>';

  else if(page==='electronica')content='<div id="electronics-studio"></div>';
  else if(page==='plc-config'||page==='net-sim'||page==='realistic-cell')content='<div id="simulation-lab"></div>';
  else if(page==='settings')content=settingsView(prefs,projects);
  else if(MODULES.some(m=>m.id===page))content=wb.renderView(page,id,projects);
  else content='<section class="empty"><h1>Página não encontrada</h1><a href="#dashboard" class="btn secondary">Voltar ao painel</a></section>';
 }catch(error){content=`<section class="surface error-panel"><h1>Não foi possível ler os projetos</h1><p>${esc(error.message)}</p><p>Os dados existentes foram preservados. Pode exportar uma cópia dos dados brutos para recuperação manual.</p>${button('Exportar dados brutos','recover-data',{ico:'download'})}</section>`;}
 if(!MODULES.some(m=>m.id===page))wb.leave();
 app.innerHTML=shell(page,prefs,content);
 accessPortal.mountShell(app);
 wb.mount();
 ensurePythonNavigation(app,page);
 if(page==='python-ide')pythonIDE=mountPythonIDE(document.querySelector('#python-ide'),{notify});

 ensureElectronicsNav(app,page);
 if(page==='electronica')mountElectronics(document.querySelector('#electronics-studio'),{notify});
 if(page==='plc-config')mountPLCConfig(document.querySelector('#simulation-lab'));
 if(page==='net-sim')mountNetworkLab(document.querySelector('#simulation-lab'));
 if(page==='realistic-cell')realisticCell=mountRealisticCell(document.querySelector('#simulation-lab'));
 if(page==='models'&&!state.modelsLoaded&&!state.modelsLoading)refreshModels();
 if(page==='study'&&!state.studyLoaded&&!state.studyLoading)refreshMaterials();
 if(page==='dashboard'){const stage=document.querySelector('#home-3d-stage');if(stage){const f=campusFactoryV2();homePreview=mountFactory(stage,f,initFactory(f),'',{pick:()=>{},move:()=>{},dragMode:false,onStatus:t=>{const el=document.querySelector('#home-render-status');if(el)el.textContent=t;}});}}
}
function dialog(html){
 releaseDialog();const modal=document.querySelector('#modal');modal.innerHTML=html;if(!modal.open)modal.showModal();modal.addEventListener('close',releaseDialog,{once:true});
 const target=modal.querySelector('input:not([type=hidden])');if(target) target.focus();
}
function closeDialog(){const modal=document.querySelector('#modal');if(modal?.open)modal.close();}
function saveTheme(theme){prefs={...prefs,theme};document.documentElement.dataset.theme=theme;savePreferences(localStorage,prefs);render();}
function download(name,contents,type='application/json'){
 const url=URL.createObjectURL(new Blob([contents],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function safeFileName(name){return name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,75)||'projeto';}
function existing(id){const p=repo.get(id);if(!p)throw Error('Projeto não encontrado.');return p;}
async function runAction(action,id){
 switch(action){
  case 'orders-open':{const p=openOrder(localStorage,workIdentity(),repo,id);wb.activate(p.id);go('lab/'+encodeURIComponent(p.id));notify('Montagem da ordem aberta. Execute os ensaios para validar o trabalho.');break;}
  case 'orders-report':download('OndjangoSim-ordens.csv',ordersCSV(currentOrders()),'text/csv;charset=utf-8');break;
  case 'models-import':document.querySelector('#models-library-input')?.click();break;
  case 'models-download':{const a=await modelBytes(id);download(a.name,a.bytes,a.name.endsWith('.glb')?'model/gltf-binary':'model/gltf+json');break;}
  case 'models-delete':{if(repo.list().some(p=>p.modules.factory?.objects.some(o=>o.asset?.id===id)))throw Error('Este modelo está associado a um projeto. Restaure o modelo original na máquina antes de o eliminar.');if(confirm('Eliminar este GLB local?')){await removeModel(id);await refreshModels();notify('Modelo eliminado.');}break;}
  case 'models-preview':{
   const a=await modelBytes(id),{parseModel,disposeModel}=await import('./modules/models/render.js'),{gltf,info}=await parseModel(a.bytes,a.name);if(getRoute().page!=='models'){disposeModel(gltf.scene);break;}
   const T=await import('/public/vendor/three/three.module.js'),mixer=new T.AnimationMixer(gltf.scene),clip=gltf.animations[0],act=clip?mixer.clipAction(clip):null;if(act)act.play();
   dialog(`<div class="modal-head"><h2>${esc(a.m.name)}</h2><button class="icon-btn" data-action="close-modal" aria-label="Fechar">${icon('close')}</button></div><div id="cad-model-preview" class="cad-preview"><p>A carregar visualização 3D…</p></div><p class="muted small">${info.vertices.toLocaleString('pt-PT')} vértices · ${info.clips.length} animação(ões) · arraste e aproxime com a roda do rato.</p>${act?`<label class="wb-field"><span>Pré-visualizar animação: ${esc(clip.name.slice(0,100))}</span><input id="cad-animation" type="range" min="0" max="1" step=".01" value="0"></label>`:''}`);
   gltf.scene.userData.update=progress=>{if(clip&&act){act.reset().play();mixer.setTime(Math.min(clip.duration-1e-5,progress*clip.duration));}};
   const stage=document.querySelector('#cad-model-preview'),handle=await mountModel(stage,()=>gltf.scene,{angle:.62,elevation:.34});if(!stage?.isConnected){handle.dispose();break;}preview=handle;const ok=await handle.ready;if(!ok&&stage.isConnected)stage.textContent='WebGL indisponível neste navegador.';document.querySelector('#cad-animation')?.addEventListener('input',ev=>handle.update(Number(ev.target.value)));break;
  }

  case 'study-scroll':document.getElementById(id)?.scrollIntoView({behavior:'smooth'});break;
  case 'study-import':dialog(importDialog());break;
  case 'study-lesson':state.studyChapter=Number(id);state.studyResult=null;render();break;
  case 'study-test':state.studyChapter='test';state.studyResult=null;render();break;
  case 'study-complete':saveStudy(localStorage,{id:state.studyCourseId,lesson:Number(id)});render();notify('Lição concluída.');break;
  case 'study-course-download':{const c=courseById(id);if(c)download(c.id+'.md',courseMarkdown(c),'text/markdown');break;}
  case 'study-remove':if(confirm('Eliminar este material da biblioteca local?')){await removeMaterial(id);await refreshMaterials();notify('Material eliminado.');}break;
  case 'study-download':{const m=await getMaterial(id);if(!m)throw Error('Material indisponível.');downloadMaterial(m);break;}
  case 'study-open':{const m=await getMaterial(id);if(!m)throw Error('Material indisponível.');let content='',url=null;
    if(['txt','md','csv'].includes(m.extension))content='<pre class="study-text-preview">'+esc(await m.blob.slice(0,200000).text())+'</pre>';
    else if(['pdf','png','jpg','jpeg','webp','mp3','wav','mp4'].includes(m.extension)){const mime={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',wav:'audio/wav',mp4:'video/mp4'};url=URL.createObjectURL(new Blob([m.blob],{type:mime[m.extension]}));content=m.extension==='pdf'?'<iframe class="study-pdf" title="Documento PDF" sandbox src="'+url+'"></iframe>':['mp3','wav'].includes(m.extension)?'<audio controls src="'+url+'"></audio>':m.extension==='mp4'?'<video controls class="study-image-preview" src="'+url+'"></video>':'<img class="study-image-preview" alt="Material importado" src="'+url+'">';}
    else content='<p>Este formato pode ser descarregado e aberto numa aplicação compatível.</p>';
    dialog('<div class="modal-head"><h2>'+esc(m.title)+'</h2>'+button('Fechar','close-modal')+'</div><p>'+esc(m.name)+'</p>'+content+'<div class="modal-actions">'+button('Descarregar','study-download',{style:'primary',ico:'download',attrs:'data-id="'+esc(m.id)+'"'})+'</div>');materialURL=url;break;}
  case 'toggle-nav':document.body.classList.toggle('nav-open');break;
  case 'toggle-theme':saveTheme(prefs.theme==='dark'?'light':'dark');break;
  case 'set-theme':saveTheme(id);break;
  case 'new-project':dialog(projectForm());break;
  case 'edit-project':dialog(projectForm(existing(id)));break;
  case 'open-project':go('project/'+encodeURIComponent(id));break;
  case 'go-projects':go('projects');break;
  case 'close-modal':closeDialog();break;
  case 'create-example':go('templates');break;
  case 'create-lab':{
   const [scenario,mode]=String(id).split(':'),lab=LABS.find(l=>l.id===scenario);if(!lab||!['practice','reference','diagnostic'].includes(mode))throw Error('Laboratório desconhecido.');
   const modules=emptyModules();modules.training={scenario,mode};modules.factory=trainingFactory(scenario);modules.plc=mode==='practice'?emptyLabProgram(modules.training):referenceProgram(modules.training);
   const p=repo.add({name:lab.code+' · '+lab.name,type:'plc',description:lab.description});repo.saveModules(p.id,modules);wb.activate(p.id);go('lab/'+encodeURIComponent(p.id));notify('Laboratório criado.');break;
  }
  case 'create-template':{
   const tpl=TEMPLATES.find(t=>t[0]===id);if(!tpl)throw Error('Modelo desconhecido.');
   const modules=templateModules(id),p=repo.add({name:tpl[1],type:['motor','conveyor','pump'].includes(id)?id:'plc',description:tpl[2]});
   repo.saveModules(p.id,modules);wb.activate(p.id);go((['robot-cell','factory-bottles','factory-fluids','factory-campus','factory-campus-v2','factory-builder','factory-actuation'].includes(id)?'factory':id==='booster-pro'?'hmi':'project')+'/'+encodeURIComponent(p.id));notify('Projeto de exemplo criado com configurações funcionais.');break;
  }
  case 'delete-project':{
   const p=existing(id);
   dialog(`<div class="modal-head"><h2>Eliminar projeto?</h2><button class="icon-btn" data-action="close-modal" aria-label="Fechar">${icon('close')}</button></div><p>O projeto <b>${esc(p.name)}</b> será eliminado deste navegador. Esta ação não pode ser desfeita.</p><div class="modal-actions">${button('Cancelar','close-modal')}${button('Eliminar projeto','confirm-delete',{style:'danger',ico:'trash',attrs:'data-id="'+esc(p.id)+'"'})}</div>`);
   break;
  }
  case 'confirm-delete':repo.remove(id);closeDialog();if(getRoute().page==='project')go('projects');else render();notify('Projeto eliminado.');break;
  case 'duplicate-project':{const p=repo.duplicate(id);go('project/'+encodeURIComponent(p.id));notify('Projeto duplicado.');break;}
  case 'export-project':{const p=existing(id);download('IndustrialLab-'+safeFileName(p.name)+'.json',exportProject(p));notify('Exportação JSON preparada.');break;}
  case 'import-project':document.querySelector('#import-input').click();break;
  case 'recover-data':download('IndustrialLab-recuperacao.json',localStorage.getItem('industriallab.projects.v1')||'[]');break;
  case 'clear-project-filters':state.projectFilter={search:'',type:'all',sort:'recent'};render();break;
  case 'clear-component-filters':state.componentFilter={search:'',category:'all'};render();break;
  case 'select-category':state.componentFilter.category=id;render();break;
  case 'component-detail':{
    const c=componentById(id);if(!c)throw Error('Componente não encontrado.');
    prefs.recentComponents=[id,...prefs.recentComponents.filter(x=>x!==id)].slice(0,6);
    try{savePreferences(localStorage,prefs);}catch(e){notify(e.message,true);}
    if(getRoute().page==='dashboard')render();
    dialog(componentDetail(c));preview=mountHardware(document.querySelector('#hardware-preview'),c.id);break;
  }
 }
}
document.addEventListener('click',e=>{
 const actionEl=e.target.closest('[data-action]');
 if(actionEl){e.preventDefault();actionEl.closest('details')?.removeAttribute('open');runAction(actionEl.dataset.action,actionEl.dataset.id).catch(error=>notify(error.message,true));return;}
 if(!e.target.closest('details')) document.querySelectorAll('details[open]').forEach(x=>x.removeAttribute('open'));
 if(e.target.matches('dialog'))closeDialog();
 if(e.target.closest('.nav-link'))document.body.classList.remove('nav-open');
});
document.addEventListener('submit',async e=>{
 if(e.target.id==='study-test-form'){e.preventDefault();try{const c=courseById(state.studyCourseId),d=new FormData(e.target),a=c.test.map((_,i)=>Number(d.get('q'+i)));state.studyResult=gradeCourse(c,a);saveStudy(localStorage,{id:c.id,answers:a});render();}catch(err){notify(err.message,true);}return;}
 if(e.target.id==='study-import-form'){e.preventDefault();const form=e.target,files=[...form.elements.files.files],status=form.querySelector('#study-import-status');if(!files.length||files.length>15){status.textContent='Selecione entre 1 e 15 ficheiros.';return;}form.querySelector('[type=submit]').disabled=true;let done=0;const failures=[];for(const f of files){try{await addMaterial(f,form.elements.category.value,files.length===1?form.elements.title.value:'');done++;}catch(err){failures.push(f.name+': '+err.message);}}closeDialog();await refreshMaterials();notify(done+' ficheiro(s) importado(s).'+(failures.length?' '+failures.join('; '):''),!!failures.length);return;}
 if(e.target.id!=='project-form')return;
 e.preventDefault();const form=e.target;const data=Object.fromEntries(new FormData(form));
 try{const p=form.dataset.id?repo.update(form.dataset.id,data):repo.add(data);closeDialog();go('project/'+encodeURIComponent(p.id));notify(form.dataset.id?'Alterações guardadas.':'Projeto criado e guardado.');}
 catch(error){document.querySelector('#form-error').textContent=error.message;}
});
document.addEventListener('input',e=>{
 if(e.target.id==='study-material-search'){state.studyFilter.search=e.target.value;filterMaterials();}
 if(e.target.id==='project-search'){state.projectFilter.search=e.target.value;document.querySelector('#project-results').innerHTML=projectResults(repo.list(),state.projectFilter);}
 if(e.target.id==='component-search'){state.componentFilter.search=e.target.value;document.querySelector('#component-results').innerHTML=componentResults(state.componentFilter);}
});
document.addEventListener('change',async e=>{
 try{
  if(e.target.id==='models-library-input'){const f=e.target.files[0];if(!f)return;notify('A validar o modelo 3D…');const {verifyModel}=await import('./modules/models/render.js');await importModel(f,{verify:verifyModel});await refreshModels();notify('Modelo guardado na biblioteca.');return;}
  if(e.target.id==='study-material-category'){state.studyFilter.category=e.target.value;filterMaterials();}
  if(e.target.id==='project-type'||e.target.id==='project-sort'){state.projectFilter[e.target.id==='project-type'?'type':'sort']=e.target.value;document.querySelector('#project-results').innerHTML=projectResults(repo.list(),state.projectFilter);}
  if(e.target.id==='import-input'){
   const f=e.target.files[0];if(!f)return;
   if(f.size>5*1024*1024)throw Error('O ficheiro excede o limite de 5 MB.');
   const incoming=parseProject(await f.text());const imported=repo.import(incoming);go('project/'+encodeURIComponent(imported.id));notify(imported.id!==incoming.id?'Projeto importado como cópia para evitar substituição.':'Projeto importado com sucesso.');
  }
 }catch(error){notify(error.message,true);}finally{if(e.target.id==='import-input')e.target.value='';}
});
function consumeAuthRedirect(){
 const callback=parseAuthRedirect(location.hash,location.search);
 if(callback)history.replaceState(null,'',location.pathname+'#login');
 return callback;
}
function renderWithAuthRedirect(){
 const callback=consumeAuthRedirect();render();
 if(callback)accessPortal.handleRedirect(callback);
}
window.addEventListener('hashchange',()=>{document.body.classList.remove('nav-open');renderWithAuthRedirect();window.scrollTo(0,0);});
window.addEventListener('storage',e=>{if(e.key?.startsWith('industriallab.')){prefs=getPreferences(localStorage);wb.invalidate();render();}});
renderWithAuthRedirect();
