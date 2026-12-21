import {V2_ZONES,V2_INPUTS,V2_ROLES,initV2,v2Inputs,v2PackAvailable} from './campus-v2.js';
/** Large integrated educational plant. No real process specification or safety certification. */
export const CAMPUS_ZONES=[
 {id:'prep',name:'01 · Preparação da bebida',label:'Preparação',x:1,z:1,w:25,d:11,color:'#256fa0'},
 {id:'utilities',name:'02 · Utilidades e controlo',label:'Utilidades',x:27,z:1,w:20,d:9,color:'#278d83'},
 {id:'bottling',name:'03 · Engarrafamento',label:'Engarrafamento',x:1,z:13,w:30,d:11,color:'#408cac'},
 {id:'logistics',name:'04 · Paletização e armazém',label:'Paletização',x:32,z:11,w:15,d:15,color:'#c58b3d'},
 {id:'diesel',name:'05 · Terminal de diesel',label:'Diesel',x:1,z:26,w:29,d:11,color:'#a77b32'},
 {id:'dispatch',name:'06 · Expedição',label:'Expedição',x:32,z:28,w:15,d:9,color:'#785ca0'}
];
export const campusZones=f=>f.campus?.version===2?[...CAMPUS_ZONES,...V2_ZONES]:CAMPUS_ZONES;
export const CAMPUS_INPUTS=[
 ['I10.0','Preparação cheia'],['I10.1','Pulmão cheio'],['I10.2','Água insuficiente'],['I10.3','Concentrado insuficiente'],
 ['I10.4','Bebida insuficiente'],['I10.5','Ar disponível'],['I10.6','Palete cheia'],['I10.7','Armazém cheio'],
 ['I11.0','Diesel tratado cheio'],['I11.1','Rejeitado cheio'],['I11.2','Diesel bruto vazio'],['I11.3','Carga diesel cheia'],
 ['I11.4','Diesel tratado vazio'],['I11.5','Grades à espera'],['I11.6','Armazém com paletes'],
 ['AI10','Bebida no pulmão (L)'],['AI11','Pressão virtual (bar)'],['AI12','Garrafas embaladas'],['AI13','Grades produzidas'],
 ['AI14','Paletes no armazém'],['AI15','Paletes expedidas'],['AI16','Diesel tratado (L)'],['AI17','Diesel carregado (L)'],
 ['AI18','Rejeitado diesel (L)'],['AI19','Garrafas rejeitadas'],['AI20','Bebida envasada (L)'],['AI21','Preparação (L)'],
 ['AI22','Água (L)'],['AI23','Concentrado (L)'],['AI24','Diesel bruto (L)'],['AI25','Grades na palete']
];
export const CAMPUS_FAULTS=[['I3.0','Falha de ar comprimido'],['I3.1','Falha da centrifugadora'],['I3.2','Bloqueio da encaixotadora'],['I3.3','Expedição indisponível'],['I3.4','Defeitos de inspeção']];
export const CAMPUS_OUTPUTS=[
 ['Q0.0','Transportadores / alimentação'],['Q0.1','Lavadora'],['Q0.2','Inspetora'],['Q0.3','Enchedora'],['Q0.4','Capsuladora'],['Q0.5','Rotuladora'],['Q0.6','Encaixotadora'],['Q0.7','Robô paletizador'],
 ['Q1.0','Bomba água'],['Q1.1','Válvula água'],['Q1.2','Bomba concentrado'],['Q1.3','Válvula concentrado'],['Q1.4','Misturador'],['Q1.5','Compressor'],['Q1.6','Bomba bebida'],['Q1.7','Válvula bebida'],
 ['Q2.0','Bomba diesel bruto'],['Q2.1','Válvula diesel bruto'],['Q2.2','Centrifugadora'],['Q2.3','Bomba carga diesel'],['Q2.4','Válvula carga diesel'],['Q2.5','AGV armazém'],['Q2.6','Expedição'],['Q2.7','Indicadores marcha']
];
const ROLES={water:'tank',syrup:'tank',mix:'tank',buffer:'tank',rawDiesel:'tank',cleanDiesel:'tank',wasteDiesel:'tank',loadDiesel:'tank',air:'compressor',mixer:'mixer',separator:'centrifuge',packer:'packer',robot:'robot',pallet:'pallet',agv:'agv',truck:'truck',storage:'rack'};
export function validateCampus(f){
 if(f.campus===undefined)return [];
 const c=f.campus,errors=[];
 if(!c||typeof c!=='object'||![1,2].includes(c.version)||!Number.isInteger(c.palletCapacity)||c.palletCapacity<1||c.palletCapacity>12||!Number.isInteger(c.warehouseCapacity)||c.warehouseCapacity<1||c.warehouseCapacity>12)return ['Configuração da fábrica integrada inválida.'];
 if(c.version===2&&(f.width<72||f.depth<48))errors.push('O campus V2.0 requer 72 × 48 m.');
 if(f.width<48||f.depth<38)errors.push('A fábrica integrada requer um piso mínimo de 48 × 38 m.');
 for(const [role,type] of Object.entries(c.version===2?{...ROLES,...V2_ROLES}:ROLES))if(!f.objects.some(o=>o.id==='campus-'+role&&o.type===type))errors.push('Equipamento obrigatório da integração ausente: '+role);
 for(const o of f.objects)if(o.tag&&[...CAMPUS_INPUTS,...(c.version===2?V2_INPUTS:[])].some(([a])=>a===o.tag))errors.push('Endereço reservado à telemetria da fábrica: '+o.tag);
 const food=new Set(['water','syrup','mix','buffer',...(c.version===2?['waterRaw','waterWaste','cipFeed','cipReturn']:[])].map(x=>'campus-'+x)),diesel=new Set(['rawDiesel','cleanDiesel','wasteDiesel','loadDiesel'].map(x=>'campus-'+x));
 const reachable=new Set(food);let changed=true;while(changed){changed=false;for(const l of f.fluidLinks||[]){if(!l||typeof l!=='object')continue;const pair=[l.from,l.to,l.waste].filter(Boolean);if(pair.some(id=>reachable.has(id)))for(const id of pair)if(!reachable.has(id)){reachable.add(id);changed=true;}}}if([...diesel].some(id=>reachable.has(id)))errors.push('Circuitos de bebida e diesel devem permanecer separados.');
 if(c.version===2){const isolated=new Set(['campus-cipFeed','campus-cipReturn']);for(const l of f.fluidLinks||[]){if(!l)continue;const pair=[l.from,l.to,l.waste].filter(Boolean);if(pair.some(id=>isolated.has(id))&&pair.some(id=>!isolated.has(id)))errors.push('CIP independente: não ligar a produção ou diesel.');if(l.from==='campus-waterWaste')errors.push('Retenção de água não pode alimentar outro processo.');}}
 return errors;
}
export function makeCampus(createObject){
 const f={enabled:true,width:48,depth:38,environment:'campus',objects:[],fluidLinks:[],campus:{version:1,palletCapacity:12,warehouseCapacity:4}};
 const add=(type,x,z,props={})=>{const o={...createObject(type,f.objects.length),x,z,...props};f.objects.push(o);return o;};
 const role=(r,x,z,p)=>add(ROLES[r],x,z,{id:'campus-'+r,...p});
 const tank=(r,x,z,capacity,initialLevel,levelLimit,fluid,name)=>role(r,x,z,{name,capacity,initialLevel,levelLimit,fluid,width:2.7,depth:2.7,height:3.75});
 const cmd=(type,x,z,tag,name,props={})=>add(type,x,z,{tag,name,...props});
 const link=(name,from,to,pump,valve,rate,extra={})=>f.fluidLinks.push({id:'campus-link-'+name,from:from.id,to:to.id,pump:pump.id,valve:valve.id,rate,...extra});
 const water=tank('water',3.3,4.7,1600,1300,1550,'water','TK-101 · Água de processo');
 const syrup=tank('syrup',3.3,9,500,350,480,'syrup','TK-102 · Concentrado');
 const mix=tank('mix',14.3,6.6,180,25,140,'beverage','TK-103 · Preparação');
 const buffer=tank('buffer',23.2,6.6,140,12,105,'beverage','TK-104 · Pulmão de produto');
 const wp=cmd('pump',7.0,4.7,'Q1.0','P-101 · Água'),wv=cmd('valve',10.2,4.7,'Q1.1','V-101 · Água');
 const sp=cmd('pump',7,9,'Q1.2','P-102 · Concentrado'),sv=cmd('valve',10.2,9,'Q1.3','V-102 · Concentrado');
 const mixer=role('mixer',14.3,9.5,{tag:'Q1.4',name:'MX-101 · Misturador'});
 const bp=cmd('pump',17.9,6.6,'Q1.6','P-103 · Bebida'),bv=cmd('valve',20.5,6.6,'Q1.7','V-103 · Bebida');
 link('water',water,mix,wp,wv,4);link('syrup',syrup,mix,sp,sv,1);link('drink',mix,buffer,bp,bv,3,{requires:mixer.id});
 role('air',30.5,5,{tag:'Q1.5',name:'CP-201 · Ar comprimido',width:2.5,depth:1.35,height:1.55});
 add('cabinet',34,3.8,{name:'QE-201 · Distribuição'});add('cabinet',35.3,3.8,{name:'PLC-201 · Controlo central'});add('cabinet',36.6,3.8,{name:'VFD-201 · Variadores'});add('hmi-terminal',38.5,5,{name:'HMI · Sala de controlo'});add('rack',42.5,4.3,{name:'Oficina · Peças de manutenção',width:5.5});
 cmd('button',29.6,8,'I0.0','S-01 · Marcha central');cmd('button',31.1,8,'I0.1','S-02 · Paragem central');cmd('lamp',38,8,'Q2.7','Estado do sistema');
 // Six consecutive machines along one physical bottle line. Packed grades leave separately.
 cmd('bottle-source',2.4,18,'Q0.0','AL-301 · Garrafas vazias',{speed:2.5});
 for(const x of [6.8,16.3,23.9])cmd('conveyor',x,18,'Q0.0','TR-30'+x.toFixed(0)+' · Transporte',{width:9.5,speed:2.4,depth:1.5});cmd('conveyor',30.5,18,'Q2.5','TR-307 · Saída de grades',{width:7.8,depth:1.5,speed:2.0});
 for(const [i,t] of ['washer','inspector','filler','capper','labeler'].entries())cmd(t,5+i*4.05,18,'Q0.'+(i+1),['LV-301 · Lavagem','IN-302 · Inspeção','EN-303 · Enchimento','CP-304 · Capsulagem','RT-305 · Rotulagem'][i],{speed:3.4,width:2.1,depth:2.3,height:t==='filler'?2.9:2.4});
 role('packer',25.5,18,{tag:'Q0.6',name:'PK-306 · Grades de 24',speed:3,width:2.5,depth:2.6,height:2.8});
 for(const [i,x] of [3.7,11,15,23,29.4].entries())add('sensor',x,18,{name:'B-30'+(i+1)+' · Presença',tag:'I1.'+i});
 for(let i=0;i<5;i++)add('fence',3.6+5.25*i,15.9,{rotation:90,depth:5.1,name:'Guarda da linha'});
 add('cabinet',10,21.5,{name:'QE-301 · Linha de bebidas'});add('hmi-terminal',14.6,21.5,{name:'HMI · Linha'});cmd('lamp',24,21.5,'Q2.7','Estado da linha');
 role('robot',33.1,16,{tag:'Q0.7',name:'RB-401 · Paletizador',speed:2.2});
 role('pallet',35.2,16,{name:'PL-401 · Palete produto',height:.30,gradePallet:true});
 add('conveyor',35.2,16,{name:'TR-401 · Mesa de palete',width:2,depth:1.8,height:.15});
 add('fence',32,13.2,{depth:3.5});add('fence',35.3,12,{rotation:90,depth:6.4});add('fence',38.6,14,{depth:4});
 role('agv',36.8,17.8,{tag:'Q2.5',name:'AGV-401 · Transporte paletes',width:1.9,depth:1.3,height:.65,speed:2.2});
 role('storage',43.2,19.5,{name:'WH-401 · Stock de paletes',width:5.7,depth:1.6,height:3.6,virtualStock:true});
 add('rack',43.2,23,{name:'WH-402 · Stock auxiliar',width:5.7,depth:1.5,height:3.6});
 add('hmi-terminal',39.8,25,{name:'HMI · Logística'});
 // Separate diesel path; the separator diverts rejected fluid to its own tank.
 const raw=tank('rawDiesel',3.5,30.5,2600,2100,2500,'diesel','TK-501 · Diesel bruto');
 const clean=tank('cleanDiesel',20.5,30.5,1500,100,1300,'diesel','TK-502 · Diesel tratado');
 const waste=tank('wasteDiesel',16,35,350,0,320,'waste','TK-503 · Rejeitado');
 const load=tank('loadDiesel',27.4,34,1700,0,1600,'diesel','TK-504 · Carga / descarga');
 const dp=cmd('pump',7.4,30.5,'Q2.0','P-501 · Alimentação diesel'),dv=cmd('valve',10.2,30.5,'Q2.1','V-501 · Alimentação');
 const sep=role('separator',14,30.5,{tag:'Q2.2',name:'CF-501 · Centrifugadora',width:2.3,depth:1.7,height:1.9});
 const lp=cmd('pump',23.5,32.4,'Q2.3','P-502 · Carga diesel'),lv=cmd('valve',25.5,33.2,'Q2.4','V-502 · Carga');
 link('diesel',raw,clean,dp,dv,7,{requires:sep.id,waste:waste.id,yield:.91});link('loading',clean,load,lp,lv,5);
 add('cabinet',5.5,34.8,{name:'QE-501 · Terminal'});add('hmi-terminal',8.4,34.8,{name:'HMI · Diesel'});
 for(let i=0;i<4;i++)add('fence',3.9+6.9*i,26.8,{rotation:90,depth:6.7,name:'Separação da área diesel'});
 role('truck',41.2,32.6,{tag:'Q2.6',name:'EXP-601 · Camião expedição',width:6.2,depth:2.5,height:2.9,speed:2});
 add('dock',36.4,32.6,{name:'DO-601 · Cais de carga',width:3.7,depth:3.2,height:1.15});
 add('cabinet',33.5,35.6,{name:'QE-601 · Expedição'});add('lamp',46,35.8,{name:'Sinal do cais',tag:'Q2.6'});
 return f;
}
export function initCampus(f){if(!f.campus)return null;return {air:0,dose:.33,recipe:0,liquidUsed:0,pendingGrades:0,gradeSerial:0,warehouse:0,shipped:0,producedPalettes:0,transfers:{},rejectedLiquid:0,agv:{phase:'idle',progress:0,x:0,z:0,carrying:false},truck:{phase:'idle',progress:0,x:0,z:0,carrying:false},faults:{},v2:initV2(f)};}
export function campusInputs(f,s){
 if(!f.campus||!s.campus)return {};
 const c=s.campus,l=s.levels,p=f.objects;
 const level=r=>l['campus-'+r]||0,high=r=>level(r)>=(p.find(o=>o.id==='campus-'+r)?.levelLimit??Infinity);
 return {'I10.0':high('mix'),'I10.1':high('buffer'),'I10.2':level('water')<3,'I10.3':level('syrup')<1,'I10.4':level('buffer')<.6,'I10.5':c.air>=3.8,'I10.6':(s.palletLoads['campus-pallet']||0)>=f.campus.palletCapacity,'I10.7':c.warehouse+(c.agv.carrying?1:0)>=f.campus.warehouseCapacity,'I11.0':high('cleanDiesel'),'I11.1':high('wasteDiesel'),'I11.2':level('rawDiesel')<1,'I11.3':high('loadDiesel'),'I11.4':level('cleanDiesel')<1,'I11.5':c.pendingGrades>=2,'I11.6':c.warehouse>0,
 'AI10':level('buffer'),'AI11':c.air,'AI12':s.packedBottles,'AI13':s.grades,'AI14':c.warehouse,'AI15':c.shipped,'AI16':level('cleanDiesel'),'AI17':level('loadDiesel'),'AI18':level('wasteDiesel'),'AI19':s.rejected,'AI20':c.liquidUsed,'AI21':level('mix'),'AI22':level('water'),'AI23':level('syrup'),'AI24':level('rawDiesel'),'AI25':s.palletLoads['campus-pallet']||0,...v2Inputs(f,s)};
}
export function campusPrepare(f,s,values,h){
 const c=s.campus;if(!c)return;
 c.faults=Object.fromEntries(CAMPUS_FAULTS.map(([a])=>[a,!!values[a]]));const recipe=Math.round(Number(values.AI0)||0);c.recipe=Math.max(0,Math.min(2,recipe));c.dose=[.33,.5,.75][c.recipe];
 const demand=['washer','filler','capper','packer'].filter(t=>f.objects.some(o=>o.type===t&&s.active[o.id])).length;
 c.air=Math.max(0,Math.min(6.5,c.air+(s.active['campus-air']&&!c.faults['I3.0']?1.55:-.32)*h-demand*.095*h));
 // Faults stop motions at the plant level even if a student writes an unsafe virtual program.
 if(c.faults['I3.0'])s.active['campus-air']=false;
 if(c.faults['I3.1'])s.active['campus-separator']=false;
 if(c.faults['I3.2'])s.active['campus-packer']=false;
 if(c.faults['I3.3'])s.active['campus-truck']=false;
}
export function stageAvailable(f,s,stage){if(!s.active[stage.id])return false;if(!s.campus)return true;if(['washer','filler','capper','packer'].includes(stage.type)&&s.campus.air<3.8)return false;if(stage.id==='campus-packer'&&(s.campus.pendingGrades>=2||!v2PackAvailable(s)))return false;return true;}
export function fillCampusBottle(s,p,h,stage){
 const c=s.campus;if(!c)return true;
 if(p.dose===undefined){p.dose=c.dose;p.recipe=c.recipe;p.filledLiters=0;p.fillFraction=0;}
 const amount=Math.max(0,Math.min(p.dose-p.filledLiters,s.levels['campus-buffer'],p.dose*h*Math.max(.1,stage.speed)/.55));
 s.levels['campus-buffer']-=amount;p.filledLiters+=amount;c.liquidUsed+=amount;p.fillFraction=Math.min(1,p.filledLiters/p.dose);return p.fillFraction>=1-1e-8;
}
export function campusLogistics(f,s,h){
 const c=s.campus;if(!c)return;const by=id=>f.objects.find(o=>o.id==='campus-'+id),agv=by('agv'),truck=by('truck'),pal=by('pallet'),rack=by('storage');
 const a=c.agv,t=c.truck,capacity=f.campus.palletCapacity;
 // One reserved pallet per AGV. Transfer, store and return use the same persistent state.
 const position=(v,points)=>{const u=Math.max(0,Math.min(points.length-1,v.progress*(points.length-1))),i=Math.min(points.length-2,Math.floor(u)),r=u-i;v.x=points[i][0]+(points[i+1][0]-points[i][0])*r;v.z=points[i][1]+(points[i+1][1]-points[i][1])*r;};
 const pick=[pal.x+1.65,pal.z+1.8],drop=[rack.x,rack.z-2.2],route=[pick,[pick[0],drop[1]],drop];
 if(a.phase==='idle'){a.x=pick[0];a.z=pick[1];if(s.active[agv.id]&&(s.palletLoads[pal.id]||0)>=capacity&&c.warehouse<f.campus.warehouseCapacity){s.palletLoads[pal.id]-=capacity;a.phase='deliver';a.progress=0;a.carrying=true;c.producedPalettes++;}}
 if(s.active[agv.id]&&a.phase!=='idle'){const length=Math.max(1,Math.abs(pick[0]-drop[0])+Math.abs(pick[1]-drop[1]));a.progress=Math.min(1,a.progress+h*agv.speed/length);position(a,a.phase==='deliver'?route:[...route].reverse());if(a.progress>=1){if(a.phase==='deliver'){c.warehouse++;a.carrying=false;a.phase='return';a.progress=0;}else{a.phase='idle';a.progress=0;}}}
 // Dispatch has a distinct loading period and a visible departure/return along the reserved dock.
 const home=[truck.x,truck.z],out=[Math.min(f.width-truck.width/2,truck.x+3.4),truck.z];
 if(t.phase==='idle'){t.x=home[0];t.z=home[1];if(s.active[truck.id]&&c.warehouse>0){t.phase='load';t.progress=0;c.warehouse--;t.carrying=true;}}
 if(s.active[truck.id]&&t.phase!=='idle'){t.progress=Math.min(1,t.progress+h*(t.phase==='load'?.21:truck.speed/Math.max(1,Math.abs(out[0]-home[0]))));if(t.phase==='depart')position(t,[home,out]);if(t.phase==='return')position(t,[out,home]);if(t.progress>=1){if(t.phase==='load')t.phase='depart';else if(t.phase==='depart'){t.phase='return';t.carrying=false;c.shipped++;}else t.phase='idle';t.progress=0;}}
}
export const CAMPUS_ST=`M0 := (I0.0 OR I2.0 OR M0) AND NOT (I0.1 OR I2.1);
Q1.5 := M0 AND NOT I3.0;
Q0.0 := M0 AND I10.5 AND NOT I11.5 AND NOT I3.2;
Q0.1 := M0 AND I10.5;
Q0.2 := M0 AND I10.5;
Q0.3 := M0 AND I10.5 AND NOT I10.4;
Q0.4 := M0 AND I10.5;
Q0.5 := M0 AND I10.5;
Q0.6 := M0 AND I10.5 AND NOT I3.2 AND NOT I11.5;
Q0.7 := M0 AND NOT I10.6;
Q1.0 := M0 AND NOT I10.0 AND NOT I10.2 AND NOT I10.3;
Q1.1 := Q1.0;
Q1.2 := Q1.0;
Q1.3 := Q1.2;
Q1.4 := M0;
Q1.6 := M0 AND NOT I10.1;
Q1.7 := Q1.6;
Q2.0 := M0 AND NOT I11.0 AND NOT I11.1 AND NOT I11.2 AND NOT I3.1;
Q2.1 := Q2.0;
Q2.2 := Q2.0;
Q2.3 := M0 AND NOT I11.3 AND NOT I11.4;
Q2.4 := Q2.3;
Q2.5 := M0;
Q2.6 := M0 AND NOT I3.3;
Q2.7 := M0;`;
