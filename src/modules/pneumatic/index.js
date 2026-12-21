/** Lumped illustrative double-acting pneumatic cylinder; no gas-flow, safety, or certified sizing model. */
export const newPneumatic=()=>({enabled:false,pressure:6,bore:40,rod:16,stroke:200,flow:15,load:100,responseMs:150,valve:'5/3',extend:'Q0.0',retract:'Q0.1',extendLimit:'I0.2',retractLimit:'I0.3',pressureInput:'AI0'});
const input=x=>/^(?:I|AI)\d{1,3}(?:\.\d{1,3})?$/.test(x);
const output=x=>/^Q\d{1,3}(?:\.\d{1,3})?$/.test(x);
export function validatePneumatic(c){
 const errors=[],warnings=[];
 if(!c?.enabled)return {valid:true,errors,warnings};
 for(const [k,min,max] of [['pressure',0,12],['bore',5,200],['rod',1,180],['stroke',1,1500],['flow',.01,150],['load',0,5000],['responseMs',20,2000]])if(!Number.isFinite(c[k])||c[k]<min||c[k]>max)errors.push(k+' fora dos limites do modelo.');
 if(c.rod>=c.bore)errors.push('Diâmetro da haste deve ser inferior ao do êmbolo.');
 if(!['5/2 mono','5/2 bi','5/3'].includes(c.valve))errors.push('Válvula inválida.');
 for(const k of ['extend','retract'])if(c[k]&&!output(c[k]))errors.push(k+' exige endereço Q digital.');
 for(const k of ['extendLimit','retractLimit','pressureInput'])if(c[k]&&!input(c[k]))errors.push(k+' exige endereço de entrada.');
 if(c.extend&&c.extend===c.retract&&c.valve!=='5/2 mono')errors.push('Bobinas devem ter endereços diferentes.');
 const inputs=[c.extendLimit,c.retractLimit,c.pressureInput].filter(Boolean);if(new Set(inputs).size!==inputs.length)errors.push('Sensores pneumáticos com endereços duplicados.');
 return {valid:!errors.length,errors,warnings};
}
export function initPneumatic(c=newPneumatic()){return {position:0,aBar:0,bBar:0,spool:'hold',extendLimit:false,retractLimit:true,force:0,velocity:0,conflict:false};}
export function stepPneumatic(c,s,values,dt,manual=null){
 const v=validatePneumatic(c);if(!v.valid)throw Error(v.errors.join(' '));if(!c.enabled)return s;
 const ext=manual?!!manual.extend:!!values[c.extend],ret=c.valve==='5/2 mono'?false:manual?!!manual.retract:!!values[c.retract];
 s.conflict=ext&&ret;
 if(s.conflict)s.spool='hold';else if(ext)s.spool='extend';else if(ret)s.spool='retract';else if(c.valve==='5/2 mono')s.spool='retract';else if(c.valve==='5/3')s.spool='hold';
 const alpha=1-Math.exp(-dt/c.responseMs);
 // A neutral closed-center state holds previous pressures in this lumped model.
 if(s.spool!=='hold'){s.aBar+=( (s.spool==='extend'?c.pressure:0)-s.aBar)*alpha;s.bBar+=( (s.spool==='retract'?c.pressure:0)-s.bBar)*alpha;}
 const area=Math.PI*(c.bore/2000)**2,rod=Math.PI*(c.rod/2000)**2,annular=area-rod;
 s.force=s.aBar*1e5*area-s.bBar*1e5*annular;
 const q=c.flow/60000; // L/min -> m3/s
 const speed=s.spool==='extend'&&s.force>c.load?q/area*1000:s.spool==='retract'&&s.force < -c.load?-q/annular*1000:0;
 const old=s.position;s.position=Math.max(0,Math.min(c.stroke,s.position+speed*dt/1000));s.velocity=(s.position-old)*1000/dt;
 s.extendLimit=s.position>=c.stroke-1e-6;s.retractLimit=s.position<=1e-6;return s;
}
export function pneumaticInputs(c,s){const out={};if(!c?.enabled||!s)return out;if(c.extendLimit)out[c.extendLimit]=s.extendLimit;if(c.retractLimit)out[c.retractLimit]=s.retractLimit;if(c.pressureInput)out[c.pressureInput]=s.aBar;return out;}
