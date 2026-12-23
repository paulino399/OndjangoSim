import {builderDefaults,builderView,actuationView,updateActuationPanel,floorPlan} from './construction.js';
import {placeAt,installPreset,cellPresets,snap,placementRect} from '../../modules/factory/construction.js';
import {makeActuation,ACTUATION_KINDS} from '../../modules/factory/actuation.js';
import {listModels,modelInfo,modelBytes,importModel} from '../../modules/models/store.js';
import {validateAssetRef} from '../../modules/models/format.js';
import {plantMesh,pneumaticMesh} from './plant-3d.js';
import {mountModel,cabinetMesh} from './hardware-3d.js';
import {mountAcademy} from './academy-3d.js';
import {isAcademy,academyOperator,BEVERAGES} from '../../modules/academy/index.js';
import {academyReport} from './academy-ui.js';
import {mountFilling} from './filling-3d.js';
import {labCatalog,labView,updateLab} from './training.js';
import {trainingOwnedInputs,isFilling,FAULTS,MEASURE_POINTS,trainingControl,clearTrainingPulses,trainingMeasure,repairTraining,referenceProgram,emptyLabProgram,assessLab} from '../../modules/training/index.js';
import {boosterView,updateBooster} from './booster.js';
import {BOOSTER_INPUTS} from '../../modules/booster/index.js';
import {MODULES} from '../../modules/index.js';
import {COMPONENTS,componentById} from '../../data/components.js';
import {addComponent,moveComponent,removeComponent,connect,evaluateDC,validateElectrical} from '../../modules/electrical/index.js';
import {contact,rung,makeVariable,normalizeAddr,validAddr,writableAddr,inputAddr,outputAddr,compileST,compileExpression,validatePLC} from '../../modules/plc/index.js';
import {newEquipment,initPlant,stepPlant,setManual,validateSimulation,direction} from '../../modules/simulation/index.js';
import {mapIO,removeEquipment} from '../../modules/io/index.js';
import {ensureCabinet,addRail,placeAssembly,removeAssembly,validateAssembly} from '../../modules/assembly/index.js';
import {LESSONS,assessPLC} from '../../modules/learning/index.js';
import {CLOUD_KEY,readCloudConfig,validateCloudConfig,CloudClient} from '../../modules/cloud/index.js';
import {checkedPassword} from '../../modules/cloud/auth.js';
import {electricalView,schematicSVG} from './electrical.js';
import {plcView,monitorMarkup,blockMarkup} from './plc.js';
import {simulationView,ioView,eventMarkup} from './simulation.js';
import {assemblyView,cabinetSVG} from './assembly.js';
import {learningView,cloudView,templatesView} from './advanced.js';
import {e,btn,select,hint,noData} from './common.js';
import {newCircuit,newElement,addNode,deleteNode,circuitTemplate,solveCircuit,validateCircuit} from '../../modules/analysis/index.js';
import {newGraph,newGrafcet,newNode,newStep,addGraphLink,removeGraphNode,graphOrder,exampleGraph,exampleGrafcet} from '../../modules/graph/index.js';
import {newPneumatic,initPneumatic,stepPneumatic,validatePneumatic} from '../../modules/pneumatic/index.js';
import {addBridge,validateIntegration} from '../../modules/integration/index.js';
import {analysisView,fmt,plot} from './analysis.js';
import {graphView,graphLanguage,activeGraph,watchMarkup} from './graph.js';
import {integrationView} from './integration.js';
import {pneuView} from './pneumatic.js';
import {FACTORY_TYPES,newFactory,createObject,factoryExample,validateFactory,bounds,inside,factoryOwnedInputs} from '../../modules/factory/index.js';
import {newNetwork,newNetworkNode,validateNetwork,networkInputs,PROTOCOLS} from '../../modules/network/index.js';
import {newHMI,newWidget,validateHMI,acknowledge,recipeValues,commandTag,hmiExample} from '../../modules/hmi/index.js';
import {factoryView,mountFactory,collisionMarkup,updateCampusPanel} from './factory.js';
import {networkView,updateNetwork} from './network.js';
import {hmiView,updateHMI} from './hmi.js';
const ACTIVE_KEY='industriallab.active.v1',PROGRESS_KEY='industriallab.learning.v1';
export {templatesView};
const val=(x,name)=>{const n=Number(x);if(x===''||!Number.isFinite(n))throw Error(name+' inválido.');return n;};
const operand=x=>x!==''&&Number.isFinite(Number(x))?Number(x):String(x).toUpperCase().trim();
const safeLabel=(x,max=60)=>{x=String(x||'').trim();if(!x||x.length>max)throw Error('Nome inválido.');return x;};
const csv=(rows)=>rows.map(row=>row.map(x=>{let s=String(x??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(';')).join('\n');
const slug=x=>String(x).replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,70)||'projeto';
export function createWorkbench({repo,notify,go,download,storage=localStorage,workOrderFor=()=>null,onLabAssessment=()=>{}}){
 let active=storage.getItem(ACTIVE_KEY)||'',project=null,page='',timer=null,root=null,drag=null,working=false,factoryRenderer=null;
 const s={kind:'control',zoom:1,wire:null,selected:'',dc:null,plant:null,running:false,speed:1,manualInputs:{},rungOpen:'',cabinetView:'iso',railId:'',history:[],redo:[],progress:{},assessment:{},lessonOpen:'',cloudConfig:readCloudConfig(storage),cloud:null,authMode:'login',authEmail:'',authNotice:'',authError:'',recoveryClient:null,cloudRows:[],sharedProject:'',shares:[],analysisTrips:[],analysisResult:null,analysisError:'',circuitManual:{},graphWire:'',watchTrace:{},pneuTest:null,factoryDrag:false,labCatalog:false,labTab:'machine',labResult:null,labMessage:'',boosterEditor:false,boosterTab:'overview',hmiEdit:true,hmiPulses:{},gatewayTargets:[],gatewayStatus:'',builder:builderDefaults(),builderOpen:false,actuationOpen:false,actuationEdit:'',builderActuationKind:'pneumatic'};
 try{const p=JSON.parse(storage.getItem(PROGRESS_KEY)||'{}');if(p&&typeof p==='object')s.progress=p;}catch{}
 if(s.cloudConfig)s.cloud=new CloudClient(s.cloudConfig);
 const dt=()=>project?.modules.simulation.settings.cycleMs||100;
 function pause(){clearInterval(timer);timer=null;s.running=false;updateRuntime();}
 function resetRuntime(){pause();s.plant=project?initPlant(project.modules):null;s.manualInputs={};s.dc=null;s.watchTrace={};s.analysisTrips=[];s.analysisResult=null;s.analysisError='';s.pneuTest=null;s.hmiPulses={};}
 function setProject(p){if(project?.id===p?.id){project=p;return;}pause();project=p;active=p?.id||'';if(active)storage.setItem(ACTIVE_KEY,active);s.selected='';s.wire=null;s.history=[];s.redo=[];s.rungOpen='';s.assessment={};s.labTab='machine';s.labResult=null;s.labMessage='';s.boosterEditor=false;s.boosterTab='overview';s.hmiEdit=!p?.modules?.factory?.campus&&!p?.modules?.factory?.actuationDemo;s.circuitManual={};s.graphWire='';s.builder=builderDefaults();s.builderOpen=!!p?.modules?.factory?.construction;s.actuationOpen=!!p?.modules?.factory?.actuation?.length;s.actuationEdit='';s.builderActuationKind='pneumatic';resetRuntime();}
 const current=()=>project;
 function choose(projects,id){return projects.find(p=>p.id===id)||projects.find(p=>p.id===active)||projects[0]||null;}
 function renderView(route,id,projects){
  destroyFactory();const next=route;
  if(page!==next){s.selected='';s.wire=null;s.graphWire='';s.rungOpen='';}
  page=next;s.labCatalog=page==='lab'&&!id;
  setProject(choose(projects,id));
  const mod=MODULES.find(m=>m.id===page);
  if(page==='lab')return `<section class="page-head lab-page-head ${s.labCatalog||!project?.modules.training?'':'lab-active-page-head'}"><div><h1>${s.labCatalog||!project?.modules.training?'Academia prática':'Laboratório de automação'}</h1><p>${s.labCatalog||!project?.modules.training?'Escolha uma máquina e valide as suas competências.':'Programação, ensaios e operação numa única estação.'}</p></div><a href="#lab" class="btn secondary">Catálogo de máquinas</a></section><div id="workbench" class="workbench">${viewBody(projects)}</div>`;
  return `<section class="page-head"><div><h1>${e(mod?.title||'Engenharia')}</h1><p>${e(mod?.description||'')}</p></div><div class="button-row"><a href="#templates" class="btn secondary">Projetos de exemplo</a>${project?`<a href="#project/${encodeURIComponent(project.id)}" class="btn secondary">Abrir projeto</a>`:''}</div></section><div class="wb-project-bar"><span>Projeto ativo</span><select id="wb-project" aria-label="Projeto ativo" ${projects.length?'':'disabled'}>${projects.map(x=>`<option value="${e(x.id)}" ${x.id===project?.id?'selected':''}>${e(x.name)}</option>`).join('')||'<option>Sem projetos</option>'}</select><span class="wb-local-status">Guardado automaticamente</span></div><div id="workbench" class="workbench">${viewBody(projects)}</div>`;
 }
 function viewBody(projects=repo.list()){
  if(page==='lab'){s.workOrder=project?.id?workOrderFor(project.id):null;return s.labCatalog||!project?.modules.training?labCatalog(projects):labView(project,s);}
  if(page==='learning')return learningView(project,s);
  if(page==='cloud')return cloudView(project,s,projects);
  if(!project)return `<div class="empty"><h2>Selecione ou crie um projeto</h2><p>Os módulos partilham a configuração do projeto ativo.</p><div class="button-row"><a href="#templates" class="btn primary">Criar exemplo</a><button class="btn secondary" data-action="new-project">Novo projeto</button></div></div>`;
  if(page==='electrical')return electricalView(project,s);
  if(page==='plc')return plcView(project,s);
  if(page==='analysis')return analysisView(project,s);
  if(page==='graph')return graphView(project,s);
  if(page==='integration')return integrationView(project,s);
  if(page==='pneumatic')return pneuView(project,s);
  if(page==='simulation')return simulationView(project,s);
  if(page==='io')return ioView(project,s);
  if(page==='assembly')return assemblyView(project,s);
  if(page==='factory')return factoryView(project,s);
  if(page==='network')return networkView(project,s);
  if(page==='hmi')return project.modules.booster?.enabled&&!s.boosterEditor?boosterView(project,s):hmiView(project,s);
  return noData('Módulo não encontrado.');
 }
 function destroyFactory(){factoryRenderer?.dispose();factoryRenderer=null;}
 function mountScene(){const plantStage=root?.querySelector('#plant-3d-stage');if(plantStage&&project){let handle,disposed=false,last=page==='pneumatic'?(s.pneuTest||s.plant?.pneumatic):s.plant?.equipment;const type=page,modules=project.modules;factoryRenderer={dispose(){disposed=true;handle?.dispose();},update(v){last=v;handle?.update(v);}};mountModel(plantStage,T=>type==='pneumatic'?pneumaticMesh(T,modules.pneumatic||newPneumatic()):plantMesh(T,modules.simulation.equipment),{angle:.48,elevation:.42}).then(h=>{if(disposed)h.dispose();else{handle=h;handle.update(last);}}).catch(console.warn);return;}const cabinet=root?.querySelector('#cabinet-stage');if(cabinet&&project){let handle,disposed=false;factoryRenderer={dispose(){disposed=true;handle?.dispose();}};mountModel(cabinet,T=>cabinetMesh(T,project.modules.assembly),{angle:.40,elevation:.17,zoom:.95}).then(h=>{if(disposed)h.dispose();else handle=h;}).catch(err=>console.warn(err));return;}const stage=root?.querySelector('#factory-stage');if(!stage||!project)return;
  if(page==='lab'&&isAcademy(project.modules.training)){factoryRenderer=mountAcademy(stage,project.modules.training,s.plant?.training?.academy,{onStatus:value=>{const el=root?.querySelector('#factory-renderer');if(el)el.textContent=value;}});return;}
  if(page==='lab'&&isFilling(project.modules.training)){factoryRenderer=mountFilling(stage,s.plant?.training?.filling,{onStatus:value=>{const el=root?.querySelector('#factory-renderer');if(el)el.textContent=value;}});return;}
  factoryRenderer=mountFactory(stage,project.modules.factory||newFactory(),s.plant?.factory,s.selected,{pick:id=>guarded(()=>action(page==='lab'?'lab-select':'factory-select',id)),move:(id,x,z)=>guarded(()=>{try{edit(m=>{const f=m.factory,o=f.objects.find(o=>o.id===id);if(!o)throw Error('Equipamento inexistente.');const b=bounds(o),hw=(b.r-b.l)/2,hd=(b.b-b.t)/2;o.x=Math.max(hw,Math.min(f.width-hw,Math.round(x*10)/10));o.z=Math.max(hd,Math.min(f.depth-hd,Math.round(z*10)/10));s.selected=id;});}catch(err){refresh();throw err;}}),dragMode:s.factoryDrag,placement:page==='factory'?s.builder:null,place:page==='factory'?(x,z)=>guarded(()=>installAt(x,z)):null,onStatus:value=>{const el=root?.querySelector('#factory-renderer');if(el)el.textContent=value;}});
 }
 function refresh(){destroyFactory();root=document.querySelector('#workbench');if(root){root.innerHTML=viewBody();mountScene();updateRuntime();populateAssetSelect();}}
 async function populateAssetSelect(){const sel=root?.querySelector('[data-asset-select]');if(!sel)return;const obj=project?.modules?.factory?.objects.find(o=>o.id===s.selected),current=obj?.asset?.id;try{const models=await listModels();if(!sel.isConnected)return;sel.innerHTML='<option value="">Escolher modelo</option>'+models.map(m=>'<option value="'+e(m.id)+'" '+(m.id===current?'selected':'')+'>'+e(m.name)+(m.builtin?' · integrado':' · local')+'</option>').join('');if(current&&!models.some(m=>m.id===current)){const opt=document.createElement('option');opt.value=current;opt.textContent='Modelo em falta — reimporte o original';opt.selected=true;sel.appendChild(opt);}}catch(err){const status=root?.querySelector('#asset-status');if(status)status.textContent='Biblioteca local indisponível: '+err.message;}}


 function record(old){s.history.push(structuredClone(old));if(s.history.length>40)s.history.shift();s.redo=[];}
 function edit(fn,{keepRuntime=false,refreshView=true}={}){
  if(!project)throw Error('Selecione um projeto.');
  const latest=repo.get(project.id);if(!latest)throw Error('Projeto foi eliminado.');
  const old=latest.modules,modules=structuredClone(old);
  fn(modules);if(modules.training)s.labResult=null;const updated=repo.saveModules(project.id,modules);record(old);project=updated;
  if(!keepRuntime)resetRuntime();
  if(refreshView)refresh();return project;
 }
 function historyMove(from,to){s.labResult=null;if(!from.length)throw Error('Sem alterações nesse histórico.');const next=from.pop();to.push(structuredClone(project.modules));project=repo.saveModules(project.id,next);resetRuntime();s.selected='';s.wire=null;refresh();}
 function diagram(m=project.modules){return m.electrical[s.kind];}
 function findRung(m,id){const n=m.plc.networks.find(x=>x.id===id);if(!n)throw Error('Rede inexistente.');s.rungOpen=id;return n;}
 function findComponent(m,id){const c=diagram(m).components.find(x=>x.id===id);if(!c)throw Error('Componente inexistente.');return c;}
 function findEq(m,id){const x=m.simulation.equipment.find(x=>x.id===id);if(!x)throw Error('Equipamento inexistente.');return x;}
 function findAs(m,id){const x=m.assembly.components.find(x=>x.id===id);if(!x)throw Error('Componente inexistente.');return x;}
 function redrawBuilder(){factoryRenderer?.setPlacement?.(s.builder);const panel=root?.querySelector('.factory-builder');if(!panel||!project)return;const t=document.createElement('template');t.innerHTML=builderView(project.modules.factory||newFactory(),s);panel.replaceWith(t.content.firstElementChild);}
 function redrawActuation(){const panel=root?.querySelector('.actuation-panel');if(!panel||!project)return;const t=document.createElement('template');t.innerHTML=actuationView(project.modules.factory||newFactory(),s);panel.replaceWith(t.content.firstElementChild);updateActuationPanel(root,project.modules.factory||newFactory(),s.plant?.factory);}
 function installAt(x,z){const v=s.builder;v.x=x;v.z=z;edit(m=>{const f=factory(m);f.enabled=true;f.construction=true;if(v.mode==='preset'){const result=installPreset(f,v.preset,x,z,createObject,{grid:v.grid});f.objects.push(...result.objects);if(result.circuit){f.actuation ||= [];f.actuation.push(makeActuation(result.circuit));s.actuationOpen=true;}s.selected=result.objects[0].id;}else{const o=placeAt(f,createObject(v.type,f.objects.length),x,z,v);f.objects.push(o);s.selected=o.id;}checkAdvanced(f,validateFactory);});}
 function builderPoint(ev,svg){const m=svg.getScreenCTM();if(!m)return null;return new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m.inverse());}
 function builderPreview(ev){const svg=ev.target.closest('[data-builder-plan]');if(!svg||page!=='factory')return;const p=builderPoint(ev,svg);if(!p)return;const f=project.modules.factory||newFactory(),v=s.builder,x=snap(p.x,v.grid),z=snap(p.y,v.grid);const label=root.querySelector('#builder-coordinate');if(label)label.textContent='X '+x.toFixed(2)+' m · Z '+z.toFixed(2)+' m';const g=svg.querySelector('#builder-preview');if(!g||v.mode==='select'){if(g)g.innerHTML='';return;}const pRect=placementRect(f,v,x,z,FACTORY_TYPES);if(!pRect)return;const rect=pRect.rect,ok=pRect.valid;g.innerHTML='<rect x="'+rect.l+'" y="'+rect.t+'" width="'+(rect.r-rect.l)+'" height="'+(rect.b-rect.t)+'" fill="'+(ok?'#52c9a8':'#e26f69')+'" fill-opacity=".29" stroke="'+(ok?'#52e0bd':'#ff7770')+'" stroke-width=".12" stroke-dasharray=".22 .12"/>';}
 function placeNew(f,o){const b=bounds(o),hw=(b.r-b.l)/2,hd=(b.b-b.t)/2;for(let z=hd+.15;z<=f.depth-hd;z+=.4)for(let x=hw+.15;x<=f.width-hw;x+=.4){o.x=x;o.z=z;const a=bounds(o);if(!f.objects.some(v=>{const q=bounds(v);return a.l<q.r+.1&&a.r>q.l-.1&&a.t<q.b+.1&&a.b>q.t-.1;}))return;}throw Error('Sem espaço livre: aumente o piso ou mova os equipamentos.');}
 const factory=m=>m.factory ||=newFactory();
 const network=m=>m.network ||=newNetwork();
 const hmi=m=>m.hmi ||=newHMI();
 const checkAdvanced=(data,validate)=>{const v=validate(data);if(!v.valid)throw Error(v.errors.join(' '));};
 const occupiedInput=(m,a)=>(m.training&&trainingOwnedInputs(m.training).includes(a))||(m.booster?.enabled&&BOOSTER_INPUTS.includes(a))||m.io.mappings.some(x=>inputAddr(x.address)&&normalizeAddr(x.address)===a)||(m.integration?.links||[]).some(l=>l.direction==='input'&&l.address===a)||(m.pneumatic?.enabled&&[m.pneumatic.extendLimit,m.pneumatic.retractLimit,m.pneumatic.pressureInput].includes(a))||factoryOwnedInputs(m.factory).includes(a)||(m.network?.enabled&&m.network.nodes.some(d=>d.direction==='read'&&d.tag===a));
 function assertManual(a){if(!commandTag(a))throw Error('HMI só pode comandar entradas virtuais I/AI.');if(occupiedInput(project.modules,a))throw Error('Entrada '+a+' já tem uma fonte automática ou física virtual. Use outra entrada.');}
 const circuit=m=>m.electrical.analysis ||=newCircuit();
 const graph=m=>{const p=m.plc,l=graphLanguage(p);p.language=l;p.graphs ||= {};return p.graphs[l] ||=newGraph();};
 const graf=m=>{m.plc.language='GRAFCET';return m.plc.grafcet ||=newGrafcet();};
 const clamp=(n,max)=>Math.max(0,Math.min(max,Math.round(n/10)*10));
 function solve(){const c=project.modules.electrical.analysis||newCircuit();const r=solveCircuit(c,s.plant?.plc.cycles?s.plant.plc.values:s.circuitManual,s.analysisTrips);s.analysisTrips=r.trips;s.analysisResult=r;s.analysisError='';return r;}
 function updateRuntime(){
 if(page==='simulation')factoryRenderer?.update?.(s.plant?.equipment);if(page==='pneumatic')factoryRenderer?.update?.(s.pneuTest||s.plant?.pneumatic);
  if(!root?.isConnected)return;
  const r=s.plant?.plc,write=(id,v)=>{const x=root.querySelector('#'+id);if(x)x.textContent=v;};
  write('run-label',s.running?'RUN':'STOP');write('runtime-cycle',r?.cycles||0);write('runtime-time',((r?.elapsed||0)/1000).toFixed(1));write('runtime-error',s.plant?.lastError||'');
  root.querySelector('#run-dot')?.classList.toggle('running',s.running);
  for(const el of root.querySelectorAll('[data-monitor-address]')){const v=r?.values[el.dataset.monitorAddress];if(v!==undefined){el.textContent=typeof v==='boolean'?v?'1':'0':String(v);el.classList.toggle('on',!!v);}}
  const monitor=root.querySelector('#plc-monitor');if(monitor&&project)monitor.innerHTML=monitorMarkup(project,s.plant);
  const blocks=root.querySelector('#block-monitor');if(blocks&&project)blocks.innerHTML=blockMarkup(s.plant,project.modules.plc);
  for(const el of root.querySelectorAll('[data-rung-status]'))el.classList.toggle('rung-on',!!r?.rungs[el.dataset.rungStatus]?.on);
  for(const el of root.querySelectorAll('[data-branch-status]')){const [id,i]=el.dataset.branchStatus.split(':');el.classList.toggle('branch-on',!!r?.rungs[id]?.branches[Number(i)]);}
  for(const el of root.querySelectorAll('[data-sfc-status]'))el.classList.toggle('sfc-active',r?.activeStep===el.dataset.sfcStatus);
  if(project)for(const card of root.querySelectorAll('[data-equipment]')){
    const id=card.dataset.equipment,eq=project.modules.simulation.equipment.find(x=>x.id===id),v=s.plant?.equipment[id];if(!eq||!v)continue;
    card.classList.toggle('equipment-on',!!v.on);
    const signal=card.querySelector('[data-eq-signal]');if(signal){signal.textContent=v.on?'ON':'OFF';signal.classList.toggle('on',!!v.on);}
    const reading=card.querySelector('[data-eq-value]');if(reading)reading.textContent=['tank','conveyor','motor','fan','cylinder','temperature','level'].includes(eq.type)?Number(v.value).toFixed(1)+(eq.type==='temperature'?' °C':' %'):v.on?'Ativo':'Inativo';
    const total=card.querySelector('[data-eq-total]');if(total&&eq.type==='conveyor')total.textContent='Peças: '+v.total;
    const piece=card.querySelector('.moving-piece');if(piece)piece.style.transform='translateX('+(v.value*1.48)+'px)';
    const liquid=card.querySelector('.tank-liquid');if(liquid)liquid.style.transform='scaleY('+(v.value/100)+')';
    const rod=card.querySelector('.cylinder-rod');if(rod)rod.style.transform='translateX('+(v.value*.58)+'px)';
    const toggle=card.querySelector('[data-toggle-label]');if(toggle)toggle.textContent=s.plant.manual[id]?'Desativar':'Ativar';
  }
  if(page==='analysis'&&project?.modules.electrical.analysis){
   const a=s.analysisResult;write('analysis-error',s.analysisError||'');write('analysis-v',a?fmt(a.probeVolts):'—');write('analysis-i',a?fmt(a.probeAmps):'—');write('analysis-w',a?fmt(a.watts):'—');write('analysis-power',a?fmt(a.vars)+' var · '+fmt(a.va)+' VA':'Sem cálculo');
   const b=new Map((a?.branches||[]).map(x=>[x.id,x]));
   for(const [suffix,prop] of [['v','volts'],['i','amps'],['w','watts'],['trip','tripped']])for(const el of root.querySelectorAll('[data-analysis-'+suffix+']')){const x=b.get(el.getAttribute('data-analysis-'+suffix));el.textContent=prop==='tripped'?(x?.tripped?' · DISPARADO':''):x?fmt(x[prop]):'—';}
   for(const el of root.querySelectorAll('[data-analysis-node]')){const z=a?.voltages[el.dataset.analysisNode];el.textContent=z?fmt(Math.hypot(z.r,z.i))+' V':'—';}
   const scope=root.querySelector('#analysis-scope');if(scope)scope.innerHTML=plot(project.modules.electrical.analysis,a);
  }
  const wm=root.querySelector('#watch-monitor');if(wm&&project)wm.innerHTML=watchMarkup(project.modules.plc,s);
  for(const el of root.querySelectorAll('[data-graph-value]'))el.textContent=r?.graph?.[el.dataset.graphValue]??'—';
  for(const el of root.querySelectorAll('[data-graph-state]'))el.classList.toggle('graph-active',!!r?.graph?.[el.dataset.graphState]);
  for(const el of root.querySelectorAll('[data-graph-link]'))el.setAttribute('stroke',r?.graph?.[el.dataset.graphLink]?'#34cda0':'var(--diagram-ink)');
  if(r?.grafcet)for(const el of root.querySelectorAll('[data-graf-state]'))el.classList.toggle('graph-active',r.grafcet.active.includes(el.dataset.grafState));
  const pn=s.pneuTest||s.plant?.pneumatic,c=project?.modules.pneumatic;
  if(pn&&c){const x=Math.max(0,Math.min(1,pn.position/c.stroke))*154;write('pneu-position',pn.position.toFixed(2)+' mm');write('pneu-force',pn.force.toFixed(2)+' N');write('pneu-speed',pn.velocity.toFixed(2)+' mm/s');write('pneu-ap',pn.aBar.toFixed(2)+' bar');write('pneu-bp',pn.bBar.toFixed(2)+' bar');write('pneu-spool',pn.spool);write('pneu-conflict',pn.conflict?'Comandos incompatíveis: válvula neutralizada.':'');
   root.querySelector('#pneu-line-a')?.setAttribute('stroke',pn.aBar>.5?'#38b9ea':'var(--diagram-ink)');root.querySelector('#pneu-line-b')?.setAttribute('stroke',pn.bBar>.5?'#e1a453':'var(--diagram-ink)');
   root.querySelector('#pneu-piston')?.setAttribute('transform','translate('+x+' 0)');const a=root.querySelector('#pneu-chamber-a'),b=root.querySelector('#pneu-chamber-b');a?.setAttribute('width',30+x);a?.setAttribute('opacity',.1+pn.aBar/Math.max(1,c.pressure)*.5);b?.setAttribute('x',289+x);b?.setAttribute('width',Math.max(0,221-x));b?.setAttribute('opacity',.1+pn.bBar/Math.max(1,c.pressure)*.5);}
  const er=s.plant?.electrical?.result;if(er)write('integration-electrical-state',(er.fault||'Sem curto-circuito ideal detetado')+' · '+Object.values(er.energized||{}).filter(Boolean).length+' cargas energizadas');
  if(page==='lab'&&project?.modules.training&&!s.labCatalog){factoryRenderer?.update(isAcademy(project.modules.training)?s.plant?.training?.academy:isFilling(project.modules.training)?s.plant?.training?.filling:s.plant?.factory,s.selected);updateLab(root,project,s);}
  if(page==='factory'&&project){const f=project.modules.factory||newFactory(),st=s.plant?.factory;factoryRenderer?.update(st,s.selected);if(f.campus)updateCampusPanel(root,f,st,r?.values,s.manualInputs);updateActuationPanel(root,f,st);if(f.actuationDemo){write('actuation-demo-state',r?.values.M0?'EM MARCHA':'PARADA');root.querySelector('#actuation-demo-state')?.classList.toggle('on',!!r?.values.M0);for(const el of root.querySelectorAll('[data-eng="actuation-command"][data-id^="I"]')){const on=!!s.manualInputs[el.dataset.id];el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on));}}write('factory-produced',st?.produced||0);write('factory-robot-cycles',Object.values(st?.robots||{}).reduce((sum,a)=>sum+a.cycles,0));write('factory-process-state',(f.campus?r?.values['M0']:r?.values['Q0.0'])?'EM MARCHA':'PARADA');root.querySelector('#factory-process-state')?.classList.toggle('on',!!(f.campus?r?.values['M0']:r?.values['Q0.0']));write('factory-completed',st?.completed||0);write('factory-packed',st?.packedBottles||0);write('factory-grades',st?.grades||0);write('factory-rejects',st?.rejected||0);write('factory-volume',(st?.materialMoved||0).toFixed(1)+' L');for(const el of root.querySelectorAll('[data-factory-level]')){const o=f.objects.find(o=>o.id===el.dataset.factoryLevel);el.textContent=(st?.levels?.[o.id]??o.initialLevel).toFixed(1)+' L';}write('factory-collisions',st?.collisionCount||0);write('factory-scene-state',(Object.keys(st?.pieces||{}).length)+' peças no piso');const list=root.querySelector('#factory-collision-list');if(list)list.innerHTML=collisionMarkup(st);
   for(const el of root.querySelectorAll('[data-factory-state]')){const o=f.objects.find(x=>x.id===el.dataset.factoryState);const v=o?.type==='button'?st?.buttons[o.id]:['sensor','tank'].includes(o?.type)&&o.tag?r?.values[o.tag]:st?.active[o?.id];el.textContent=v?'ON':'OFF';el.classList.toggle('on',!!v);}}
  if(page==='network'&&project)updateNetwork(root,project.modules.network||newNetwork(),s.plant?.network);
  if(page==='hmi'&&project){if(project.modules.booster?.enabled&&!s.boosterEditor)updateBooster(root,project,s);else updateHMI(root,project.modules.hmi||newHMI(),s.plant,s.manualInputs);}
  const events=root.querySelector('#events-table');if(events)events.innerHTML=eventMarkup(s.plant);
 }
 function tick(){
  if(!project)return;
  try{s.plant ||= initPlant(project.modules);s.pneuTest=null;stepPlant(project.modules,s.plant,{...s.manualInputs,...s.hmiPulses},dt());clearTrainingPulses(s.plant.training);for(const a of Object.keys(s.hmiPulses))s.manualInputs[a]=0;s.hmiPulses={};s.plant.lastError='';
   for(const a of project.modules.plc.watch||[]){const xs=s.watchTrace[a]||=[];xs.push(s.plant.plc.values[a]??0);if(xs.length>60)xs.shift();}
   if(project.modules.electrical.analysis?.elements.length){try{solve();}catch(err){s.analysisResult=null;s.analysisError=err.message;}}
}
  catch(error){s.plant.lastError=error.message;pause();notify(error.message,true);}
  updateRuntime();
 }
 function run(){if(!project)throw Error('Selecione projeto.');const v=validateSimulation(project.modules);if(!v.valid)throw Error(v.errors.join(' '));if(s.running)return;s.running=true;timer=setInterval(tick,Math.max(20,dt()/s.speed));updateRuntime();}
 function downloadSvg(name,svg){download(name,svg,'image/svg+xml');}
 async function png(svg,name){
  const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{await new Promise((ok,fail)=>{img.onload=ok;img.onerror=()=>fail(Error('Não foi possível converter o SVG.'));img.src=url;});
   const canvas=document.createElement('canvas');canvas.width=img.naturalWidth||1680;canvas.height=img.naturalHeight||1080;canvas.getContext('2d').drawImage(img,0,0);
   const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));if(!blob)throw Error('Não foi possível criar PNG.');const pngUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=pngUrl;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(pngUrl),2000);
  }finally{URL.revokeObjectURL(url);}
 }
 async function action(a,id,el){
  if(a==='academy-op'){academyOperator(s.plant.training.academy,id);updateRuntime();return;}
  if(a==='academy-export'){download(slug(project.name)+'-producao.csv',csv(academyReport(project,s)),'text/csv');return;}
  if(a==='lab-tab'){s.labTab=id;s.selected='';refresh();return;}
  if(a==='lab-select'){s.selected=id;updateRuntime();return;}
  if(a==='lab-camera'){factoryRenderer?.camera(id);return;}
  if(a==='lab-fullscreen'){const el=root.querySelector('.lab-workspace');if(document.fullscreenElement)await document.exitFullscreen();else await el.requestFullscreen();return;}
  if(a==='lab-control'){
   if(!project.modules.training)throw Error('Selecione um laboratório.');
   s.plant ||= initPlant(project.modules);trainingControl(s.plant.training,id);if(id==='start'&&!s.running)run();tick();return;
  }
  if(a==='lab-reset'){resetRuntime();s.labMessage='';refresh();return;}
  if(a==='lab-reference'||a==='lab-blank'){
   if(a==='lab-reference'&&workOrderFor(project?.id)?.status==='active'&&project.modules.training?.mode==='practice')throw Error('A solução de referência está bloqueada nesta ordem. Programe a montagem e execute os ensaios.');
   if(!confirm(a==='lab-reference'?'Substituir o programa atual pela referência?':'Eliminar instruções do programa atual?'))return;
   edit(m=>{m.plc=a==='lab-reference'?referenceProgram(m.training,m.plc.language==='GRAFCET'&&m.training.scenario==='lab-car-wash'?'GRAFCET':m.plc.language==='ST'?'ST':'LD'):emptyLabProgram(m.training,m.plc.language==='GRAFCET'&&m.training.scenario==='lab-car-wash'?'GRAFCET':m.plc.language==='ST'?'ST':'LD');s.rungOpen='';});return;
  }
  if(a==='lab-test'){s.labResult=assessLab(project.modules,initPlant,stepPlant);s.labTab='tests';onLabAssessment(project,s.labResult,s.plant?.training);refresh();return;}
  if(a==='lab-report'){if(!s.labResult)throw Error('Execute os ensaios primeiro.');const r=s.labResult;download(slug(project.name)+'-ensaio.csv',csv([['Projeto',project.name],['Resultado',r.passed+'/'+r.total],['Critério','Estado','Observação'],...r.checks.map(x=>[x.name,x.ok?'APROVADO':'FALHA',x.detail])]),'text/csv');return;}
  if(a==='lab-fault'){if(workOrderFor(project?.id)?.status==='active'&&project.modules.training?.mode==='diagnostic')throw Error('A avaria desta ordem é fixa até à reparação.');const st=s.plant.training,available=FAULTS.filter(([a])=>a!==st.fault);st.fault=available[Math.floor(Math.random()*available.length)][0];st.repaired=false;st.measurements=[];st.attempts=0;s.labMessage='';tick();refresh();return;}
  if(a==='run'){run();return;}if(a==='pause'){pause();return;}if(a==='step'){pause();tick();return;}if(a==='reset'){resetRuntime();refresh();return;}
  if(a==='undo'){historyMove(s.history,s.redo);return;}if(a==='redo'){historyMove(s.redo,s.history);return;}if(a==='print'){window.print();return;}
  if(a==='analyze-run'||a==='analysis-rearm'){if(a==='analysis-rearm')s.analysisTrips=[];try{solve();}catch(err){s.analysisResult=null;s.analysisError=err.message;}refresh();return;}
  if(a==='analysis-export'){const r=solve();download(slug(project.name)+'-medidas.csv',csv([['Elemento','Tipo','U (V)','I (A)','P (W)','Q (var)','S (VA)'],...r.branches.map(b=>[b.name,b.type,b.volts,b.amps,b.watts,b.vars,b.va])]),'text/csv');return;}
  if(a==='analysis-select'){s.selected=id;refresh();return;}
  if(a==='analysis-del-node'){edit(m=>deleteNode(circuit(m),id));return;}
  if(a==='analysis-remove'){edit(m=>{const c=circuit(m);c.elements=c.elements.filter(x=>x.id!==id);if(c.probeElement===id)c.probeElement='';s.selected='';});return;}
  if(a==='graph-language'){edit(m=>{m.plc.language=id;if(id==='GRAFCET')graf(m);else graph(m);s.selected='';s.graphWire='';});return;}
  if(a==='graph-example'){if(!confirm('Substituir o programa gráfico ativo pelo exemplo?'))return;edit(m=>{m.plc.language=id;if(id==='GRAFCET')m.plc.grafcet=exampleGrafcet();else {m.plc.graphs ||= {};m.plc.graphs[id]=exampleGraph(id);}s.selected='';s.graphWire='';});return;}
  if(a==='graph-out'){s.graphWire=id;refresh();return;}
  if(a==='graph-in'){if(!s.graphWire)throw Error('Selecione primeiro um pino de saída.');edit(m=>{const g=graph(m);addGraphLink(g,s.graphWire,id,Number(el.dataset.port));graphOrder(g);s.graphWire='';},{refreshView:true});return;}
  if(a==='graph-cancel-wire'){s.graphWire='';refresh();return;}
  if(['graph-select','graph-select-link','graf-select','graf-select-transition'].includes(a)){s.selected=id;refresh();return;}
  if(a==='graph-del'){edit(m=>{removeGraphNode(graph(m),id);s.selected='';s.graphWire='';});return;}
  if(a==='graph-del-link'){edit(m=>{const g=graph(m);g.links=g.links.filter(x=>x.id!==id);s.selected='';});return;}
  if(a==='graph-del-function'){edit(m=>{if(Object.values(m.plc.graphs||{}).some(g=>g.nodes.some(n=>n.type==='FUNC'&&n.ref===id)))throw Error('Remova primeiro os blocos que utilizam a função.');m.plc.functions=(m.plc.functions||[]).filter(f=>f.name!==id);});return;}
  if(a==='graf-add-step'){edit(m=>{const g=graf(m),n=newStep('Etapa '+g.steps.length,!g.steps.length,80+g.steps.length%5*220,70+Math.floor(g.steps.length/5)*150);g.steps.push(n);s.selected=n.id;});return;}
  if(a==='graf-del-step'){edit(m=>{const g=graf(m);g.steps=g.steps.filter(x=>x.id!==id);g.transitions=g.transitions.filter(t=>!t.from.includes(id)&&!t.to.includes(id));s.selected='';});return;}
  if(a==='graf-del-transition'){edit(m=>{const g=graf(m);g.transitions=g.transitions.filter(t=>t.id!==id);s.selected='';});return;}
  if(a==='watch-del'){edit(m=>{m.plc.watch=(m.plc.watch||[]).filter(x=>x!==id);delete s.watchTrace[id];},{keepRuntime:true});return;}
  if(a==='watch-export'){download(slug(project.name)+'-watch.csv',csv([['Endereço','Amostra (janela de 60)','Valor'],...Object.entries(s.watchTrace).flatMap(([a,xs])=>xs.map((v,i)=>[a,i+1,v]))]),'text/csv');return;}
  if(a==='bridge-del'){edit(m=>{m.integration.links=m.integration.links.filter(x=>x.id!==id);});return;}
  if(a==='bridge-toggle'){edit(m=>{const l=m.integration.links.find(x=>x.id===id),c=m.electrical[l.kind].components.find(x=>x.id===l.componentId);c.closed=!c.closed;},{keepRuntime:true});return;}
  if(a==='pneu-test'){if(s.running)throw Error('Pause a execução PLC antes do ensaio manual.');const c={...(project.modules.pneumatic||newPneumatic()),enabled:true};s.pneuTest ||=initPneumatic(c);stepPneumatic(c,s.pneuTest,{},100,{extend:id==='extend',retract:id==='retract'});refresh();return;}
  if(a==='pneu-reset'){s.pneuTest=initPneumatic(project.modules.pneumatic||newPneumatic());refresh();return;}
  if(a==='factory-example'){if(project.modules.factory?.objects.length&&!confirm('Substituir a fábrica virtual atual?'))return;edit(m=>{m.factory=factoryExample();s.selected='';});return;}
  if(a==='factory-process'){const f=project.modules.factory,tag=id==='start'?'I0.0':'I0.1',o=f?.objects.find(o=>o.type==='button'&&o.tag===tag);if(!o||!f.enabled)throw Error('Configure um botão virtual de marcha/paragem.');s.plant ||=initPlant(project.modules);for(const b of f.objects.filter(o=>o.type==='button'))s.plant.factory.buttons[b.id]=false;s.plant.factory.buttons[o.id]=true;if(id==='start'&&!s.running)run();tick();s.plant.factory.buttons[o.id]=false;updateRuntime();return;}
  if(a==='campus-report'){const st=s.plant?.factory,c=st?.campus;if(!c)throw Error('Inicie a simulação do complexo.');const rows=[['Indicador','Valor','Unidade'],['Tempo',st.time/1000,'s'],['Garrafas embaladas',st.packedBottles,'un'],['Grades',st.grades,'un'],['Garrafas rejeitadas',st.rejected,'un'],['Paletes expedidas',c.shipped,'un'],['Paletes no armazém',c.warehouse,'un'],['Bebida envasada',c.liquidUsed,'L'],['Ar comprimido',c.air,'bar'],...Object.entries(st.levels).map(([id,v])=>[project.modules.factory.objects.find(o=>o.id===id)?.name||id,v,'L'])];if(c.v2){const v=c.v2;rows.push(['Energia estimada',v.energy,'kWh'],['Potência estimada',v.kW,'kW'],['Garrafas vazias',v.emptyBottles,'un'],['Grades vazias',v.emptyCrates,'un'],['Receções',v.deliveries,'un'],['Congestionamentos',v.jamCount,'un'],['Qualidade',v.quality,'%']);}download((c.v2?'IL-2000':'IL-901')+'-relatorio-producao.csv',csv(rows),'text/csv');return;}
  if(a==='campus-fault'){assertManual(id);s.manualInputs[id]=!s.manualInputs[id];if(!s.running)tick();else updateRuntime();return;}
  if(a==='campus-recipe'){assertManual('AI0');s.manualInputs.AI0=Number(id);if(!s.running)tick();else updateRuntime();return;}
  if(a==='builder-mode'){if(!['select','place','preset'].includes(id))return;s.builder.mode=id;s.builderOpen=true;redrawBuilder();return;}
  if(a==='builder-type'){if(!FACTORY_TYPES[id])return;s.builder.type=id;s.builder.mode='place';s.builderOpen=true;redrawBuilder();return;}
  if(a==='builder-preset'){if(!cellPresets[id])return;s.builder.preset=id;s.builder.mode='preset';s.builderOpen=true;redrawBuilder();return;}
  if(a==='actuation-command'){if(!project.modules.factory.actuationDemo)throw Error('Use o programa PLC do projeto.');if(id==='start'||id==='stop'){const tag=id==='start'?'I20.0':'I20.1';assertManual(tag);s.manualInputs[tag]=true;if(id==='start'&&!s.running)run();tick();s.manualInputs[tag]=false;updateRuntime();}else{assertManual(id);s.manualInputs[id]=!s.manualInputs[id];if(!s.running)tick();else updateRuntime();}return;}
  if(a==='actuation-edit'){s.actuationEdit=id;s.actuationOpen=true;redrawActuation();return;}
  if(a==='actuation-delete'){edit(m=>{const f=factory(m);f.actuation=(f.actuation||[]).filter(c=>c.id!==id);s.actuationEdit='';});return;}
  if(a==='factory-select'){s.selected=id;const plan=root?.querySelector('#builder-plan');if(plan){const t=document.createElement('template');t.innerHTML=floorPlan(project.modules.factory,s);plan.replaceWith(t.content.firstElementChild);}const inspector=root?.querySelector('.factory-layout .wb-inspector');if(inspector){const tpl=document.createElement('template');tpl.innerHTML=factoryView(project,s);const updated=tpl.content.querySelector('.factory-layout .wb-inspector');if(updated)inspector.innerHTML=updated.innerHTML;root.querySelectorAll('.factory-machine-table tbody tr').forEach(row=>row.classList.toggle('selected-row',row.querySelector('[data-eng="factory-select"]')?.dataset.id===id));updateRuntime();populateAssetSelect();}else refresh();return;}
  if(a==='factory-camera'){factoryRenderer?.camera(id);return;}
  if(a==='factory-drag'){s.factoryDrag=!s.factoryDrag;if(s.factoryDrag&&s.running)pause();factoryRenderer?.drag(s.factoryDrag);if(el)el.textContent=s.factoryDrag?'Modo arrastar ativo':'Arrastar máquinas';return;}
  if(a==='asset-import'){if(!project.modules.factory.objects.some(o=>o.id===id))throw Error('Selecione uma máquina.');const input=root.querySelector('#asset-file');input.dataset.machine=id;input.click();return;}
  if(a==='asset-restore'){edit(m=>{const o=m.factory.objects.find(o=>o.id===id);if(!o)throw Error('Equipamento não encontrado.');delete o.asset;},{keepRuntime:true});return;}
  if(a==='asset-download'){const a=await modelBytes(id);download(a.name,a.bytes,a.name.endsWith('.glb')?'model/gltf-binary':'model/gltf+json');return;}
  if(a==='factory-add-type'){formAction('factory-add',{type:id});return;}
  if(a==='factory-duplicate'){edit(m=>{const f=factory(m),base=f.objects.find(o=>o.id===id),o={...base,id:crypto.randomUUID(),tag:'',name:base.name.slice(0,51)+' (cópia)'};placeNew(f,o);f.objects.push(o);checkAdvanced(f,validateFactory);s.selected=o.id;});return;}
  if(a==='factory-unlink'){edit(m=>{const f=factory(m);f.fluidLinks=(f.fluidLinks||[]).filter(l=>l.id!==id);});return;}
  if(a==='factory-delete'){edit(m=>{const f=factory(m);f.objects=f.objects.filter(o=>o.id!==id);f.fluidLinks=(f.fluidLinks||[]).filter(l=>![l.from,l.to,l.pump,l.valve,l.requires,l.waste].includes(id));f.actuation=(f.actuation||[]).filter(c=>![c.source,c.regulator,c.valve,c.cylinder].includes(id));s.selected='';});return;}
  if(a==='factory-button'){const f=project.modules.factory,o=f?.objects.find(o=>o.id===id);if(!o||o.type!=='button')throw Error('Botão inexistente.');if(!f.enabled)throw Error('Ative a fábrica virtual.');s.plant ||=initPlant(project.modules);s.plant.factory.buttons[id]=!s.plant.factory.buttons[id];if(!s.running)tick();else updateRuntime();return;}
  if(a==='net-example'){if(project.modules.network?.nodes.length&&!confirm('Substituir rede virtual atual?'))return;edit(m=>{const n={...newNetwork(),enabled:true};for(const [i,p] of PROTOCOLS.entries()){const d=newNetworkNode(p,i);d.name=p;d.direction=i===0?'read':'publish';d.tag=i===0?'AI6':'Q0.0';d.value=42;n.nodes.push(d);}m.network=n;s.selected='';});return;}
  if(a==='net-select'){s.selected=id;refresh();return;}
  if(a==='net-toggle'){edit(m=>{const d=network(m).nodes.find(d=>d.id===id);d.online=!d.online;},{keepRuntime:true});return;}
  if(a==='net-delete'){edit(m=>{network(m).nodes=network(m).nodes.filter(d=>d.id!==id);s.selected='';});return;}
  if(a==='net-export'){download(slug(project.name)+'-rede.csv',csv([['Tempo (ms)','Nó','Estado','Pedido','Resposta'],...(s.plant?.network.log||[]).map(x=>[x.time,x.node,x.status,x.request,x.response])]),'text/csv');return;}
  if(a==='gateway-list'){try{const r=await fetch('/api/gateway/targets'),b=await r.json();if(!r.ok)throw Error(b.error||'Gateway indisponível.');s.gatewayTargets=b.targets||[];s.gatewayStatus=b.enabled?'Gateway ativado; selecione destino autorizado.':'Gateway desativado. Modo virtual disponível.';}catch(err){s.gatewayTargets=[];s.gatewayStatus='Gateway local indisponível: '+err.message;}refresh();return;}
  if(a==='booster-fullscreen'){const el=root;if(document.fullscreenElement)await document.exitFullscreen();else await el.requestFullscreen();return;}
  if(a==='booster-mode'){s.boosterEditor=!s.boosterEditor;refresh();return;}
  if(a==='booster-tab'){s.boosterTab=id;refresh();return;}
  if(a==='booster-command'){
   if(!project.modules.booster?.enabled)throw Error('Abra o projeto de pressurização.');
   if(id==='ack'){for(const a of project.modules.hmi.alarms)acknowledge(project.modules.hmi,s.plant.hmi,a.id,s.plant.plc.elapsed);updateRuntime();return;}
   if(id==='start'||id==='stop'){const a=id==='start'?'I0.0':'I0.1';assertManual(a);s.hmiPulses[a]=true;if(id==='start'&&!s.running)run();tick();return;}
   const m=/^(enable|disable)-([012])$/.exec(id);if(m){const a='I0.'+(Number(m[2])+2);assertManual(a);s.manualInputs[a]=m[1]==='disable';if(!s.running)tick();else updateRuntime();return;}
   throw Error('Comando inválido.');
  }
  if(a==='hmi-example'){if(project.modules.hmi?.widgets.length&&!confirm('Substituir sinótico atual?'))return;edit(m=>{m.hmi=hmiExample();s.selected='';},{keepRuntime:true});return;}
  if(a==='hmi-mode'){s.hmiEdit=!s.hmiEdit;refresh();return;}
  if(a==='hmi-select'){s.selected=id;refresh();return;}
  if(a==='hmi-delete'){edit(m=>{hmi(m).widgets=hmi(m).widgets.filter(w=>w.id!==id);s.selected='';},{keepRuntime:true});return;}
  if(a==='hmi-pulse'||a==='hmi-toggle'){if(s.hmiEdit)throw Error('Ative o modo de operação.');const w=project.modules.hmi.widgets.find(w=>w.id===id);assertManual(w.tag);if(a==='hmi-pulse'){s.hmiPulses[w.tag]=w.tag.startsWith('AI')?w.value:!!w.value;if(project.modules.factory?.campus&&w.tag==='I2.0'&&!s.running)run();if(!s.running||project.modules.factory?.campus)tick();}else{s.manualInputs[w.tag]=!(s.manualInputs[w.tag]??s.plant?.plc.values[w.tag]);if(!s.running)tick();}updateRuntime();return;}
  if(a==='hmi-ack'){if(s.plant?.hmi)acknowledge(project.modules.hmi,s.plant.hmi,id,s.plant.plc.elapsed);updateRuntime();return;}
  if(a==='hmi-alarm-del'){edit(m=>{hmi(m).alarms=hmi(m).alarms.filter(x=>x.id!==id);},{keepRuntime:true});if(s.plant?.hmi)delete s.plant.hmi.alarms[id];return;}
  if(a==='hmi-recipe-del'){edit(m=>{hmi(m).recipes=hmi(m).recipes.filter(x=>x.id!==id);},{keepRuntime:true});return;}
  if(a==='hmi-recipe-apply'){const values=recipeValues(project.modules.hmi,id);Object.keys(values).forEach(assertManual);Object.assign(s.manualInputs,values);if(!s.running)tick();refresh();return;}
  if(a==='hmi-export'){const h=project.modules.hmi||newHMI(),st=s.plant?.hmi,history=st?.samples||[],alarms=st?.events||[],tags=[...new Set(history.flatMap(x=>Object.keys(x.values)))];if(id==='history')download(slug(project.name)+'-historico.csv',csv([['Tempo (ms)',...tags],...history.map(x=>[x.time,...tags.map(a=>x.values[a]??'')])]),'text/csv');else if(id==='alarms')download(slug(project.name)+'-alarmes.csv',csv([['Tempo (ms)','Alarme','Evento','Valor','Prioridade'],...alarms.map(x=>[x.time,x.label,x.event,x.value,x.priority])]),'text/csv');else download(slug(project.name)+'-relatorio-scada.html','<!doctype html><meta charset="utf-8"><title>Relatório SCADA</title><style>body{font-family:system-ui;max-width:950px;margin:40px auto}table{border-collapse:collapse;width:100%}td,th{padding:8px;border:1px solid #ccc;text-align:left}h1{color:#174c52}</style><h1>IndustrialLab — Relatório SCADA</h1><p>Projeto: '+e(project.name)+' · '+(s.plant?.plc.elapsed||0)+' ms simulados</p><h2>Variáveis atuais</h2><table><tr><th>Endereço</th><th>Valor</th></tr>'+Object.entries(s.plant?.plc.values||{}).map(([a,v])=>'<tr><td>'+e(a)+'</td><td>'+e(v)+'</td></tr>').join('')+'</table><h2>Alarmes e eventos</h2><table><tr><th>Tempo (ms)</th><th>Alarme</th><th>Evento</th><th>Valor</th></tr>'+alarms.map(x=>'<tr><td>'+x.time+'</td><td>'+e(x.label)+'</td><td>'+e(x.event)+'</td><td>'+e(x.value)+'</td></tr>').join('')+'</table><p>Amostras registadas nesta sessão: '+history.length+'. Modelo educativo; relatório não certificado.</p>','text/html');return;}
  if(a==='el-kind'){s.kind=id;s.selected='';s.wire=null;s.dc=null;refresh();return;}
  if(a==='el-zoom'){s.zoom=id==='reset'?1:Math.max(.7,Math.min(2,s.zoom+(id==='in'?.2:-.2)));refresh();return;}
  if(a==='el-select'||a==='el-wire-select'){s.selected=id;refresh();return;}
  if(a==='el-cancel-wire'){s.wire=null;refresh();return;}
  if(a==='el-port'){
   const endpoint={component:id,terminal:el.dataset.terminal};if(!s.wire){s.wire=endpoint;s.selected=id;refresh();return;}
   const source=s.wire;edit(m=>connect(diagram(m),source,endpoint),{refreshView:false});s.wire=null;refresh();return;
  }
  if(a==='el-toggle'){const old=s.dc?.energized||evaluateDC(diagram()).energized;edit(m=>{const c=findComponent(m,id);c.closed=!c.closed;},{refreshView:false,keepRuntime:true});s.dc=evaluateDC(diagram(),old);refresh();return;}
  if(a==='el-rotate'){edit(m=>{const c=findComponent(m,id);c.rotation=((c.rotation||0)+90)%360;});return;}
  if(a==='el-copy'){edit(m=>{const c=findComponent(m,id),n=addComponent(diagram(m),c.ref,c.x+40,c.y+100);n.rotation=c.rotation;n.closed=c.closed;n.params=structuredClone(c.params||{});s.selected=n.id;});return;}
  if(a==='el-remove'){if(confirm('Eliminar componente e respetivos fios?'))edit(m=>{removeComponent(diagram(m),id);if(m.integration)m.integration.links=m.integration.links.filter(l=>l.componentId!==id||l.kind!==s.kind);s.selected='';s.wire=null;});return;}
  if(a==='el-remove-wire'){edit(m=>{const d=diagram(m);d.connections=d.connections.filter(w=>w.id!==id);s.selected='';});return;}
  if(a==='el-analyze'){if(s.kind!=='control')throw Error('Análise CC disponível apenas em comando.');s.dc=evaluateDC(diagram(),s.dc?.energized||{});refresh();notify(s.dc.fault||'Análise de conectividade concluída.',!!s.dc.fault);return;}
  if(a==='el-validate'){const v=validateElectrical(diagram(),s.kind);notify(v.errors.length?v.errors.join(' '):'Validação topológica concluída.',!v.valid);refresh();return;}
  if(a==='el-export-svg'||a==='el-export-png'){const svg=schematicSVG(diagram(),{dc:s.dc},true),name=slug(project.name)+'-'+s.kind;return a==='el-export-svg'?downloadSvg(name+'.svg',svg):png(svg,name+'.png');}
  if(a==='plc-language'){edit(m=>{m.plc.language=id;});return;}
  if(a==='plc-add-rung'){edit(m=>{const n=rung();n.name='Rede '+(m.plc.networks.length+1);m.plc.networks.push(n);s.rungOpen=n.id;});return;}
  if(a==='plc-del-rung'){if(confirm('Eliminar rede?'))edit(m=>{m.plc.networks=m.plc.networks.filter(n=>n.id!==id);});return;}
  if(a==='plc-move-rung'){edit(m=>{const ns=m.plc.networks,i=ns.findIndex(x=>x.id===id),j=i+Number(el.dataset.dir);if(j>=0&&j<ns.length)[ns[i],ns[j]]=[ns[j],ns[i]];});return;}
  if(a==='plc-add-branch'){edit(m=>{findRung(m,id).branches.push([contact()]);});return;}
  if(a==='plc-del-branch'){edit(m=>{const n=findRung(m,id);if(n.branches.length<=1)throw Error('A rede deve manter um ramo.');n.branches.splice(Number(el.dataset.branch),1);});return;}
  if(a==='plc-add-contact'){edit(m=>findRung(m,id).branches[Number(el.dataset.branch)].push(contact()));return;}
  if(a==='plc-del-contact'){edit(m=>findRung(m,id).branches[Number(el.dataset.branch)].splice(Number(el.dataset.contact),1));return;}
  if(a==='plc-del-var'){edit(m=>{m.plc.variables=m.plc.variables.filter(v=>v.address!==id);});return;}
  if(a==='plc-add-step'){edit(m=>{m.plc.steps ||= [];const i=m.plc.steps.length;m.plc.steps.push({id:crypto.randomUUID(),name:'Etapa '+(i+1),output:'Q0.'+i,condition:'',next:''});});return;}
  if(a==='plc-del-step'){edit(m=>{m.plc.steps=m.plc.steps.filter(x=>x.id!==id);for(const x of m.plc.steps)if(x.next===id){x.next='';x.condition='';}});return;}
  if(a==='plc-toggle-manual'){s.manualInputs[id]=!s.manualInputs[id];refresh();return;}
  if(a==='plc-export'){const m=project.modules.plc;download(slug(project.name)+(m.language==='ST'?'.st':'-plc.json'),m.language==='ST'?m.st||'':JSON.stringify(m,null,2),m.language==='ST'?'text/plain':'application/json');return;}
  if(a==='sim-select'){s.selected=id;refresh();return;}
  if(a==='sim-toggle'){const eq=findEq(project.modules,id);s.plant ||= initPlant(project.modules);setManual(s.plant,eq,!s.plant.manual[id]);if(!s.running)tick();else updateRuntime();return;}
  if(a==='sim-remove'){if(confirm('Eliminar equipamento e associação de E/S?'))edit(m=>{removeEquipment(m,id);s.selected='';});return;}
  if(a==='sim-validate'){const v=validateSimulation(project.modules);notify(v.valid?'Configuração válida para o modelo.':v.errors.join(' '),!v.valid);refresh();return;}
  if(a==='sim-export-events'){download(slug(project.name)+'-eventos.csv',csv([['Tempo (ms)','Endereço','Valor'],...(s.plant?.events||[]).map(x=>[x.time,x.address,x.value])]),'text/csv');return;}
  if(a==='io-remove'){edit(m=>{m.io.mappings=m.io.mappings.filter(x=>x.id!==id);});return;}
  if(a==='io-export'){download(slug(project.name)+'-io.csv',csv([['Equipamento','Endereço','Direção'],...project.modules.io.mappings.map(x=>{const eq=findEq(project.modules,x.equipmentId);return [eq.name,x.address,direction(eq.type)];})]),'text/csv');return;}
  if(a==='as-view'){s.cabinetView=id;refresh();return;}
  if(['as-select','as-rail-select','as-wire-select'].includes(a)){s.selected=id;if(a==='as-rail-select')s.railId=id;refresh();return;}
  if(a==='as-remove'){if(confirm('Eliminar componente e cabos?'))edit(m=>{removeAssembly(m.assembly,id);s.selected='';});return;}
  if(a==='as-del-rail'){edit(m=>{if(m.assembly.components.some(c=>c.railId===id))throw Error('A calha tem componentes.');m.assembly.rails=m.assembly.rails.filter(r=>r.id!==id);s.selected='';});return;}
  if(a==='as-del-wire'){edit(m=>{m.assembly.connections=m.assembly.connections.filter(w=>w.id!==id);s.selected='';});return;}
  if(a==='as-export'){if(!project.modules.assembly.cabinet)throw Error('Crie o quadro.');downloadSvg(slug(project.name)+'-quadro.svg',cabinetSVG(project.modules.assembly,'',true));return;}
  if(a==='lesson-assess'){if(!project)throw Error('Selecione um projeto com programa PLC.');const lesson=LESSONS.find(x=>x.id===id);s.lessonOpen=id;s.assessment[id]=assessPLC(project.modules.plc,lesson.practical);if(s.assessment[id].passed){s.progress[id]={...s.progress[id],practical:true};storage.setItem(PROGRESS_KEY,JSON.stringify(s.progress));}refresh();return;}
  if(a.startsWith('cloud-'))return cloudAction(a,id);
 }
 async function formAction(name,d){
  if(name==='asset-set'){const meta=await modelInfo(d.assetId),ref={id:meta.id,name:meta.name.slice(0,100),fit:d.fit,rotation:Number(d.rotation),clip:Number(d.clip),mode:d.mode};if(!validateAssetRef(ref)||ref.clip>=((meta.builtin?1:meta.clips?.length)||0)&&ref.clip!==-1)throw Error('Configuração ou índice de clip inválido. Use -1 sem animação.');edit(m=>{const o=m.factory.objects.find(o=>o.id===s.selected);if(!o)throw Error('Selecione uma máquina.');o.asset=ref;},{keepRuntime:true});return;}
  if(name==='factory-physics'){edit(m=>{const f=factory(m);if(d.physics==='true')f.physics={acceleration:val(d.acceleration,'Aceleração'),congestionSeconds:val(d.congestionSeconds,'Congestionamento')};else delete f.physics;checkAdvanced(f,validateFactory);});return;}
  if(name==='builder-coordinates'){s.builderOpen=true;if(s.builder.mode==='select')s.builder.mode='place';installAt(val(d.x,'X'),val(d.z,'Z'));return;}
  if(name==='actuation-add'){edit(m=>{const f=factory(m),k=ACTUATION_KINDS[d.kind];if(!k)throw Error('Tecnologia inválida.');f.actuation ||= [];const ref={kind:d.kind,source:d.source,valve:d.valve,cylinder:d.cylinder,...(d.kind==='pneumatic'?{regulator:d.regulator}:{})};const c=makeActuation(ref);f.actuation.push(c);checkAdvanced(f,validateFactory);s.actuationOpen=true;s.actuationEdit=c.id;});return;}
  if(name==='actuation-edit'){edit(m=>{const f=factory(m),c=f.actuation?.find(a=>a.id===d.id);if(!c)throw Error('Circuito inexistente.');for(const k of ['pressure','stroke','speed'])c[k]=val(d[k],k);for(const [k,n] of [['homeTag','Fim de curso recuado'],['endTag','Fim de curso avançado'],['pressureTag','Pressão virtual'],['positionTag','Posição virtual (%)']]){const a=normalizeAddr(d[k]);c[k]=a;if(a&&!m.plc.variables.some(v=>v.address===a))m.plc.variables.push(makeVariable(a,n,a.startsWith('AI')?0:false));}checkAdvanced(f,validateFactory);const check=validateSimulation(m);if(!check.valid)throw Error(check.errors.join(' '));s.actuationOpen=true;s.actuationEdit=c.id;});return;}
  if(name==='factory-visual'){edit(m=>{const f=factory(m);if(!['eco','balanced','high'].includes(d.quality))throw Error('Qualidade visual inválida.');f.visualQuality=d.quality;},{keepRuntime:true});return;}
  if(name==='factory-config'){edit(m=>{const f=factory(m);Object.assign(f,{enabled:d.enabled==='true',width:val(d.width,'Largura'),depth:val(d.depth,'Profundidade')});checkAdvanced(f,validateFactory);});return;}
  if(name==='factory-add'){edit(m=>{const f=factory(m),o=createObject(d.type,f.objects.length);placeNew(f,o);f.objects.push(o);checkAdvanced(f,validateFactory);s.selected=o.id;});return;}
  if(name==='factory-link'){edit(m=>{const f=factory(m);f.fluidLinks ||= [];f.fluidLinks.push({id:crypto.randomUUID(),from:d.from,to:d.to,pump:d.pump,valve:d.valve,rate:val(d.rate,'caudal')});checkAdvanced(f,validateFactory);});return;}
  if(name==='factory-edit'){edit(m=>{const f=factory(m),o=f.objects.find(o=>o.id===s.selected);if(!o)throw Error('Objeto inexistente.');Object.assign(o,{name:safeLabel(d.name),tag:normalizeAddr(d.tag),active:d.active==='true'});for(const k of ['x','z','rotation','width','depth','height','speed'])o[k]=val(d[k],k);if(o.type==='tank')for(const k of ['capacity','initialLevel','levelLimit'])o[k]=val(d[k],k);checkAdvanced(f,validateFactory);});return;}
  if(name==='net-config'){edit(m=>{const n=network(m);Object.assign(n,{enabled:d.enabled==='true',localIP:d.localIP.trim(),prefix:val(d.prefix,'Prefixo')});checkAdvanced(n,validateNetwork);});return;}
  if(name==='net-add'){edit(m=>{const n=network(m),x=newNetworkNode(d.protocol,n.nodes.length);if(x.protocol==='Modbus RTU')x.unit=1+n.nodes.length;else{let slot=10;while(n.nodes.some(d=>d.ip==='192.168.10.'+slot)||n.localIP==='192.168.10.'+slot)slot++;x.ip='192.168.10.'+slot;}n.nodes.push(x);checkAdvanced(n,validateNetwork);s.selected=x.id;});return;}
  if(name==='net-edit'){edit(m=>{const n=network(m),x=n.nodes.find(x=>x.id===s.selected);if(!x)throw Error('Nó inexistente.');Object.assign(x,{name:safeLabel(d.name),protocol:d.protocol,ip:d.ip.trim(),topic:d.topic,nodeId:d.nodeId,serial:d.serial,direction:d.direction,tag:normalizeAddr(d.tag),online:d.online==='true'});for(const k of ['port','unit','register','fc','baud','latency','timeout','value'])x[k]=val(d[k],k);checkAdvanced(n,validateNetwork);});return;}
  if(name==='gateway-read'){try{if(!s.gatewayTargets.some(t=>t.id===d.id))throw Error('Destino não autorizado.');const r=await fetch('/api/gateway/read',{method:'POST',headers:{'Content-Type':'application/json','X-IndustrialLab-Lab':'1'},body:JSON.stringify({id:d.id})}),b=await r.json();if(!r.ok)throw Error(b.error||'Leitura falhou.');s.gatewayStatus=JSON.stringify(b,null,2);}catch(err){s.gatewayStatus='Erro: '+err.message;}refresh();return;}
  if(name==='academy-recipe'){if(s.running)throw Error('Pause a simulação antes de alterar o produto.');if(!BEVERAGES.some(x=>x.id===d.recipe))throw Error('Produto inválido.');if(!confirm('Alterar o produto reinicia a produção virtual e os contadores. Continuar?'))return;edit(m=>{m.training.recipe=d.recipe;});return;}
  if(name==='lab-measure'){const st=s.plant.training;trainingMeasure(st,s.plant.plc.values,d.point);refresh();return;}
  if(name==='lab-repair'){const st=s.plant.training;const ok=repairTraining(st,d.fault);s.labMessage=ok?'Reparação correta. Teste novamente.':st.fault?'Diagnóstico incorreto. Compare os pontos de medição.':'Não existe avaria para reparar.';tick();refresh();return;}
  if(name==='booster-settings'){const sp=val(d.setpoint,'Pressão'),demand=val(d.demand,'Demanda');if(sp<3||sp>8||demand<0||demand>100)throw Error('Parâmetros fora dos limites.');assertManual('AI0');assertManual('AI1');Object.assign(s.manualInputs,{AI0:sp,AI1:demand});if(!s.running)tick();notify('Parâmetros virtuais atualizados.');return;}
  if(name==='hmi-config'){edit(m=>{const h=hmi(m);h.width=val(d.width,'Largura');h.height=val(d.height,'Altura');checkAdvanced(h,validateHMI);},{keepRuntime:true});return;}
  if(name==='hmi-add'){edit(m=>{const h=hmi(m),w=newWidget(d.type,h.widgets.length);w.width=Math.min(w.width,h.width);w.height=Math.min(w.height,h.height);w.x=Math.max(0,Math.min(h.width-w.width,w.x));w.y=Math.max(0,Math.min(h.height-w.height,w.y));h.widgets.push(w);checkAdvanced(h,validateHMI);s.selected=w.id;},{keepRuntime:true});return;}
  if(name==='hmi-widget-edit'){edit(m=>{const h=hmi(m),w=h.widgets.find(w=>w.id===s.selected);Object.assign(w,{label:safeLabel(d.label),tag:normalizeAddr(d.tag),unit:d.unit});for(const k of ['x','y','width','height','min','max','value'])w[k]=val(d[k],k);checkAdvanced(h,validateHMI);},{keepRuntime:true});return;}
  if(name==='hmi-set'){if(s.hmiEdit)throw Error('Ative o modo de operação.');const w=project.modules.hmi.widgets.find(w=>w.id===d.id),v=val(d.value,'Setpoint');assertManual(w.tag);if(v<w.min||v>w.max)throw Error('Setpoint fora dos limites.');s.manualInputs[w.tag]=w.tag.startsWith('AI')?v:!!v;if(!s.running)tick();updateRuntime();return;}
  if(name==='hmi-alarm'){edit(m=>{const h=hmi(m);h.alarms.push({id:crypto.randomUUID(),label:safeLabel(d.label,100),tag:normalizeAddr(d.tag),op:d.op,threshold:val(d.threshold,'Limiar'),priority:d.priority});checkAdvanced(h,validateHMI);},{keepRuntime:true});return;}
  if(name==='hmi-recipe'){edit(m=>{const h=hmi(m),values=d.values.split(/\r?\n|,/).filter(x=>x.trim()).map(x=>{const parts=x.split('=');if(parts.length!==2)throw Error('Formato esperado: AI0=50');return {tag:normalizeAddr(parts[0]),value:val(parts[1].trim(),'Valor')};});h.recipes.push({id:crypto.randomUUID(),name:safeLabel(d.name),values});checkAdvanced(h,validateHMI);},{keepRuntime:true});return;}
  if(name==='hmi-history'){edit(m=>{const h=hmi(m);h.historyTags=[...new Set(d.tags.split(',').map(normalizeAddr).filter(Boolean))];checkAdvanced(h,validateHMI);},{keepRuntime:true});return;}
  if(name==='analysis-template'){if(project.modules.electrical.analysis?.elements.length&&!confirm('Substituir o circuito quantitativo?'))return;edit(m=>{m.electrical.analysis=circuitTemplate(d.type);s.selected='';});return;}
  if(name==='analysis-settings'){edit(m=>{const c=circuit(m);c.mode=d.mode;c.frequency=val(d.frequency,'Frequência');});return;}
  if(name==='analysis-node'){edit(m=>addNode(circuit(m),d.name));return;}
  if(name==='analysis-add'){edit(m=>{const c=circuit(m);if(d.a===d.b)throw Error('Selecione dois nós distintos.');if(c.elements.length>=160)throw Error('Limite de elementos.');const n=newElement(d.type,d.a,d.b,d.name||d.type+(c.elements.length+1));if(c.elements.some(e=>e.name===n.name))throw Error('Nome repetido.');if(n.type==='TR'){n.c=d.a;n.d=d.b;}c.elements.push(n);s.selected=n.id;});return;}
  if(name==='analysis-probe'){edit(m=>Object.assign(circuit(m),{probeA:d.probeA,probeB:d.probeB,probeElement:d.probeElement}),{keepRuntime:true});return;}
  if(name==='analysis-edit'){edit(m=>{const c=circuit(m),n=c.elements.find(x=>x.id===s.selected);if(!n||d.a===d.b)throw Error('Elemento ou terminais inválidos.');const name=safeLabel(d.name,40);if(c.elements.some(e=>e.id!==n.id&&e.name===name))throw Error('Nome repetido.');Object.assign(n,{name,a:d.a,b:d.b,closed:d.closed==='true',control:normalizeAddr(d.control)});for(const k of ['value','resistance','phase','baseHz','limit','ratio'])if(k in d)n[k]=val(d[k],k);if(n.type==='TR')Object.assign(n,{c:d.c,d:d.d});const v=validateCircuit(c);if(!v.valid)throw Error(v.errors.join(' '));});return;}
  if(name==='analysis-manual'){if(s.plant?.plc.cycles)throw Error('Reponha a execução PLC para usar o comando de ensaio.');const a=normalizeAddr(d.address);if(!/^Q\d{1,3}(?:\.\d{1,3})?$/.test(a))throw Error('Use uma saída digital Q.');s.circuitManual[a]=d.on==='true';solve();refresh();return;}
  if(name==='graph-add'){edit(m=>{const g=graph(m);if(g.nodes.length>=150)throw Error('Limite de 150 blocos.');const n=newNode(d.type,60+g.nodes.length%5*220,60+Math.floor(g.nodes.length/5)%6*125);g.nodes.push(n);s.selected=n.id;});return;}
  if(name==='graph-edit'){edit(m=>{const n=graph(m).nodes.find(x=>x.id===s.selected);if(!n)throw Error('Bloco inexistente.');Object.assign(n,{label:safeLabel(d.label),address:normalizeAddr(d.address),value:val(d.value,'Valor'),operator:d.operator,ref:d.ref,preset:val(d.preset,'Preset'),reset:normalizeAddr(d.reset),x:clamp(val(d.x,'X'),1130),y:clamp(val(d.y,'Y'),760)});});return;}
  if(name==='graph-function'){const n=String(d.name).trim().toUpperCase();if(!/^[A-Z_][A-Z_0-9]{0,31}$/.test(n))throw Error('Nome de função inválido.');compileExpression(d.expression);edit(m=>{m.plc.functions ||= [];const f=m.plc.functions.find(f=>f.name===n);if(f)f.expression=d.expression;else m.plc.functions.push({name:n,expression:d.expression});});return;}
  if(name==='graf-edit-step'){edit(m=>{const st=graf(m).steps.find(x=>x.id===s.selected),outputs=d.outputs.split(',').map(normalizeAddr).filter(Boolean);if(outputs.some(a=>!writableAddr(a)))throw Error('Endereço de ação inválido.');Object.assign(st,{name:safeLabel(d.name),initial:d.initial==='true',outputs:[...new Set(outputs)],x:clamp(val(d.x,'X'),1150),y:clamp(val(d.y,'Y'),780)});});return;}
  if(name==='graf-transition'||name==='graf-edit-transition'){compileExpression(d.condition);edit(m=>{const g=graf(m),t={name:safeLabel(d.name),from:d.from,to:d.to,condition:d.condition,delay:val(d.delay,'Tempo')};if(!t.from.length||!t.to.length||t.delay<0||t.delay>1e9)throw Error('Transição inválida.');if(name==='graf-transition'){t.id=crypto.randomUUID();g.transitions.push(t);s.selected=t.id;}else Object.assign(g.transitions.find(x=>x.id===s.selected),t);});return;}
  if(name==='watch-add'){const a=normalizeAddr(d.address);if(!validAddr(a))throw Error('Endereço inválido.');edit(m=>{m.plc.watch ||= [];if(!m.plc.watch.includes(a)){if(m.plc.watch.length>=40)throw Error('Limite de 40 endereços.');m.plc.watch.push(a);}},{keepRuntime:true});return;}
  if(name==='bridge-add'){const [kind,id]=d.component.split('|');edit(m=>addBridge(m,id,d.address,d.direction,d.signal,kind));return;}
  if(name==='bridge-assembly'){edit(m=>{if(!m.assembly.rails.some(r=>r.id===d.railId))throw Error('Crie uma calha primeiro.');const allowed=['QF','PS','CPU','DI','DO','AI','AO','KM','FR','MP','FU','N','PE','KA','KT','XT','Q1'];for(const c of m.electrical[d.kind].components){if(!allowed.includes(c.ref)||m.assembly.components.some(x=>x.label===c.label))continue;const a=placeAssembly(m.assembly,c.ref,d.railId);a.label=c.label;}});return;}
  if(name==='pneu-config'){edit(m=>{const c={...newPneumatic(),enabled:d.enabled==='true',valve:d.valve};for(const k of ['pressure','bore','rod','stroke','flow','load','responseMs'])c[k]=val(d[k],k);for(const k of ['extend','retract','extendLimit','retractLimit','pressureInput'])c[k]=normalizeAddr(d[k]);const v=validatePneumatic({...c,enabled:true});if(!v.valid)throw Error(v.errors.join(' '));m.pneumatic=c;const i=validateIntegration(m);if(!i.valid)throw Error(i.errors.join(' '));});return;}
  if(name==='el-add'){edit(m=>{const n=diagram(m).components.length,c=addComponent(diagram(m),d.ref,120+(n%8)*200,120+Math.floor(n/8)*160);s.selected=c.id;});return;}
  if(name==='el-edit'){edit(m=>{const x=findComponent(m,s.selected);const label=safeLabel(d.label,40);if(diagram(m).components.some(c=>c.id!==x.id&&c.label===label))throw Error('Etiqueta já utilizada.');x.label=label;moveComponent(diagram(m),x.id,val(d.x,'X'),val(d.y,'Y'));x.rotation=val(d.rotation,'Rotação');x.closed=d.closed==='true';x.params ||= {};x.params.linkedTo=d.linkedTo||'';componentById(x.ref).properties.forEach((v,i)=>x.params[v]=String(d['param'+i]||'').slice(0,80));});return;}
  if(name==='el-wire-edit'){edit(m=>{const w=diagram(m).connections.find(x=>x.id===s.selected);if(!w)throw Error('Fio não encontrado.');w.color=d.color;});return;}
  if(name==='plc-rung-edit'){edit(m=>{const n=findRung(m,d.id),address=normalizeAddr(d.address),reset=normalizeAddr(d.reset);if(!writableAddr(address)||reset&&!validAddr(reset))throw Error('Endereço inválido.');n.name=safeLabel(d.name);n.action={type:d.type,address,preset:val(d.preset||1000,'Preset'),reset,source:operand(d.source||0),value:operand(d.value||0)};});return;}
  if(name==='plc-contact-edit'){edit(m=>{const n=findRung(m,d.id),c=n.branches[Number(d.branch)][Number(d.contact)];if(!validAddr(d.address))throw Error('Endereço inválido.');c.type=d.type;c.address=normalizeAddr(d.address);c.value=operand(d.value||0);});return;}
  if(name==='plc-add-var'){edit(m=>{const a=normalizeAddr(d.address);if(!validAddr(a)||m.plc.variables.some(v=>v.address===a))throw Error('Endereço inválido ou já declarado.');const initial=val(d.initial,'Valor inicial');m.plc.variables.push(makeVariable(a,String(d.name).slice(0,60),d.type==='bool'?!!initial:initial));});return;}
  if(name==='plc-manual'){const a=normalizeAddr(d.address);if(!inputAddr(a))throw Error('Use um endereço de entrada I.');s.manualInputs[a]=val(d.value,'Valor');refresh();return;}
  if(name==='plc-st'){compileST(d.st);edit(m=>{m.plc.st=d.st;});notify('Programa ST validado e guardado.');return;}
  if(name==='plc-step-edit'){edit(m=>{const st=m.plc.steps.find(x=>x.id===d.id);if(!st||!writableAddr(d.output)||d.condition&&!validAddr(d.condition))throw Error('Endereço ou etapa inválida.');st.name=safeLabel(d.name);st.output=normalizeAddr(d.output);st.condition=normalizeAddr(d.condition);st.next=d.next;});return;}
  if(name==='sim-add'){edit(m=>{const eq=newEquipment(d.type,d.name);m.simulation.equipment.push(eq);s.selected=eq.id;});return;}
  if(name==='sim-edit'){edit(m=>{const x=findEq(m,s.selected);Object.assign(x,{name:safeLabel(d.name,80),source:d.source,mode:d.mode,threshold:val(d.threshold,'Limiar'),initial:val(d.initial,'Valor inicial'),rate:val(d.rate,'Taxa')});});return;}
  if(name==='sim-cycle'){const cycle=val(d.cycle,'Ciclo');if(cycle<20||cycle>5000)throw Error('Ciclo entre 20 e 5000 ms.');edit(m=>m.simulation.settings.cycleMs=cycle);return;}
  if(name==='sim-manual'){const eq=findEq(project.modules,d.id);s.plant ||= initPlant(project.modules);setManual(s.plant,eq,val(d.value,'Valor'));if(!s.running)tick();else updateRuntime();return;}
  if(name==='io-map'){edit(m=>mapIO(m,d.equipmentId,d.address));return;}
  if(name==='as-cabinet'){edit(m=>{m.assembly.cabinet={width:val(d.width,'Largura'),height:val(d.height,'Altura'),depth:val(d.depth,'Profundidade')};});return;}
  if(name==='as-rail'){edit(m=>{const a=m.assembly,c=ensureCabinet(a),y=val(d.y,'Posição da calha');if(y<30||y>c.height-30)throw Error('Calha fora do quadro.');const r=addRail(a,y);s.railId=r.id;s.selected=r.id;});return;}
  if(name==='as-place'){edit(m=>{const c=placeAssembly(m.assembly,d.ref,d.railId);s.selected=c.id;s.railId=d.railId;});return;}
  if(name==='as-edit'){edit(m=>{const a=m.assembly,x=findAs(m,s.selected),r=a.rails.find(r=>r.id===d.railId);if(!r)throw Error('Calha inválida.');const label=safeLabel(d.label,40);if(a.components.some(c=>c.id!==x.id&&c.label===label))throw Error('Etiqueta repetida.');Object.assign(x,{label,railId:r.id,x:val(d.x,'Posição X'),y:r.y-x.height/2,depth:val(d.depth,'Profundidade')});});return;}
  if(name==='as-wire'){edit(m=>{const a=m.assembly,x=findAs(m,d.a),y=findAs(m,d.b);if(x.id===y.id||!componentById(x.ref).terminals.includes(d.ta)||!componentById(y.ref).terminals.includes(d.tb))throw Error('Terminais ou componentes inválidos.');a.connections.push({id:crypto.randomUUID(),a:x.id,b:y.id,ta:d.ta,tb:d.tb,color:d.color});});return;}
  if(name==='lesson-answer'){const l=LESSONS.find(x=>x.id===d.id),answer=Number(d.answer);if(!l||!Number.isInteger(answer)||answer<0||answer>=l.answers.length)throw Error('Selecione uma resposta.');s.progress[l.id]={...s.progress[l.id],answer,correct:answer===l.correct};s.lessonOpen=l.id;storage.setItem(PROGRESS_KEY,JSON.stringify(s.progress));refresh();return;}
  if(name.startsWith('cloud-'))return cloudForm(name,d);
 }
 async function cloudAction(a,id){
  if(a==='cloud-mode'){
   if(!['login','signup','verify','recover'].includes(id))return;
   s.recoveryClient=null;s.authMode=id;s.authError='';s.authNotice='';refresh();return;
  }
  const c=s.cloud;
  if(!c)throw Error('Configure o Supabase primeiro.');
  if(a==='cloud-logout'){await c.logout();clearCloudRows();s.authMode='login';s.authError='';s.authNotice='';notify('Sessão terminada.');}
  else if(a==='cloud-refresh')s.cloudRows=await c.list();
  else if(a==='cloud-download'){const row=s.cloudRows.find(x=>x.id===id);if(!row)throw Error('Atualize a lista.');const p=repo.import(c.toLocal(row));setProject(p);notify('Projeto importado localmente.');}
  else if(a==='cloud-delete'){if(!confirm('Eliminar projeto da nuvem? A cópia local permanece.'))return;await c.remove(id);s.cloudRows=await c.list();s.sharedProject='';notify('Projeto eliminado da nuvem.');}
  else if(a==='cloud-shares'){s.sharedProject=id;s.shares=await c.shares(id);}
  else if(a==='cloud-unshare'){await c.unshare(s.sharedProject,id);s.shares=await c.shares(s.sharedProject);notify('Acesso revogado.');}
  refresh();
 }
 function clearCloudRows(){s.cloudRows=[];s.sharedProject='';s.shares=[];}
 const authForms=new Set(['cloud-login','cloud-signup','cloud-resend','cloud-verify','cloud-recover','cloud-recover-verify','cloud-reset']);
 function redirectURL(){return location.origin+location.pathname;}
 function authSuccess(message,mode){s.authError='';s.authNotice=message;s.authMode=mode;refresh();notify(message);}
 async function handleAuthRedirect(callback){
  if(!callback)return;
  s.authError='';s.authNotice='';s.recoveryClient=null;s.authMode='checking';refresh();
  if(callback.kind==='error'){s.authMode='verify';s.authError=callback.message;refresh();return;}
  if(!s.cloudConfig){s.authMode='verify';s.authError='Configure a ligação ao Supabase neste navegador. Depois tente iniciar sessão ou peça um novo email.';refresh();return;}
  const config=s.cloudConfig,client=new CloudClient(config);
  try{
   const user=await client.acceptRedirect(callback.token);
   if(s.cloudConfig!==config||s.authMode!=='checking'){client.session=null;return;}
   s.authEmail=user.email;
   if(callback.kind==='recovery'){
    // Keep recovery authority separate from the normal project session.
    s.recoveryClient=client;s.authMode='reset';refresh();
   }else{
    client.session=null;s.authMode='login';authSuccess('Email confirmado. Inicie sessão para continuar.','login');
   }
  }catch(err){client.session=null;if(s.cloudConfig!==config||s.authMode!=='checking')return;s.authMode=callback.kind==='recovery'?'recover':'verify';s.authError=err.message;refresh();}
 }
 async function cloudForm(name,d){
  if(name==='cloud-config'){const cfg=validateCloudConfig(d.url,d.key);storage.setItem(CLOUD_KEY,JSON.stringify(cfg));s.cloudConfig=cfg;s.cloud=new CloudClient(cfg);s.recoveryClient=null;s.authMode='login';s.authError='';s.authNotice='';clearCloudRows();refresh();notify('Ligação configurada.');return;}
  const c=s.cloud;if(!c)throw Error('Configure o serviço.');
  if(authForms.has(name)){
   if(d.email)s.authEmail=d.email.trim();
   s.authError='';s.authNotice='';
   try{
    if(name==='cloud-login'){await c.login(d.email,d.password);clearCloudRows();authSuccess('Sessão iniciada.','login');}
    else if(name==='cloud-signup'){
     checkedPassword(d.password,d.confirmation);
     await c.signup(d.email,d.password,redirectURL());clearCloudRows();
     authSuccess(c.session?'Conta criada.':'Verifique o email. Se a conta já existir, experimente iniciar sessão.',c.session?'login':'verify');
    }else if(name==='cloud-resend'){
     await c.resendSignup(d.email,redirectURL());authSuccess('Se a conta estiver por confirmar, receberá um novo email.','verify');
    }else if(name==='cloud-verify'){
     const verification=new CloudClient(s.cloudConfig);await verification.verifyOtp(d.email,d.token,'email');verification.session=null;
     authSuccess('Email confirmado. Inicie sessão para continuar.','login');
    }else if(name==='cloud-recover'){
     await c.sendRecovery(d.email,redirectURL());authSuccess('Se existir uma conta para este email, receberá instruções de recuperação.','recover-code');
    }else if(name==='cloud-recover-verify'){
     const recovery=new CloudClient(s.cloudConfig);await recovery.verifyOtp(d.email,d.token,'recovery');
     s.recoveryClient=recovery;s.authMode='reset';refresh();
    }else if(name==='cloud-reset'){
     const recovery=s.recoveryClient;if(!recovery?.session)throw Error('Peça um novo email de recuperação.');
     await recovery.updatePassword(d.password,d.confirmation);
     // Do not reopen an existing project session after resetting credentials.
     s.recoveryClient=null;c.session=null;clearCloudRows();
     try{await recovery.logout();}catch{}finally{recovery.session=null;}
     authSuccess('Palavra-passe atualizada. Inicie sessão com a nova palavra-passe.','login');
    }
   }catch(err){
    s.authError=err.message;
    if(err.code==='email_not_confirmed')s.authMode='verify';
    if(name==='cloud-reset'&&(err.status===401||['otp_expired','bad_jwt','session_expired','session_not_found'].includes(err.code))){s.recoveryClient=null;s.authMode='recover';}
    refresh();notify(err.message,true);
   }return;
  }
  if(name==='cloud-upload'){const p=repo.get(d.id);if(!p)throw Error('Projeto não encontrado.');if(!confirm('Enviar o projeto local para a nuvem? A versão cloud com o mesmo ID será atualizada.'))return;await c.upload(p);s.cloudRows=await c.list();notify('Projeto sincronizado.');}
  else if(name==='cloud-backup'){const p=repo.get(d.id);if(!p)throw Error('Projeto não encontrado.');await c.backup(p);notify('Backup privado guardado.');}
  else if(name==='cloud-restore'){const p=repo.import(await c.restore(d.id));setProject(p);notify('Backup importado.');}
  else if(name==='cloud-share'){await c.share(s.sharedProject,d.recipient);s.shares=await c.shares(s.sharedProject);notify('Acesso de leitura concedido.');}
  refresh();
 }
 async function guarded(fn){if(working)return;working=true;try{await fn();}catch(err){notify(err.message,true);}finally{working=false;}}
 function mount(){
  root=document.querySelector('#workbench');if(!root)return;
  document.querySelector('#wb-project')?.addEventListener('change',ev=>{setProject(repo.get(ev.target.value));go(page+'/'+encodeURIComponent(ev.target.value));});
  root.addEventListener('click',ev=>{const plan=ev.target.closest('[data-builder-plan]');if(plan&&page==='factory'){const p=builderPoint(ev,plan);if(!p)return;ev.preventDefault();s.builderOpen=true;if(s.builder.mode==='select'){const obj=ev.target.closest('[data-builder-object]');if(obj)guarded(()=>action('factory-select',obj.dataset.builderObject));}else guarded(()=>installAt(p.x,p.y));return;}const el=ev.target.closest('[data-eng]');if(!el)return;ev.preventDefault();if(drag?.moved){drag=null;return;}guarded(()=>action(el.dataset.eng,el.dataset.id,el));});
  root.addEventListener('submit',ev=>{const form=ev.target.closest('[data-eng-form]');if(!form)return;ev.preventDefault();const fd=new FormData(form),d=Object.fromEntries(fd);for(const sel of form.querySelectorAll('select[multiple]'))d[sel.name]=fd.getAll(sel.name);guarded(()=>formAction(form.dataset.engForm,d));});
  root.addEventListener('pointermove',builderPreview);root.addEventListener('toggle',ev=>{if(ev.target.matches('.factory-builder'))s.builderOpen=ev.target.open;if(ev.target.matches('.actuation-panel'))s.actuationOpen=ev.target.open;},true);root.addEventListener('change',ev=>{if(ev.target.dataset.builderSetting){const k=ev.target.dataset.builderSetting;s.builder[k]=k==='allowOverlap'?ev.target.checked:['grid','rotation'].includes(k)?Number(ev.target.value):ev.target.value;s.builderOpen=true;redrawBuilder();return;}if(ev.target.matches('[data-builder-kind]')){s.builderActuationKind=ev.target.value;s.actuationOpen=true;redrawActuation();return;}if(ev.target.id==='asset-file'){const file=ev.target.files[0],machine=ev.target.dataset.machine,pid=project?.id;if(!file)return;guarded(async()=>{const status=root?.querySelector('#asset-status');if(status)status.textContent='A validar e guardar o GLB…';const {verifyModel}=await import('../../modules/models/render.js');const m=await importModel(file,{verify:verifyModel});if(project?.id===pid&&page==='factory'){edit(mod=>{const o=mod.factory.objects.find(o=>o.id===machine);if(!o)throw Error('Máquina não encontrada.');o.asset={id:m.id,name:m.name,rotation:0,fit:'uniform',clip:m.clips.length?0:-1,mode:'loop'};},{keepRuntime:true});notify('Modelo importado e associado à máquina.');}else notify('Modelo guardado na biblioteca local.');});return;}if(ev.target.matches('[data-asset-select]')&&ev.target.value){const sel=ev.target;modelInfo(sel.value).then(m=>{if(sel.isConnected){const form=sel.closest('form');form.elements.clip.value=m.builtin||m.clips?.length?0:-1;form.elements.mode.value=m.mode||'loop';}}).catch(err=>notify(err.message,true));}if(ev.target.dataset.engChange==='speed'){const was=s.running;pause();s.speed=Number(ev.target.value);if(was)run();}});
  root.addEventListener('pointerdown',ev=>{
   if(ev.button!==0||ev.target.closest('[data-eng="el-port"],[data-eng="graph-in"],[data-eng="graph-out"]'))return;
   if(page==='hmi'&&s.hmiEdit){const handle=ev.target.closest('[data-hmi-drag]'),node=handle?.closest('[data-hmi-node]'),h=project.modules.hmi,w=h?.widgets.find(w=>w.id===node?.dataset.hmiNode);if(!w)return;drag={kind:'hmi',node,handle,id:w.id,x:w.x,y:w.y,x0:ev.clientX,y0:ev.clientY,moved:false,pointerId:ev.pointerId};handle.setPointerCapture(ev.pointerId);return;}
   if(page==='graph'){
    const node=ev.target.closest('[data-graph-node]'),svg=node?.closest('svg');if(!node||!svg)return;
    const plc=project.modules.plc,g=plc.language==='GRAFCET'?(plc.grafcet?.steps||[]):activeGraph(plc).nodes,c=g.find(x=>x.id===node.dataset.graphNode),matrix=svg.getScreenCTM();if(!c||!matrix)return;
    const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix.inverse());drag={kind:'graph',node,svg,id:c.id,x:c.x,y:c.y,x0:q.x,y0:q.y,moved:false,pointerId:ev.pointerId};svg.setPointerCapture(ev.pointerId);return;
   }
   if(page!=='electrical')return;
   const node=ev.target.closest('[data-node]'),svg=node?.closest('svg');if(!node||!svg)return;
   const c=diagram().components.find(x=>x.id===node.dataset.node);if(!c)return;
   const matrix=svg.getScreenCTM();if(!matrix)return;
   const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix.inverse());
   drag={node,svg,id:c.id,x:c.x,y:c.y,x0:q.x,y0:q.y,rotation:c.rotation,moved:false,pointerId:ev.pointerId};
   svg.setPointerCapture(ev.pointerId);
  });
  root.addEventListener('pointermove',ev=>{
   if(!drag||drag.pointerId!==ev.pointerId)return;
   if(drag.kind==='hmi'){const dx=ev.clientX-drag.x0,dy=ev.clientY-drag.y0;if(Math.abs(dx)+Math.abs(dy)>4){drag.moved=true;drag.newX=drag.x+dx;drag.newY=drag.y+dy;drag.node.style.left=drag.newX+'px';drag.node.style.top=drag.newY+'px';}return;}
   const matrix=drag.svg.getScreenCTM();if(!matrix)return;
   const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix.inverse()),dx=q.x-drag.x0,dy=q.y-drag.y0;
   if(Math.abs(dx)+Math.abs(dy)>5){drag.moved=true;drag.newX=drag.x+dx;drag.newY=drag.y+dy;drag.node.setAttribute('transform',`translate(${drag.newX} ${drag.newY}) rotate(${drag.rotation||0})`);}
  });
  root.addEventListener('pointerup',ev=>{
   if(!drag||drag.pointerId!==ev.pointerId)return;const d=drag;drag=null;
   if(d.kind==='hmi'){if(d.handle.hasPointerCapture(ev.pointerId))d.handle.releasePointerCapture(ev.pointerId);if(d.moved)guarded(()=>edit(m=>{const h=hmi(m),w=h.widgets.find(x=>x.id===d.id);w.x=Math.max(0,Math.min(h.width-w.width,Math.round(d.newX/5)*5));w.y=Math.max(0,Math.min(h.height-w.height,Math.round(d.newY/5)*5));s.selected=d.id;},{keepRuntime:true}));else{s.selected=d.id;refresh();}return;}
   if(d.svg.hasPointerCapture(ev.pointerId))d.svg.releasePointerCapture(ev.pointerId);
   if(d.moved){ev.preventDefault();guarded(()=>edit(m=>{if(d.kind==='graph'){const list=m.plc.language==='GRAFCET'?graf(m).steps:graph(m).nodes,n=list.find(x=>x.id===d.id);n.x=clamp(d.newX,1130);n.y=clamp(d.newY,760);}else moveComponent(diagram(m),d.id,d.newX,d.newY);s.selected=d.id;}));}
   else{s.selected=d.id;refresh();}
  });
  root.addEventListener('pointercancel',()=>{drag=null;refresh();});
  mountScene();updateRuntime();populateAssetSelect();
 }
 function leave(){destroyFactory();pause();root=null;}
 function invalidate(){destroyFactory();pause();project=null;root=null;s.plant=null;}
 function activate(id){const p=repo.get(id);if(p)setProject(p);}
 return {renderView,mount,leave,invalidate,activate,current,handleAuthRedirect,workIdentity:()=>s.cloud?.session?.user?.id?'account:'+s.cloudConfig.url+':'+s.cloud.session.user.id:'guest'};
}
