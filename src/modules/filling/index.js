/** Dedicated didactic bottling process. Positions in metres, fill in relative volume.
 * PLC drives the equipment; the physical sensor is computed from bottle position.
 */
export const FILL_SCENARIO='lab-filling';
export const FILL_MS=3000;
const SPEED=1.35,SPACING=2.1,LO=-5.4,HI=5.4;
export const bottleAtNozzle=s=>s.bottles.find(b=>b.x>=-.18&&b.x<=.36);
export const fillSensor=s=>!!bottleAtNozzle(s);
export function initFilling(){
 return {bottles:[{id:1,x:-.08,fill:0},{id:2,x:-2.18,fill:0},{id:3,x:-4.28,fill:0}],nextId:4,good:0,rejected:0,volume:0,travel:0,motor:false,valve:false,phase:'idle',sensor:true};
}
export function stepFilling(s,commands,dt){
 const b=bottleAtNozzle(s),seconds=dt/1000;
 s.motor=!!commands.motor;s.valve=!!commands.valve&&!s.motor&&!!b;
 if(s.valve){
  const before=b.fill;b.fill=Math.min(1,b.fill+dt/FILL_MS);s.volume+=b.fill-before;
 }
 if(s.motor){
  const distance=SPEED*seconds;s.travel+=distance;
  for(const bottle of s.bottles)bottle.x+=distance;
  for(const bottle of s.bottles.filter(x=>x.x>HI)){if(bottle.fill>=.95)s.good++;else s.rejected++;}
  s.bottles=s.bottles.filter(x=>x.x<=HI);
  while(s.bottles.length===0||Math.min(...s.bottles.map(x=>x.x))>=LO+SPACING){
   const x=s.bottles.length?Math.min(...s.bottles.map(x=>x.x))-SPACING:LO;
   s.bottles.push({id:s.nextId++,x,fill:0});
  }
 }
 s.sensor=fillSensor(s);
 s.phase=s.valve?'filling':s.motor?'moving':commands.enabled?'waiting':'idle';
 return s;
}
