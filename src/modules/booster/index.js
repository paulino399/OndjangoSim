/** Educational three-pump pressure station. No physical I/O or certified control. */
export const BOOSTER_INPUTS=['AI10','AI11','AI12','AI13'];
export const boosterConfig=()=>({enabled:true});
export const validateBooster=c=>({valid:!!c&&typeof c.enabled==='boolean',errors:!!c&&typeof c.enabled==='boolean'?[]:['Estação de bombagem inválida.'],warnings:[]});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const initBooster=()=>({pressure:0,flow:0,demand:60,time:0,pumps:Array.from({length:3},()=>({speed:0,run:false,current:0,seconds:0,starts:0})),lowTime:0});
export function boosterInputs(c,s){return c?.enabled?{AI10:s.pressure,AI11:s.flow,AI12:s.demand,AI13:s.lowTime}:{};}
export function stepBooster(c,s,v,dt){
 if(!c?.enabled)return s;
 const h=dt/1000;s.time+=h;s.demand=clamp(Number(v.AI1??60),0,100);
 for(let i=0;i<3;i++){const p=s.pumps[i],run=!!v['Q0.'+i],target=run?clamp(Number(v['AQ'+i]||0),0,100):0;if(run&&!p.run)p.starts++;p.run=run;p.speed+=(target-p.speed)*(1-Math.exp(-h/0.8));p.current=p.speed*.31;if(run)p.seconds+=h;}
 const sum=s.pumps.reduce((a,p)=>a+p.speed,0),flowTarget=Math.min(75,s.demand*.75,sum*.45);
 s.flow+=(flowTarget-s.flow)*(1-Math.exp(-h/1.2));
 const pressureTarget=clamp(sum*.073-s.demand*.046,0,10);
 s.pressure+=(pressureTarget-s.pressure)*(1-Math.exp(-h/2.5));
 if(v.M0&&s.pressure<Number(v.AI0||6)-1.4)s.lowTime+=h;else s.lowTime=0;
 return s;
}
export const BOOSTER_ST=`
M0 := (I0.0 OR M0) AND NOT I0.1;
Q0.0 := M0 AND NOT I0.2;
Q0.1 := M0 AND NOT I0.3 AND (AI1 >= 35 OR I0.2 OR I0.4);
Q0.2 := M0 AND NOT I0.4 AND (I0.2 OR I0.3 OR AI1 > 90);
D0 := 0;
IF Q0.0 THEN D0 := D0 + 1; END_IF;
IF Q0.1 THEN D0 := D0 + 1; END_IF;
IF Q0.2 THEN D0 := D0 + 1; END_IF;
D1 := 0;
IF D0 > 0 THEN
 D1 := ((AI0 + AI1 * 0.046) / 0.073) / D0 + (AI0 - AI10) * 7;
 IF D1 > 100 THEN D1 := 100; ELSIF D1 < 0 THEN D1 := 0; END_IF;
END_IF;
AQ0 := 0; AQ1 := 0; AQ2 := 0;
IF Q0.0 THEN AQ0 := D1; END_IF;
IF Q0.1 THEN AQ1 := D1; END_IF;
IF Q0.2 THEN AQ2 := D1; END_IF;
M10 := M0 AND AI13 > 8;
M11 := AI10 > 8.5;
M12 := M0 AND NOT (Q0.0 OR Q0.1 OR Q0.2);
`;
