/** Educational fluid-power model, not an engineering calculation or control of real hardware. */
export const ACTUATION_KINDS={
 pneumatic:{label:'Pneumática',sourceType:'compressor',valveType:'pneumatic-valve',cylinderType:'pneumatic-cylinder',maxPressure:10,defaultPressure:6,defaultStroke:.45,defaultSpeed:.35,rise:1.9,fall:2.4},
 hydraulic:{label:'Hidráulica',sourceType:'hydraulic-unit',valveType:'hydraulic-valve',cylinderType:'hydraulic-cylinder',maxPressure:150,defaultPressure:60,defaultStroke:.65,defaultSpeed:.23,rise:2.5,fall:1.5}
};
const fin=(n,l,h)=>typeof n==='number'&&Number.isFinite(n)&&n>=l&&n<=h;
const tagValid=(a,dig)=>typeof a==='string'&&(a===''||(dig?/^I\d{1,3}(?:\.\d{1,3})?$/:/^AI\d{1,3}(?:\.\d{1,3})?$/).test(a));
export function makeActuation(ref,params={}){
 const k=ACTUATION_KINDS[ref.kind];if(!k)throw Error('Tipo de circuito inválido.');
 return {id:crypto.randomUUID(),...ref,pressure:k.defaultPressure,stroke:k.defaultStroke,speed:k.defaultSpeed,homeTag:'',endTag:'',pressureTag:'',positionTag:'',...params};
}
export function actuationTags(f){return (Array.isArray(f?.actuation)?f.actuation:[]).filter(Boolean).flatMap(c=>[c.homeTag,c.endTag,c.pressureTag,c.positionTag]).filter(Boolean);}
export function validateActuation(f,occupied=[]){
 const es=[],a=f.actuation;if(a===undefined)return es;if(!Array.isArray(a)||a.length>24)return ['Circuitos de atuação inválidos: limite de 24.'];
 const ids=new Set(),used=new Set(),tags=new Set(occupied),by=new Map(f.objects.map(o=>[o.id,o]));
 for(const c of a){
  const k=ACTUATION_KINDS[c?.kind];if(!k||typeof c.id!=='string'||!c.id||ids.has(c.id)){es.push('Circuito de atuação inválido.');continue;}ids.add(c.id);
  if(by.get(c.source)?.type!==k.sourceType||by.get(c.valve)?.type!==k.valveType||by.get(c.cylinder)?.type!==k.cylinderType||(c.kind==='pneumatic'?by.get(c.regulator)?.type!=='air-preparation':c.regulator!==undefined)){es.push('Fonte, preparação, distribuidor e cilindro incompatíveis.');continue;}
  if(used.has(c.valve)||used.has(c.cylinder)){es.push('Distribuidor ou cilindro já ligado a outro circuito.');}used.add(c.valve);used.add(c.cylinder);
  if(!fin(c.pressure,.1,k.maxPressure)||!fin(c.stroke,.05,Math.min(1.5,by.get(c.cylinder).width*.40))||!fin(c.speed,.05,2))es.push('Parâmetros virtuais de atuação inválidos.');
  for(const [a,d] of [[c.homeTag,true],[c.endTag,true],[c.pressureTag,false],[c.positionTag,false]]){if(!tagValid(a,d)||a&&tags.has(a))es.push('Entrada de atuação inválida ou repetida: '+a);if(a)tags.add(a);}
 }return es;
}
export function initActuation(f){return Object.fromEntries((f.actuation||[]).map(c=>[c.id,{pressure:0,position:0,cycles:0,phase:'Sem pressão',atEnd:false}]));}
export function actuationInputs(f,s){const tags={};for(const c of f.actuation||[]){const a=s.actuation?.[c.id];if(!a)continue;for(const [t,v] of [[c.homeTag,a.position<=.001],[c.endTag,a.position>=c.stroke-.001],[c.pressureTag,a.pressure],[c.positionTag,100*a.position/c.stroke]])if(t)tags[t]=v;}return tags;}
export function stepActuation(f,s,h){
 for(const c of f.actuation||[]){const a=s.actuation[c.id] ||= {pressure:0,position:0,cycles:0,phase:'Sem pressão',atEnd:false};const k=ACTUATION_KINDS[c.kind],on=!!s.active[c.source],power=s.commands[c.source]??1,target=on?power*c.pressure:0;
  a.pressure=target+(a.pressure-target)*Math.exp(-h*(on?k.rise:k.fall));if(a.pressure<.0001)a.pressure=0;
  const extend=!!s.active[c.valve],available=on&&a.pressure>=c.pressure*.25;
  if(available){const delta=c.speed*h*Math.min(1,a.pressure/c.pressure);a.position=Math.max(0,Math.min(c.stroke,a.position+(extend?delta:-delta)));}
  if(a.position>=c.stroke-.001&&!a.atEnd){a.cycles++;a.atEnd=true;}if(a.position<=.001)a.atEnd=false;
  a.phase=!available?'Sem pressão / bloqueado':a.position>=c.stroke-.001&&extend?'Avançado':a.position<=.001&&!extend?'Recuado':extend?'Avanço':'Recuo';
  s.actuatorPositions[c.cylinder]=a.position/c.stroke;s.actuatorPositions[c.valve]=extend?1:0;
 }
}
