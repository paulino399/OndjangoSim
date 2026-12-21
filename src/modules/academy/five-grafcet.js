/** Executable alternative GRAFCET for the wash tunnel; LD remains the main solution. */
import {newGrafcet,newStep} from '../graph/index.js';
import {fiveVars,fiveInputs,fiveOutputs,WASH} from './five-labs.js';
import {makeVariable} from '../plc/index.js';
export function washGrafcet(){
 const c={scenario:WASH},g=newGrafcet();
 const step=(name,init,x,y,outputs=[])=>{const s=newStep(name,init,x,y);s.outputs=outputs;g.steps.push(s);return s;};
 const tr=(name,a,b,condition,delay=0)=>g.transitions.push({id:crypto.randomUUID(),name,from:[a.id],to:[b.id],condition,delay});
 const safe='I0.1 AND I0.2 AND I0.3',fault='NOT I0.2 OR NOT I0.3',stop='NOT I0.1 AND I0.2 AND I0.3';
 const idle=step('Espera START',true,350,55),alarm=step('Proteção / rearme',false,750,55,['Q0.2']),move=step('Transportar veículo',false,350,245,['M0.0','Q0.0']),wait=step('Aguardar água',false,750,245,['M0.0']);
 const names=['Pré-lavagem','Espuma','Escovas','Enxaguamento','Secagem'],q=['Q0.1','Q1.0','Q1.1','Q1.2','Q1.3'],pt=[800,600,1000,800,900];
 const phase=names.map((n,i)=>step(n,false,90+i*205,470,['M0.0',q[i]]));
 for(const s of [idle,move,wait,...phase])tr('Proteção',s,alarm,fault);
 for(const s of [move,wait,...phase])tr('STOP',s,idle,stop);
 tr('Rearmado',alarm,idle,safe);
 for(let i=0;i<5;i++){
  const p='I1.'+i,permit=i===4?'TRUE':'I1.7';
  tr('Retomar '+names[i],idle,phase[i],`I0.0 AND ${safe} AND ${p} AND ${permit}`);
  tr('Posição '+names[i],move,phase[i],`${safe} AND ${p} AND ${permit}`);
  if(i<4)tr('Água restabelecida '+names[i],wait,phase[i],`${safe} AND ${p} AND I1.7`);
 }
 const noStation=names.map((_,i)=>'NOT I1.'+i).join(' AND ');
 tr('START sem tratamento ativo',idle,move,`I0.0 AND ${safe} AND ${noStation}`);
 const waterStation='(I1.0 OR I1.1 OR I1.2 OR I1.3)';
 tr('START sem água',idle,wait,`I0.0 AND ${safe} AND ${waterStation} AND NOT I1.7`);
 tr('Aguardar água no posto',move,wait,`${safe} AND ${waterStation} AND NOT I1.7`);
 for(let i=0;i<5;i++){
  if(i<4)tr('Perda de água',phase[i],wait,`${safe} AND NOT I1.7`);
  tr('Tratamento concluído '+pt[i]+' ms',phase[i],move,`${safe}${i<4?' AND I1.7':''}`,pt[i]);
 }
 const vars=[['I0.0','START'],['I0.1','STOP saudável'],['I0.2','Segurança OK'],['I0.3','Proteção motor OK'],['I0.5','Rearme'],...fiveInputs(c),...fiveOutputs(c),['M0.0','Marcha']];
 return {language:'GRAFCET',networks:[],st:'',steps:[],variables:vars.map(([a,n])=>makeVariable(a,n,['I0.1','I0.2','I0.3'].includes(a))),watch:vars.map(([a])=>a),grafcet:g};
}
