/** IL-2000 extension. Process magnitudes and energy ratings are educational. */
export const V2_ZONES=[
 {id:'water',name:'07 · Tratamento de água',label:'Tratamento de água',x:49,z:1,w:22,d:12,color:'#459fb8'},
 {id:'cip',name:'08 · Central de lavagem CIP',label:'Lavagem CIP',x:49,z:14,w:22,d:12,color:'#5a9c8b'},
 {id:'receiving',name:'09 · Receção e embalagens',label:'Receção',x:49,z:28,w:22,d:19,color:'#b4874d'},
 {id:'workshop',name:'10 · Oficina e manutenção',label:'Manutenção',x:1,z:39,w:46,d:8,color:'#778b9c'}
];
export const V2_INPUTS=[
 ['I12.0','Água bruta insuficiente'],['I12.1','Água de processo cheia'],['I12.2','Rejeitado de água cheio'],['I12.3','Retorno CIP alto'],['I12.4','Retorno CIP baixo'],['I12.5','Stock garrafas baixo'],['I12.6','Stock grades baixo'],['I12.7','Sem garrafas vazias'],['I13.0','Sem grades vazias'],['I13.1','Congestionamento prolongado'],
 ['AI30','Água bruta (L)'],['AI31','Retenção da filtragem (L)'],['AI32','Tanque CIP (L)'],['AI33','Retorno CIP (L)'],['AI34','Garrafas vazias'],['AI35','Grades vazias'],['AI36','Potência estimada (kW)'],['AI37','Energia estimada (kWh)'],['AI38','Congestionamentos'],['AI39','Índice de qualidade (%)'],['AI40','Entregas de embalagens'],['AI41','Água tratada acumulada (L)']
];
export const V2_CONTROLS=[['I4.0','Solicitar CIP'],['I4.1','Receção indisponível'],['I4.2','Filtro de água indisponível'],['I4.3','Bancada de manutenção']];
export const V2_OUTPUTS=[['Q3.0','Bomba filtragem'],['Q3.1','Válvula filtragem'],['Q3.2','Filtro de água'],['Q3.3','Bomba CIP ida'],['Q3.4','Válvula CIP ida'],['Q3.5','Bomba CIP retorno'],['Q3.6','Válvula CIP retorno'],['Q3.7','Indicador CIP'],['Q4.0','Receção de embalagens'],['Q4.1','Bancada de ensaio']];
export const V2_ROLES={waterRaw:'tank',waterWaste:'tank',waterFilter:'filter',cipFeed:'tank',cipReturn:'tank',receiving:'forklift',testDrive:'motor'};
export const V2_ST=(base)=>base.replace(/(Q0\.[0-6] := M0 AND)/g,'$1 NOT I4.0 AND')+`
M1 := M0 AND I4.0 AND ((M1 AND NOT I12.4) OR I12.3);
Q3.0 := M0 AND NOT I12.0 AND NOT I12.1 AND NOT I12.2 AND NOT I4.2;
Q3.1 := Q3.0;
Q3.2 := Q3.0;
Q3.3 := M0 AND I4.0 AND NOT M1;
Q3.4 := Q3.3;
Q3.5 := M0 AND I4.0 AND M1;
Q3.6 := Q3.5;
Q3.7 := M0 AND I4.0;
Q4.0 := M0 AND NOT I4.1 AND (I12.5 OR I12.6);
Q4.1 := M0 AND I4.3;`;
export function extendCampus(f,createObject){
 f.width=72;f.depth=48;f.campus={...f.campus,version:2,warehouseCapacity:8};f.physics={acceleration:5,congestionSeconds:1.5};
 const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 const role=(r,x,z,p)=>add(V2_ROLES[r],x,z,{id:'campus-'+r,...p});
 const tank=(r,x,z,capacity,initialLevel,levelLimit,fluid,name)=>role(r,x,z,{name,capacity,initialLevel,levelLimit,fluid,width:3,depth:3,height:4.2});
 const cmd=(type,x,z,tag,name,props={})=>add(type,x,z,{name,tag,...props});
 const link=(name,from,to,pump,valve,rate,extra={})=>f.fluidLinks.push({id:'campus-link-'+name,from:from.id,to:to.id,pump:pump.id,valve:valve.id,rate,...extra});
 const source=tank('waterRaw',52.4,5.6,6500,5000,6000,'water','TK-701 · Água bruta');
 const waste=tank('waterWaste',67.8,9.3,800,0,750,'waste','TK-702 · Retenção de água');
 const filter=role('waterFilter',61.8,5.6,{name:'FT-701 · Filtragem virtual',tag:'Q3.2',width:3.3,depth:2.1,height:2.6});
 const wp=cmd('pump',56.3,5.6,'Q3.0','P-701 · Alimentação filtro',{asset:{id:'builtin:pump-skid',name:'Bomba SK-20',fit:'stretch',rotation:0,clip:0}});
 const wv=cmd('valve',58.8,5.6,'Q3.1','V-701 · Entrada filtro',{asset:{id:'builtin:smart-valve',name:'Válvula MV-20',fit:'stretch',rotation:0,clip:0,mode:'state'}});
 link('water-treatment',source,f.objects.find(o=>o.id==='campus-water'),wp,wv,8,{requires:filter.id,waste:waste.id,yield:.96});
 add('cabinet',52.6,10.6,{name:'QE-701 · Tratamento de água'});add('hmi-terminal',56.0,10.6,{name:'HMI · Água'});add('lamp',64,10.6,{name:'Estado do filtro',tag:'Q3.2'});
 const cip=tank('cipFeed',52.7,19.5,1200,850,1150,'water','TK-801 · Lavagem CIP');
 const ret=tank('cipReturn',67.6,19.5,1000,0,650,'water','TK-802 · Retorno CIP');
 const ip=cmd('pump',56.4,19.5,'Q3.3','P-801 · Ida CIP'),iv=cmd('valve',59,19.5,'Q3.4','V-801 · Ida CIP');
 const rp=cmd('pump',63.7,23.2,'Q3.5','P-802 · Retorno CIP'),rv=cmd('valve',58.8,23.2,'Q3.6','V-802 · Retorno CIP');
 link('cip-out',cip,ret,ip,iv,28);link('cip-return',ret,cip,rp,rv,24);
 add('heat-exchanger',62.8,19.5,{name:'HX-801 · Permutador de calor (modelo)',width:2.5,height:2.2,depth:1.6});add('cabinet',53.6,24.3,{name:'QE-801 · Controlo CIP'});add('hmi-terminal',55.2,16.3,{name:'HMI · CIP'});cmd('lamp',67.8,23.8,'Q3.7','Estado do circuito CIP');
 role('receiving',57.4,32.2,{name:'FL-901 · Empilhador receção',tag:'Q4.0',width:2.7,depth:1.3,height:2.4,speed:1.6});
 add('dock',52.4,31.6,{name:'DO-901 · Cais de receção'});add('truck',54.9,37.7,{name:'TR-901 · Entrega embalagens'});add('rack',67,31.8,{name:'WH-901 · Garrafas vazias',width:6.5,height:3.6,depth:1.7});add('rack',67,36.1,{name:'WH-902 · Grades vazias',width:6.5,height:3.6,depth:1.7});add('rack',67,41.0,{name:'WH-903 · Consumíveis',width:6.5,height:3.6,depth:1.7});
 cmd('conveyor',58.8,43.2,'Q4.0','TR-902 · Receção',{width:9,depth:1.6});add('pallet',54.1,43.2,{name:'Palete de receção',initialLoad:5});add('pallet',62.4,43.2,{name:'Palete de materiais',initialLoad:3});add('cabinet',50.4,44.9,{name:'QE-901 · Receção'});add('hmi-terminal',55.1,45.1,{name:'HMI · Materiais'});cmd('lamp',69.5,45,'Q4.0','Receção em curso');
 add('transformer',4.4,43.1,{name:'TR-1001 · Transformador didático',width:3.2,depth:2,height:2.7});role('testDrive',11.4,43.1,{name:'M-1001 · Bancada de acionamento',tag:'Q4.1',width:2.1,depth:1.2,height:1.3,asset:{id:'builtin:servo-motor',name:'Motor SM-20',fit:'stretch',rotation:0,clip:0,mode:'loop'}});cmd('pump',15.8,43.1,'Q4.1','P-1001 · Ensaio de motor-bomba');cmd('valve',18.5,43.1,'Q4.1','V-1001 · Ensaio de atuação');add('cabinet',22.4,43.1,{name:'QE-1001 · Bancada'});add('cabinet',23.8,43.1,{name:'VFD-1001 · Acionamento'});add('hmi-terminal',26.4,43.1,{name:'HMI · Oficina'});add('rack',33.8,43.1,{name:'WH-1001 · Peças de manutenção',width:6.5,height:3.0,depth:1.4});add('rack',42,43.1,{name:'WH-1002 · Ferramentas',width:6.5,height:3,depth:1.4});cmd('lamp',28.5,43.1,'Q4.1','Ensaio bancada');
 return f;
}
export function initV2(f){return f.campus?.version===2?{emptyBottles:720,emptyCrates:40,bottleReceipts:0,crateReceipts:0,cratesUsed:0,deliveries:0,receiveClock:0,energy:0,kW:0,quality:100,congestion:0,jamCount:0,jamActive:false,receiving:{x:0,z:0,phase:'idle',carrying:false,heading:0},cip:false,filterFault:false}:null;}
export function v2Inputs(f,s){
 const v=s.campus?.v2;if(!v)return{};const l=s.levels,p=id=>f.objects.find(o=>o.id==='campus-'+id),lv=id=>l['campus-'+id]||0,high=id=>lv(id)>=p(id).levelLimit;
 return {'I12.0':lv('waterRaw')<1,'I12.1':high('water'),'I12.2':high('waterWaste'),'I12.3':high('cipReturn'),'I12.4':lv('cipReturn')<35,'I12.5':v.emptyBottles<=160,'I12.6':v.emptyCrates<=8,'I12.7':v.emptyBottles===0,'I13.0':v.emptyCrates===0,'I13.1':v.jamActive,
 'AI30':lv('waterRaw'),'AI31':lv('waterWaste'),'AI32':lv('cipFeed'),'AI33':lv('cipReturn'),'AI34':v.emptyBottles,'AI35':v.emptyCrates,'AI36':v.kW,'AI37':v.energy,'AI38':v.jamCount,'AI39':v.quality,'AI40':v.deliveries,'AI41':(s.campus.transfers['campus-link-water-treatment']||0)*.96};
}
const KW={conveyor:2.2,'bottle-source':.8,washer:4,inspector:.4,filler:3,capper:1.1,labeler:1.2,packer:3,robot:5,pump:4,valve:.05,compressor:7.5,mixer:4,centrifuge:11,filter:1.5,forklift:2.5,agv:1.2,motor:3,truck:.5};
export function stepV2(f,s,values,h){
 const v=s.campus?.v2;if(!v)return;
 v.cip=!!values['I4.0'];v.filterFault=!!values['I4.2'];
 if(v.cip)for(const o of f.objects)if(['bottle-source','washer','inspector','filler','capper','labeler','packer'].includes(o.type)||o.tag==='Q0.0')s.active[o.id]=false;
 if(v.filterFault)s.active['campus-waterFilter']=false;
 if(values['I4.1'])s.active['campus-receiving']=false;
 const o=f.objects.find(o=>o.id==='campus-receiving'),veh=v.receiving,baseX=o.x,baseZ=o.z;
 if(s.active[o.id]&&v.receiveClock===0&&v.emptyBottles>160&&v.emptyCrates>8)s.active[o.id]=false;
 if(s.active[o.id]){
  v.receiveClock=Math.min(12,v.receiveClock+h);const phase=v.receiveClock/12;
  veh.phase=phase<.5?'deliver':'return';veh.carrying=phase<.5;
  veh.x=baseX+Math.sin(phase*Math.PI)*6.8;veh.z=baseZ+Math.sin(phase*Math.PI)*.8;veh.heading=phase<.5?0:Math.PI;
  if(v.receiveClock>=12){const b=Math.min(240,1200-v.emptyBottles),c=Math.min(20,80-v.emptyCrates);v.emptyBottles+=b;v.emptyCrates+=c;v.bottleReceipts+=b;v.crateReceipts+=c;v.deliveries++;v.receiveClock=0;veh.phase='idle';veh.carrying=false;}
 }else if(v.receiveClock===0){veh.x=baseX;veh.z=baseZ;veh.phase='idle';veh.carrying=false;veh.heading=0;}
 v.kW=f.objects.reduce((a,o)=>a+(s.active[o.id]?(KW[o.type]||0)*(s.commands[o.id]||1):0),0);v.energy+=v.kW*h/3600;
 v.quality=s.packedBottles+s.rejected?100*s.packedBottles/(s.packedBottles+s.rejected):100;
}
export function v2SourceAvailable(s,src){const v=s.campus?.v2;return !v||src.type!=='bottle-source'||v.emptyBottles>0;}
export function v2SourceUsed(s,src){if(s.campus?.v2&&src.type==='bottle-source')s.campus.v2.emptyBottles--;}
export function v2PackAvailable(s){const v=s.campus?.v2;return !v||s.packedBottles%24!==0||v.emptyCrates>0;}
export function v2PackUsed(s){const v=s.campus?.v2;if(v&&s.packedBottles%24===1){v.emptyCrates--;v.cratesUsed++;}}
