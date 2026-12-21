import {CONSTRUCTION_TYPES} from '../../modules/factory/construction.js';
const steel=0xa9bbc4,chrome=0xc9dce6,blue=0x235c85,dark=0x253441,black=0x161b21,yellow=0xd6ac38,brass=0xb88b41,red=0xb93229;
export function isConstructionModel(type){return !!CONSTRUCTION_TYPES[type];}
/** Original engineered-looking parametric models. The PLC supplies actuator pose. */
export function buildConstructionModel(T,g,o,motion){
 const {width:w,depth:d,height:h,type}=o;
 const material=(color,metalness=.6,roughness=.34)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const add=(geom,color,x,y,z,parent=g,metal=.6,rough=.34)=>{const a=new T.Mesh(geom,material(color,metal,rough));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;parent.add(a);return a;};
 const box=(x,y,z,ww,hh,dd,c,parent=g,m=.6,r=.34)=>add(new T.BoxGeometry(ww,hh,dd),c,x,y,z,parent,m,r);
 const cyl=(x,y,z,r,len,c,axis='y',parent=g,m=.72)=>{const a=add(new T.CylinderGeometry(r,r,len,28),c,x,y,z,parent,m,.29);if(axis==='x')a.rotation.z=Math.PI/2;if(axis==='z')a.rotation.x=Math.PI/2;return a;};
 const ring=(x,y,z,r,t,c,axis='x',parent=g)=>{const a=add(new T.TorusGeometry(r,t,10,36),c,x,y,z,parent,.79,.27);if(axis==='x')a.rotation.y=Math.PI/2;else if(axis==='y')a.rotation.x=Math.PI/2;return a;};
 const bolt=(x,y,z,r=.026,parent=g)=>add(new T.CylinderGeometry(r,r,.035,6),dark,x,y,z,parent,.82,.22);
 const boltRow=(x,z,y,n=4,step=.12)=>{for(let i=0;i<n;i++)bolt(x+(i-(n-1)/2)*step,y,z);};
 const shaft=(a,b,r,c,parent=g)=>{const q=new T.Vector3(...a),v=new T.Vector3(...b).sub(q),m=cyl(0,0,0,r,v.length(),c,'y',parent);m.position.copy(q.addScaledVector(v,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;};
 const base=(c=dark)=>{box(0,.045,0,w,.09,d,c);for(const x of [-w*.42,w*.42])for(const z of [-d*.37,d*.37])bolt(x,.105,z,.031);};
 const flange=(x,y,z,r)=>{cyl(x,y,z,r,.07,dark,'x');for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(x+.043,y+Math.cos(a)*r*.78,z+Math.sin(a)*r*.78,.019,.045,chrome,'x');}};
 const wheel=(parent,x,y,z,r,teeth=0)=>{cyl(x,y,z,r,.075,steel,'z',parent);ring(x,y,z+.04,r*.82,.018,dark,'z',parent);cyl(x,y,z+.07,r*.23,.095,chrome,'z',parent);for(let i=0;i<teeth;i++){const a=i/teeth*Math.PI*2,part=box(x+Math.cos(a)*r,y+Math.sin(a)*r,z,r*.17,r*.11,.08,steel,parent);part.rotation.z=a;}};
 if(type.endsWith('-cylinder')){
  const hydro=type==='hydraulic-cylinder',r=Math.min(d*.34,h*.25),y=h*.60,x=-w*.20,bodyLen=w*.51;
  base();for(const xx of [-w*.43,w*.03]){box(xx,h*.18,0,.13,h*.29,d*.81,dark);for(const zz of [-d*.32,d*.32])bolt(xx,h*.34,zz);}
  cyl(x,y,0,r,bodyLen,hydro?blue:steel,'x');for(const xx of [x-bodyLen/2,x+bodyLen/2]){flange(xx,y,0,r*1.13);ring(xx,y,0,r*.92,.012,chrome);}
  if(!hydro){for(const yy of [-1,1])for(const zz of [-1,1])shaft([x-bodyLen/2,y+yy*r*.76,zz*r*.76],[x+bodyLen/2,y+yy*r*.76,zz*r*.76],.014,dark);}
  for(const xx of [x-bodyLen*.39,x+bodyLen*.39]){cyl(xx,y+r+.05,0,.035,.1,brass);cyl(xx,y+r+.11,.039,.037,.10,dark,'z');}
  const move=new T.Group();move.position.set(x+bodyLen/2,y,0);g.add(move);const length=w*.34;cyl(length*.31,0,0,r*.43,length,chrome,'x',move,.96);cyl(length*.75,0,0,r*.63,.10,dark,'x',move);ring(length*.76,0,0,r*.40,.023,chrome,'z',move);
  motion.push((clock,progress,on,extra)=>{move.position.x=x+bodyLen/2-w*.13+(extra.actuatorPosition||0)*w*.22;});
 }else if(type.endsWith('-valve')){
  base();box(0,h*.36,0,w*.78,h*.47,d*.76,steel);box(0,h*.62,0,w*.53,h*.15,d*.55,blue);
  for(const xx of [-w*.34,w*.34]){box(xx,h*.53,0,w*.18,h*.49,d*.77,dark);box(xx,h*.84,d*.22,w*.14,h*.17,d*.28,black);bolt(xx,h*.93,0,.027);}
  for(const xx of [-w*.27,0,w*.27]){cyl(xx,h*.28,d*.39,d*.10,.11,brass,'z');ring(xx,h*.28,d*.45,d*.071,.012,dark,'z');}
  const spool=cyl(0,h*.68,-d*.22,h*.075,w*.33,chrome,'x');motion.push((clock,progress,on,extra)=>spool.position.x=(extra.actuatorPosition||0)*w*.12);
  for(const xx of [-w*.26,w*.26])bolt(xx,h*.71,0);
 }else if(type==='air-preparation'){
  base();box(0,h*.72,0,w*.88,.15,d*.78,blue);
  for(let i=0;i<3;i++){const x=(i-1)*w*.30;cyl(x,h*.48,0,d*.28,h*.42,i===1?dark:steel);cyl(x,h*.27,0,d*.24,.06,blue);for(let j=0;j<6;j++)ring(x,h*.32+j*.055,0,d*.28,.010,dark,'y');cyl(x,h*.12,0,.041,.09,brass);}
  cyl(0,h*.90,0,d*.20,h*.20,dark);for(let i=0;i<8;i++){const a=i*Math.PI/4;box(Math.cos(a)*d*.19,h*.91,Math.sin(a)*d*.19,.035,.10,.035,dark);}
  cyl(0,h*.71,d*.32,d*.23,.08,steel,'z');cyl(0,h*.71,d*.38,d*.20,.015,0xe5e8e4,'z');box(d*.034,h*.75,d*.40,.014,.12,.02,red);
  for(const x of [-w*.47,w*.47])cyl(x,h*.72,0,d*.15,.12,brass,'x');
 }else if(type==='hydraulic-unit'){
  base();box(0,h*.31,0,w*.91,h*.46,d*.87,blue);box(0,h*.55,0,w*.97,.07,d*.94,steel);for(const x of [-w*.42,w*.42])for(const z of [-d*.40,d*.40])bolt(x,h*.60,z);
  box(-w*.26,h*.30,d*.455,.18,h*.30,.055,dark);box(-w*.26,h*.30,d*.49,.085,h*.25,.02,0xc3b952);for(let i=0;i<4;i++)box(-w*.26,h*.22+i*.06,d*.51,.12,.009,.012,dark);
  const cy=h*.73,r=d*.22;cyl(-w*.23,cy,0,r,w*.40,blue,'x');for(let i=0;i<12;i++)ring(-w*.41+i*w*.031,cy,0,r,.024,blue);
  flange(0,cy,0,r*.9);cyl(w*.16,cy,0,r*.65,w*.24,steel,'x');box(w*.28,h*.69,0,w*.28,h*.23,d*.46,dark);
  for(const z of [-d*.19,d*.19]){cyl(w*.28,h*.87,z,.058,.13,brass);shaft([w*.28,h*.91,z],[w*.43,h*.77,z],.038,black);}
  cyl(w*.36,h*.78,d*.31,.11,.08,steel,'z');cyl(w*.36,h*.78,d*.36,.085,.014,0xf5ebd7,'z');box(w*.36,h*.81,d*.38,.015,.075,.014,red);
  const fan=new T.Group();fan.position.set(-w*.45,cy,0);g.add(fan);for(let i=0;i<6;i++){const a=i*Math.PI/3,blade=box(0,Math.cos(a)*r*.55,Math.sin(a)*r*.55,.025,r*.5,.035,black,fan);blade.rotation.x=a;}motion.push(clock=>fan.rotation.x=clock*11);
 }else if(type==='gearbox'){
  base();box(0,h*.43,0,w*.81,h*.68,d*.76,blue);for(const x of [-w*.38,w*.38]){box(x,h*.43,0,.055,h*.70,d*.83,dark);cyl(x,h*.43,0,d*.28,.13,steel,'x');flange(x,h*.43,0,d*.25);}
  const axle=new T.Group();axle.position.set(w*.42,h*.43,0);g.add(axle);cyl(w*.05,0,0,d*.13,w*.16,chrome,'x',axle);box(w*.11,d*.10,0,w*.10,.04,.055,dark,axle);motion.push(clock=>axle.rotation.x=clock*2.7);
  for(let i=0;i<8;i++)box(-w*.34+i*w*.095,h*.76,0,.029,.08,d*.70,blue);
  for(const x of [-w*.30,w*.30])bolt(x,h*.83,0);
 }else if(type==='belt-drive'){
  base();box(0,h*.37,-d*.30,w*.95,h*.58,.07,blue);const r=h*.23,y=h*.48;
  for(const x of [-w*.31,w*.31]){const wheelGroup=new T.Group();wheelGroup.position.set(x,y,0);g.add(wheelGroup);wheel(wheelGroup,0,0,0,r);for(let i=0;i<4;i++){const a=i*Math.PI/2,bar=box(Math.cos(a)*r*.52,Math.sin(a)*r*.52,.06,r*.62,.045,.04,dark,wheelGroup);bar.rotation.z=a;}motion.push(clock=>wheelGroup.rotation.z=-clock*5);}
  box(0,y+r,0,w*.62,.048,.12,black);box(0,y-r,0,w*.62,.048,.12,black);for(const x of [-w*.31,w*.31])ring(x,y,0,r+.015,.035,black,'z');
 }else if(type==='linear-slide'){
  base();for(const z of [-d*.30,d*.30]){box(0,h*.28,z,w*.94,.08,.14,steel);for(let i=0;i<11;i++)bolt(-w*.42+i*w*.084,h*.34,z,.025);}
  shaft([-w*.46,h*.36,0],[w*.46,h*.36,0],.035,chrome);for(let i=0;i<28;i++)ring(-w*.44+i*w*.032,h*.36,0,.037,.007,dark);
  const slide=new T.Group();g.add(slide);box(0,h*.49,0,w*.24,h*.23,d*.77,blue,slide);for(const z of [-d*.29,d*.29])box(0,h*.34,z,w*.22,.12,.17,dark,slide);for(const x of [-w*.09,w*.09])for(const z of [-d*.28,d*.28])bolt(x,h*.63,z,.025,slide);
  motion.push(clock=>slide.position.x=Math.sin(clock*1.5)*w*.30);
 }else if(type==='bearing'){
  base();box(0,h*.22,0,w*.8,h*.29,d*.66,blue);cyl(0,h*.57,0,h*.29,w*.42,blue,'x');ring(w*.23,h*.57,0,h*.22,.045,steel);ring(w*.25,h*.57,0,h*.12,.028,chrome);
  for(let i=0;i<10;i++){let a=i*Math.PI/5;add(new T.SphereGeometry(.023,12,8),chrome,w*.25,h*.57+Math.cos(a)*h*.169,Math.sin(a)*h*.169);}
  for(const x of [-w*.35,w*.35])bolt(x,h*.39,0);
 }else if(type==='workbench'){
  for(const x of [-w*.43,w*.43])for(const z of [-d*.41,d*.41]){box(x,h*.46,z,.085,h*.91,.085,blue);box(x,.025,z,.18,.045,.18,steel);bolt(x,.065,z);}
  box(0,h*.89,0,w,.13,d,0x596873);box(0,h*.38,0,w*.91,.07,d*.83,steel);box(-w*.29,h*.63,0,w*.35,h*.39,d*.83,blue);
  for(let i=0;i<3;i++){box(-w*.29,h*.50+i*.12,d*.44,w*.29,.09,.04,steel);box(-w*.29,h*.52+i*.12,d*.48,w*.15,.018,.03,dark);}
  box(w*.27,h*.99,-d*.20,w*.25,.12,d*.30,dark);for(const x of [w*.17,w*.37])box(x,h*1.03,-d*.20,.05,.16,d*.24,steel);
 }else if(type==='lift-table'){
  base(yellow);const top=new T.Group();g.add(top);box(0,.06,0,w*.96,.12,d*.91,steel,top);for(const x of [-w*.43,w*.43])box(x,.12,0,.05,.035,d*.90,yellow,top);
  const arms=[];for(const z of [-d*.35,d*.35])for(const dir of [-1,1]){const arm=box(0,0,z,w*.90,.10,.10,yellow);arms.push({arm,dir,z});}
  const set=t=>{const y=h*(.38+.44*t);top.position.y=y;for(const {arm,dir,z} of arms){arm.position.set(0,y/2+.065,z);const extent=w*.36,dy=y-.10;arm.rotation.z=dir*Math.atan2(dy,2*extent);arm.scale.x=Math.hypot(dy,2*extent)/(w*.90);}};
  set(0);motion.push(clock=>set((Math.sin(clock*1.25-Math.PI/2)+1)/2));
 }
}
