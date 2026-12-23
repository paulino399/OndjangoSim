import {contact,rung,makeVariable,initRuntime,scan,validatePLC} from '../plc/index.js';
// All dimensions in metres. The physical model is discrete, one carton per cycle.
export const INPUTS=[['I0.0','START · impulso'],['I0.1','STOP_OK'],['I0.2','Segurança OK'],['I0.3','Nível suficiente'],['I0.4','Caixa na máquina'],['I0.5','Saída livre / peça processada'],['I0.6','Caixa na recolha'],['I0.7','Robô ocupado'],['I1.0','Palete completa'],['I1.1','Palete disponível'],['I1.2','Alimentação autorizada'],['I1.3','Nível baixo'],['I1.4','Nível alto']];
export const OUTPUTS=[['Q0.0','Transportadores de caixas'],['Q0.1','Cabeçote / processo'],['Q0.2','Robô · paletizar'],['Q0.3','Bomba de reposição'],['Q0.4','Transportador de paletes'],['Q0.5','Piloto RUN'],['Q0.6','Piloto de alarme']];
export const STAGES={feed:'Alimentação',process:'Processamento',discharge:'Saída da máquina',pick:'Espera do robô',robot:'Paletização',pallet:'Evacuação da palete'};
export function program(practice=false){
 const variables=[...INPUTS,...OUTPUTS,['M0.0','Marcha memorizada']].map(([a,n])=>makeVariable(a,n,false));
 const net=(a,name,branches)=>({...rung(a),name,branches:branches.map(b=>b.map(x=>contact(x.startsWith('!')?x.slice(1):x,x.startsWith('!')?'NC':'NO')))});
 const safe=['I0.1','I0.2'],run=['M0.0',...safe];
 return {language:'LD',variables,networks:practice?[]:[
 net('M0.0','Memória de marcha',[['I0.0',...safe],['M0.0',...safe]]),
 net('Q0.0','Alimentação e saída',[[...run,'I1.1','I1.2'],[...run,'I0.5']]),
 net('Q0.1','Processo com nível suficiente',[[...run,'I0.4','I0.3']]),
 net('Q0.2','Robô: recolha e movimento',[[...run,'I1.1','I0.6'],[...run,'I0.7']]),
 net('Q0.3','Reposição com histerese',[[...run,'I1.3'],[...run,'Q0.3','!I1.4']]),
 net('Q0.4','Evacuar palete cheia',[[...run,'I1.0']]),
 net('Q0.5','Piloto marcha',[[...run]]),
 net('Q0.6','Alarme da cadeia de segurança ou nível baixo',[['!I0.2'],['!I0.3']])
 ],st:'',steps:[],watch:[...INPUTS,...OUTPUTS].map(x=>x[0])};
}
export function initialCell(){return {phase:'feed',boxX:-4.75,level:.72,process:0,robot:0,palletShift:0,stack:0,cartons:0,pallets:0,clock:0,armed:true,estop:false,start:false,stop:false,emptyTank:false,actual:{},inputs:{},commanded:{}}}
export function cellInputs(s){return {'I0.0':s.start,'I0.1':!s.stop,'I0.2':s.armed&&!s.estop,'I0.3':s.level>=.25,'I0.4':s.phase==='process','I0.5':s.phase==='discharge','I0.6':s.phase==='pick','I0.7':s.phase==='robot','I1.0':s.phase==='pallet','I1.1':s.phase!=='pallet'&&s.stack<4,'I1.2':s.phase==='feed','I1.3':s.level<.46,'I1.4':s.level>=.88}}
export function control(s,cmd){if(cmd==='start')s.start=true;else if(cmd==='stop')s.stop=true;else if(cmd==='emergency'){s.estop=!s.estop;if(s.estop)s.armed=false;}else if(cmd==='rearm'){if(!s.estop)s.armed=true;}else if(cmd==='low'){s.level=.12;}else throw Error('Comando inválido.')}
export function advance(p,r,s,dt=100){
 const i=cellInputs(s);scan(p,r,i,dt);s.inputs=i;s.commanded=Object.fromEntries(OUTPUTS.map(([a])=>[a,!!r.values[a]]));s.actual={...s.commanded};const safe=i['I0.1']&&i['I0.2'];
 // Independent virtual mechanical permissives. No motion if stop or safety open.
 for(const a of ['Q0.0','Q0.1','Q0.2','Q0.3','Q0.4'])s.actual[a]=safe&&s.commanded[a];
 s.actual['Q0.0']&&=['feed','discharge'].includes(s.phase);
 s.actual['Q0.1']&&=s.phase==='process'&&i['I0.3'];
 s.actual['Q0.2']&&=['pick','robot'].includes(s.phase)&&s.stack<4;
 s.actual['Q0.4']&&=s.phase==='pallet';
 const t=dt/1000;s.clock+=t;
 if(s.actual['Q0.3'])s.level=Math.min(1,s.level+.12*t);
 if(s.actual['Q0.1'])s.level=Math.max(0,s.level-.075*t);
 if(s.phase==='feed'&&s.actual['Q0.0']){s.boxX=Math.min(0,s.boxX+1.6*t);if(s.boxX>=0){s.phase='process';s.process=0}}
 else if(s.phase==='process'&&s.actual['Q0.1']){s.process=Math.min(1,s.process+t/2.1);if(s.process>=1)s.phase='discharge'}
 else if(s.phase==='discharge'&&s.actual['Q0.0']){s.boxX=Math.min(2.65,s.boxX+1.35*t);if(s.boxX>=2.65)s.phase='pick'}
 else if(s.phase==='pick'&&s.actual['Q0.2']){s.phase='robot';s.robot=0}
 else if(s.phase==='robot'&&s.actual['Q0.2']){s.robot=Math.min(1,s.robot+t/3.5);if(s.robot>=1){s.stack++;s.cartons++;s.phase=s.stack>=4?'pallet':'feed';s.boxX=-4.75;s.process=0;s.robot=0;s.palletShift=0;}}
 else if(s.phase==='pallet'&&s.actual['Q0.4']){s.palletShift=Math.min(3.75,s.palletShift+1.45*t);if(s.palletShift>=3.75){s.pallets++;s.stack=0;s.palletShift=0;s.phase='feed';}}
 s.start=false;s.stop=false;return s;
}
export function newSession(practice=false){const plc=program(practice);return {plc,runtime:initRuntime(plc),cell:initialCell(),mode:practice?'practice':'demo'};}
export function slot(index){return [2.65+(index%2-.5)*.62,1.09,2.9-(Math.floor(index/2)-.5)*.50]}
// xyz in Three.js: X east, Y elevation, Z towards the viewer
export const HOME=[2.65,2.13,0],PICK=[2.65,1.70,0];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
export function robotTarget(s){if(s.phase!=='robot')return HOME;const p=s.robot,d=slot(s.stack),place=[d[0],d[1]+.70,d[2]],high=[d[0],2.20,d[2]];
 if(p<.19)return lerp(HOME,PICK,p/.19);
 if(p<.32)return lerp(PICK,HOME,(p-.19)/.13);
 if(p<.60)return lerp(HOME,high,(p-.32)/.28);
 if(p<.75)return lerp(high,place,(p-.60)/.15);
 if(p<.87)return lerp(place,high,(p-.75)/.12);
 return lerp(high,HOME,(p-.87)/.13);
}
export function cartonPose(s){if(s.phase==='pallet')return null;if(s.phase!=='robot'||s.robot<.19)return [s.boxX,1,0];if(s.robot>=.75)return slot(s.stack);const t=robotTarget(s);return [t[0],t[1]-.70,t[2]];}
export function validatePackage(x){if(x?.kind!=='ondjango-realistic-cell-v1'||!['demo','practice','custom'].includes(x.mode)||x.plc?.language!=='LD'||!Array.isArray(x.plc.networks)||x.plc.networks.length>60)throw Error('Ficheiro de laboratório inválido.');const v=validatePLC(x.plc);if(!v.valid)throw Error(v.errors.join(' '));const addresses=new Set([...INPUTS,...OUTPUTS,['M0.0','']].map(([a])=>a));for(const n of x.plc.networks) {if(!addresses.has(n.action.address)||n.action.type!=='COIL'||n.branches.some(b=>b.some(c=>!addresses.has(c.address)||!['NO','NC'].includes(c.type))))throw Error('Rede incompatível com o editor da célula.');}return {kind:x.kind,mode:x.mode,plc:{...program(true),networks:x.plc.networks}}}
export function editableNetwork(name,coil,expr){const b=String(expr).split('|').map(v=>v.trim().split('&').map(a=>a.trim().toUpperCase()));const n={...rung(coil),name:String(name).slice(0,80),branches:b.map(branch=>branch.map(a=>contact(a.replace(/^!/,''),a.startsWith('!')?'NC':'NO')))};return n}
