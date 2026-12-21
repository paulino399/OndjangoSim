import {isConstructionModel,buildConstructionModel} from './construction-models.js';
/** Original parametric industrial models; dimensions in metres. */
export function industrialMesh(T,o){
 const g=new T.Group();g.userData={id:o.id,origin:o.origin||o.id,type:o.type};
 const palette={steel:0xb6c1ca,dark:0x283039,blue:0x17659a,black:0x171d24,yellow:0xe1b331,white:0xd9dfe2,card:0xaa7643};
 const mat=(c,metal=.12,rough=.55,opts={})=>new T.MeshStandardMaterial({color:palette[c]??c??0x899aa3,metalness:metal,roughness:rough,...opts});
 const add=(geom,c,x,y,z,metal,rough,parent=g,opts={})=>{const m=new T.Mesh(geom,mat(c,metal,rough,opts));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const b=(w,h,d,x,y,z,c,metal=.35,parent=g)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,metal,.45,parent);
 const cyl=(r,h,x,y,z,c,metal=.5,parent=g,r2=r)=>add(new T.CylinderGeometry(r,r2,h,20),c,x,y,z,metal,.36,parent);
 const bolt=(x,y,z,parent=g)=>cyl(.034,.026,x,y,z,'dark',.75,parent);
 const rod=(a,z,rad,c,parent=g)=>{const v=new T.Vector3(...a),end=new T.Vector3(...z),d=end.clone().sub(v),m=cyl(rad,d.length(),0,0,0,c,.65,parent);m.position.copy(v.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;};
 const foot=(x,z,h)=>{b(.25,.045,.25,x,.025,z,'steel');b(.11,h,.11,x,h/2+.025,z,'dark');bolt(x-.07,.06,z+.07);bolt(x+.07,.06,z-.07);};
 const tower=(x,z,y)=>{cyl(.035,.48,x,y+.24,z,'steel');cyl(.085,.06,x,y+.48,z,'black');let yy=y+.56;for(const col of [0x24ad66,0xe6af37,0xc33c2c]){const m=cyl(.075,.13,x,yy,z,col,.04);m.material.emissive.set(col);m.material.emissiveIntensity=.08;if(yy===y+.56)g.userData.indicator=m;yy+=.135;}cyl(.078,.04,x,yy-.043,z,'black');};
 const carton=(w,h,d,x,y,z,parent=g)=>{b(w,h,d,x,y+h/2,z,'card',0,parent);b(w*.13,.012,d,x,y+h+.006,z,0xd7b17b,0,parent);b(.013,h*.27,d*.32,x+w/2+.007,y+h*.68,z,0xe6dfcb,0,parent);b(w*.27,h*.17,.012,x+w*.22,y+h*.32,z+d/2+.007,0xdcd6c8,0,parent);b(w*.012,.013,d,x,y+h+.014,z,0x765333,0,parent);};
 const motion=[];g.userData.animate=(clock=0,progress=0,on=false,extra={})=>motion.forEach(fn=>fn(clock,progress,on,extra));
 const rotational=(x,y,z,axis='y')=>{const hub=new T.Group();hub.position.set(x,y,z);g.add(hub);motion.push(clock=>hub.rotation[axis]=clock*8);return hub;};
 const actuator=(x,y,z,stroke)=>{const a=new T.Group();a.position.set(x,y,z);g.add(a);motion.push((clock,progress)=>a.position.y=y-stroke*Math.sin(Math.PI*Math.min(1,progress||0)));return a;};
 const grade=(w,h,d,x,y,z,parent=g,detail=true)=>{b(w,.045,d,x,y+.022,z,'blue',.06,parent);for(const xx of [-w*.48,w*.48])b(.035,h*.75,d, x+xx,y+h*.38,z,'blue',.06,parent);for(const zz of [-d*.48,d*.48])b(w,h*.75,.035,x,y+h*.38,z+zz,'blue',.06,parent);for(const xx of [-w*.48,w*.48])for(let i=0;i<4;i++)b(.04,.04,d*.19,x+xx,y+h*.80,z-d*.38+i*d*.25,'steel',.12,parent);
  if(detail){const n=24,m=new T.InstancedMesh(new T.CylinderGeometry(w*.061,w*.062,h*.83,12),mat(0xb77b38,.08,.28),n),cap=new T.InstancedMesh(new T.CylinderGeometry(w*.035,w*.045,.045,10),mat(0xbf3030,.08,.36),n),mx=new T.Matrix4();for(let i=0;i<n;i++){const xx=x+(i%6-2.5)*w*.15,zz=z+(Math.floor(i/6)-1.5)*d*.215;m.setMatrixAt(i,mx.makeTranslation(xx,y+h*.44,zz));cap.setMatrixAt(i,mx.makeTranslation(xx,y+h*.86,zz));}m.castShadow=true;cap.castShadow=true;parent.add(m,cap);}else b(w*.83,h*.7,d*.83,x,y+h*.39,z,0x966331,.05,parent);};
 const {width:w,depth:d,height:h}=o;
 if(isConstructionModel(o.type)){buildConstructionModel(T,g,o,motion);}else if(o.type==='conveyor'){
  const y=h-.09;
  for(const z of [-d*.47,d*.47]){b(w,.15,.085,0,y,z,'steel');b(w,.04,.11,0,y+.082,z,'dark');b(w,.05,.1,0,y-.12,z,'steel');}
  const n=Math.max(2,Math.ceil(w/.145)),rolls=new T.InstancedMesh(new T.CylinderGeometry(.056,.056,d*.9,16),mat('steel',.83,.32),n),axles=new T.InstancedMesh(new T.CylinderGeometry(.029,.029,.048,12),mat('black',.5,.4),n*2),stripes=new T.InstancedMesh(new T.BoxGeometry(.012,.009,d*.83),mat(0x687983,.55,.42),n),mx=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1),euler=new T.Euler();rolls.castShadow=rolls.receiveShadow=true;axles.castShadow=true;g.add(rolls,axles,stripes);
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;rolls.setMatrixAt(i,mx.compose(v.set(x,h+.025,0),q.setFromEuler(euler.set(Math.PI/2,0,0)),scale));for(const [j,z] of [-d*.466,d*.466].entries())axles.setMatrixAt(i*2+j,mx.compose(v.set(x,h+.025,z),q,scale));}
  const moveRolls=clock=>{const a=clock*17;for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;stripes.setMatrixAt(i,mx.compose(v.set(x+Math.sin(a)*.052,h+.025+Math.cos(a)*.052,0),q.setFromEuler(euler.set(0,0,-a)),scale));}stripes.instanceMatrix.needsUpdate=true;};motion.push(moveRolls);moveRolls(0);
  for(let i=0;i<Math.max(2,Math.ceil(w/1.5));i++){const x=-w/2+.18+i*(w-.36)/Math.max(1,Math.ceil(w/1.5)-1);for(const z of [-d*.37,d*.37])foot(x,z,Math.max(.06,h-.13));b(.09,.06,d*.88,x,h*.45,0,'steel');}
  b(.37,.27,.25,-w*.35,Math.max(.12,h-.23),d*.58,'blue');for(let i=0;i<6;i++)b(.038,.29,.26,-w*.35-.14+i*.055,Math.max(.12,h-.23),d*.58,'dark');cyl(.09,.19,-w*.35,h-.16,d*.57,'steel');
 }else if(o.type==='crate'){if(o.grade)grade(w,h,d,0,0,0);else carton(w,h,d,0,0,0);}
 else if(o.type==='bottle'){
  const r=w*.46,pts=[[0,0],[r*.89,0],[r,.035*h],[r,h*.66],[r*.85,h*.72],[r*.45,h*.83],[r*.38,h*.88],[r*.38,h*.97],[r*.46,h*.98],[r*.46,h],[r*.30,h]].map(([x,y])=>new T.Vector2(x,y));
  const glass=add(new T.LatheGeometry(pts,30),0x92c9d6,0,0,0,.05,.12,g,{transparent:true,opacity:.35,depthWrite:false});glass.castShadow=false;const liquid=cyl(r*.89,h*.64,0,h*.32,0,0xc17b27,.03);liquid.visible=false;const label=cyl(r*1.012,h*.23,0,h*.42,0,0xb52c34,.04);label.visible=false;const cap=cyl(r*.48,h*.055,0,h*.985,0,0xbd262f,.15);cap.visible=false;g.userData.bottleState=p=>{const f=p.filler?1:p.fillFraction||0;liquid.visible=f>0;liquid.scale.y=Math.max(.001,f);liquid.position.y=h*.32*f;liquid.material.color.set([0xc17b27,0xd58432,0x743c26][p.recipe||0]);label.material.color.set([0xb52c34,0x1c897b,0x344c9e][p.recipe||0]);label.visible=!!p.labeler;cap.visible=!!p.capper;};
 }else if(o.type==='bottle-source'){
  for(const x of [-w*.40,w*.40])for(const z of [-d*.40,d*.40])foot(x,z,h*.42);
  b(w,.095,d,0,.83,0,'steel');const table=rotational(0,.92,0);cyl(w*.41,.12,0,0,0,'steel',.8,table);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(.08,.38,Math.cos(a)*w*.28,.23,Math.sin(a)*d*.28,0x8db8c8,.06,table);}for(const z of [-d*.43,d*.43])b(w,.17,.08,0,1.14,z,'blue');tower(w*.31,-d*.29,h*.7);
 }else if(['washer','inspector','filler','capper','labeler','packer'].includes(o.type)){
  for(const x of [-w*.46,w*.46])for(const z of [-d*.46,d*.46]){foot(x,z,h*.91);b(.075,h,.075,x,h/2,z,'blue');}
  for(const y of [h-.05,.82]){for(const z of [-d*.46,d*.46])b(w,.085,.075,0,y,z,'blue');for(const x of [-w*.46,w*.46])b(.075,.085,d,x,y,0,'blue');}
  b(w*.88,.14,d*.82,0,h-.19,0,'steel');for(const z of [-d*.46,d*.46]){const shield=add(new T.BoxGeometry(w*.83,h*.50,.018),0x77bad0,0,h*.62,z,0,.18,g,{transparent:true,opacity:.15,depthWrite:false});shield.castShadow=false;}
  if(o.type==='washer'){b(w*.68,.55,d*.78,0,.37,0,'steel',.72);b(w*.57,.30,.045,0,.40,d*.40,'white',.45);for(let i=0;i<6;i++)b(.022,.19,.015,-w*.23+i*w*.092,.40,d*.43,'dark');rod([-w*.40,.55,-d*.43],[-w*.40,h-.28,-d*.43],.065,'steel');}if(o.type==='washer')for(let i=0;i<5;i++){rod([-.5+i*.25,h-.32,-d*.3],[-.5+i*.25,h*.58,0],.035,'steel');cyl(.06,.08,-.5+i*.25,h*.58,0,0x67bdce,.3);}
  if(o.type==='inspector'){b(w*.55,.39,d*.34,0,h-.08,0,'dark');for(let i=0;i<5;i++)b(w*.40,.022,.021,0,h-.18+i*.06,d*.18,'steel');for(const z of [-d*.28,d*.28]){b(.35,.25,.24,0,h*.64,z,'dark');cyl(.09,.08,0,h*.64,z-Math.sign(z)*.13,0x28bfc4,.05).rotation.x=Math.PI/2;}b(w*.70,.06,d*.64,0,h*.76,0,0xb1cdcf);}
  if(o.type==='filler'){cyl(w*.32,.37,0,h+.08,0,'steel',.82);cyl(w*.26,.08,0,h+.29,0,'steel',.64);rod([w*.33,h+.04,0],[w*.48,h-.55,0],.062,'steel');cyl(w*.31,.44,0,h-.52,0,'steel',.85);for(let i=0;i<5;i++){const x=(i-2)*w*.14;rod([x,h-.51,0],[x,1.31,0],.045,'steel');cyl(.059,.12,x,1.36,0,0x249589,.3);}}
  if(o.type==='capper'){cyl(w*.29,.19,-w*.11,h+.05,0,'steel',.68);for(let j=0;j<12;j++){let a=j*Math.PI/6;cyl(.035,.045,-w*.11+Math.cos(a)*w*.22,h+.17,Math.sin(a)*w*.22,0xc84537,.1);}rod([w*.18,h+.08,0],[w*.34,h-.34,0],.03,'steel');cyl(w*.22,.24,0,h-.45,0,'steel');rod([0,h-.4,0],[0,1.35,0],.11,'dark');cyl(.19,.12,0,1.4,0,'steel');}
  if(o.type==='labeler'){for(const x of [-w*.31,w*.31]){const roll=cyl(.24,.17,x,h-.18,d*.50,0xe4ddca,.08);roll.rotation.x=Math.PI/2;const core=cyl(.085,.20,x,h-.18,d*.52,'steel');core.rotation.x=Math.PI/2;}for(const x of [-w*.29,w*.29]){cyl(.19,.28,x,1.28,d*.24,0xc5c9ca,.15);cyl(.065,.35,x,1.28,d*.24,'dark');}rod([-w*.3,1.3,d*.24],[w*.3,1.3,d*.24],.035,'steel');}
  if(o.type==='packer'){b(w*.70,.13,d*.68,0,h+.08,0,'blue');for(let i=0;i<4;i++){b(w*.13,.09,d*.62,-w*.24+i*w*.16,h+.18,0,'steel');}b(w*.57,.13,d*.55,0,h*.65,0,'steel');for(const x of [-.35,.35])rod([x,h-.24,0],[x,h*.62,0],.055,'steel');const crateG=new T.Group();g.add(crateG);crateG.position.set(0,.82,0);b(w*.58,.07,d*.58,0,.03,0,'blue',.1,crateG);for(const x of [-w*.28,w*.28])b(.045,.23,d*.58,x,.14,0,'blue',.1,crateG);for(const z of [-d*.28,d*.28])b(w*.58,.23,.045,0,.14,z,'blue',.1,crateG);const bottles=[];for(let i=0;i<24;i++){let x=(i%6-2.5)*w*.085,z=(Math.floor(i/6)-1.5)*d*.12;const m=cyl(.067,.23,x,.16,z,0xb57a36,.03,crateG);m.visible=false;bottles.push(m);}g.userData.setGrade=n=>bottles.forEach((m,i)=>m.visible=i<n);}
  if(o.type==='washer'){const spray=new T.Group();g.add(spray);for(let i=0;i<5;i++){const x=(i-2)*w*.125;const m=add(new T.CylinderGeometry(.012,.042,.46,8),0x6dd6ee,x,1.48,0,.05,.2,spray,{transparent:true,opacity:.48,depthWrite:false,emissive:0x154c66,emissiveIntensity:.3});m.castShadow=false;}motion.push((clock,p,on)=>{spray.visible=on&&p>0&&p<1;spray.scale.y=.8+.2*Math.sin(clock*20);});}
  if(o.type==='inspector'){const beam=add(new T.BoxGeometry(w*.65,.018,d*.48),0x38bfee,0,1.25,0,.02,.2,g,{transparent:true,opacity:.26,depthWrite:false,emissive:0x1f9abc,emissiveIntensity:.8});beam.castShadow=false;motion.push((clock,p,on)=>{beam.visible=on&&p>0&&p<1;beam.position.y=1+.64*p;});}
  if(o.type==='filler'||o.type==='capper'){const head=actuator(0,1.72,0,.27);cyl(o.type==='capper'?.14:.066,.32,0,.16,0,'steel',.85,head);cyl(.075,.12,0,0,0,0x288e8a,.25,head);const jet=add(new T.CylinderGeometry(.026,.026,.29,12),0xd59840,0,-.17,0,.04,.3,head,{transparent:true,opacity:.72});jet.castShadow=false;motion.push((clock,p,on)=>{jet.visible=o.type==='filler'&&on&&p>0&&p<1;});}
  if(o.type==='labeler'){for(const x of [-w*.29,w*.29]){const z=d*.24,roll=rotational(x,1.28,z);cyl(.19,.035,0,.17,0,'white',.1,roll);b(.21,.02,.04,.03,.19,0,0x1e4f78,.2,roll);}}
  if(o.type==='packer'){const slide=actuator(0,h*.66,0,.55);b(w*.52,.085,d*.53,0,0,0,'steel',.8,slide);for(const x of [-w*.17,w*.17])for(const z of [-d*.17,d*.17])cyl(.055,.20,x,-.11,z,0x43888c,.3,slide);}
  tower(w*.32,-d*.34,h);b(.28,.29,.12,w*.37,h*.57,d*.46,'dark');b(.22,.19,.015,w*.37,h*.57,d*.46+.067,0x3e9e9a,0);
 }else if(o.type==='tank'){
  const r=Math.min(w,d)*.46,hh=h*.76,base=h*.15;
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;foot(Math.cos(a)*r*.78,Math.sin(a)*r*.78,base);}
  const opaque=add(new T.CylinderGeometry(r*1.001,r*1.001,hh,64,1,true,Math.PI*.62,Math.PI*1.15),0xb2bec4,0,base+hh*.5,0,.84,.30,g,{side:T.DoubleSide});const shell=add(new T.CylinderGeometry(r,r,hh,48,1,true,Math.PI*1.77,Math.PI*.85),0xa7bec5,0,base+hh*.5,0,.55,.31,g,{transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false});shell.castShadow=false;
  cyl(r,.07,0,base,0,'steel');cyl(r,.07,0,base+hh,0,'steel');for(const y of [base+.05,base+hh*.5,base+hh-.06]){const ring=add(new T.TorusGeometry(r,.025,10,48),'steel',0,y,0,.7);ring.rotation.x=Math.PI/2;}
  cyl(r*.28,.14,0,base+hh+.1,0,'steel');for(const x of [-r*.83,r*.83])rod([x,base+.06,r*.28],[x,base+hh,r*.28],.022,'steel');
  const fluid=cyl(r*.94,1,0,base+.001,0,{water:0x399dd0,syrup:0x936234,beverage:0xe9a33d,diesel:0xc2a147,waste:0x76523b}[o.fluid]||0xc18a30,.1);g.userData.setLevel=ratio=>{const amount=Math.max(.001,Math.min(1,ratio))*hh*.93;fluid.scale.y=amount;fluid.position.y=base+amount*.5;};
  g.userData.setLevel((o.initialLevel||0)/(o.capacity||1000));const ladderX=r*.65,ladderZ=r*.91;for(const x of [ladderX-.16,ladderX+.16])rod([x,.07,ladderZ],[x,h+.03,ladderZ],.023,'steel');for(let y=.22;y<h;y+=.30)rod([ladderX-.16,y,ladderZ],[ladderX+.16,y,ladderZ],.019,'steel');cyl(.105,.12,0,base+hh+.24,0,'steel');rod([r,base+.13,0],[r+.18,base+.13,0],.085,'steel');
 }else if(o.type==='centrifuge'){
  b(w,.09,d,0,.06,0,'blue');for(const x of [-w*.40,w*.40])for(const z of [-d*.37,d*.37])foot(x,z,h*.23);
  const r=Math.min(w,d)*.38;cyl(r,h*.47,-w*.16,h*.56,0,'steel',.8);cyl(r*.89,.13,-w*.16,h*.85,0,'steel',.8);cyl(r*.48,.18,-w*.16,h*.94,0,'dark',.4);for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(-w*.16+Math.cos(a)*r*.85,h*.92,Math.sin(a)*r*.85);}
  rod([-w*.16,h,0],[-w*.16,h+.25,0],.065,'steel');rod([w*.05,h*.6,0],[w*.48,h*.6,0],.09,'steel');
  b(w*.36,h*.40,d*.72,w*.29,h*.31,0,'blue');for(let i=0;i<5;i++)b(.022,h*.27,d*.74,w*.13+i*w*.06,h*.30,0,'dark');g.userData.indicator=cyl(.045,.04,w*.28,h*.54,0,0x2cab78,.1);const rotor=rotational(-w*.16,h*.96,0);cyl(r*.57,.10,0,0,0,'steel',.85,rotor);for(let i=0;i<6;i++){const a=i*Math.PI/3;b(r*.45,.055,.095,Math.cos(a)*r*.26,.08,Math.sin(a)*r*.26,0x27879c,.45,rotor).rotation.y=-a;}
 }else if(o.type==='compressor'){
  const r=Math.min(d*.43,h*.33),len=w*.76,y=r+.12,a=cyl(r,len,0,y,0,'blue',.35);a.rotation.z=Math.PI/2;for(const x of [-len/2,len/2]){const m=add(new T.SphereGeometry(r,28,16),'blue',x,y,0,.35,.45);m.scale.x=.55;}
  for(const x of [-w*.46,w*.46]){foot(x,0,.12);b(.21,.08,d*.65,x,.06,0,'dark');}
  const yy=y+r+.13,b1=cyl(r*.46,w*.35,-w*.19,yy,0,'dark');b1.rotation.z=Math.PI/2;for(let i=0;i<6;i++)b(.025,.25,.25,-w*.34+i*w*.055,yy,0,'steel');for(const x of [w*.08,w*.24]){b(.15,.23,.17,x,yy+.10,0,'steel');for(let i=0;i<4;i++)b(.20,.025,.22,x,yy+.025+i*.05,0,'dark');}
  rod([w*.24,yy+.21,0],[w*.40,yy-.1,0],.045,'steel');cyl(.075,.035,w*.40,yy+.03,0,'steel');g.userData.indicator=cyl(.040,.034,-w*.32,yy+.16,0,0x2cb776,.05);const fly=rotational(-w*.37,yy,0,'x');for(let i=0;i<5;i++){const a=i*Math.PI*2/5;b(.035,.18,.035,0,Math.sin(a)*.07,Math.cos(a)*.07,'steel',.7,fly).rotation.x=a;}
 }else if(o.type==='motor'){
  const r=Math.min(d*.34,h*.32),y=r+.12; b(w*.78,.10,d*.83,0,.06,0,'blue');const m=cyl(r,w*.57,-w*.08,y,0,'blue',.38);m.rotation.z=Math.PI/2;for(let i=0;i<14;i++){const a=i*Math.PI*2/14;b(w*.53,.06,.08,-w*.08,y+Math.cos(a)*r,Math.sin(a)*r,'blue',.45).rotation.x=a;}for(const x of [-w*.38,w*.22]){const a=cyl(r*1.10,.09,x,y,0,'steel',.65);a.rotation.z=Math.PI/2;}const shaft=cyl(r*.26,w*.27,w*.37,y,0,'steel',.88);shaft.rotation.z=Math.PI/2;b(w*.27,.15,d*.36,-w*.10,y+r+.05,0,'blue');g.userData.indicator=cyl(.04,.04,-w*.10,y+r+.15,0,0x31ad75,.05);const shaftHub=rotational(w*.38,y,0,'x');b(w*.20,.025,.05,0,r*.26,0,'yellow',.6,shaftHub);
 }else if(o.type==='pump'){
  b(w,.09,d,0,.06,0,'blue');const rh=Math.min(d*.34,h*.3),y=h*.49;const m=cyl(rh,w*.56,-w*.16,y,0,'blue',.4);m.rotation.z=Math.PI/2;for(let i=0;i<10;i++){let x=-w*.4+i*w*.046;const rib=cyl(rh*1.08,.025,x,y,0,'dark',.3);rib.rotation.z=Math.PI/2;}const a=cyl(rh*1.28,w*.24,w*.29,y,0,'steel',.75);a.rotation.z=Math.PI/2;rod([w*.28,y,0],[w*.28,h,0],rh*.36,'steel');rod([w*.38,y,0],[w*.55,y,0],rh*.38,'steel');b(w*.23,.13,d*.40,-w*.17,y+rh,0,'dark');g.userData.indicator=cyl(.045,.04,-w*.17,y+rh+.09,0,0x31a77a,.04);const fan=rotational(-w*.45,y,0,'x');for(let i=0;i<6;i++){const a=i*Math.PI/3;b(.04,rh*.70,.04,0,Math.sin(a)*rh*.44,Math.cos(a)*rh*.44,'steel',.65,fan).rotation.x=a;}
 }else if(o.type==='valve'||o.type==='pipe'){
  const y=h*.40;rod([-w/2,y,0],[w/2,y,0],Math.min(d*.25,.13),'steel');for(const x of [-w*.37,w*.37]){const a=cyl(d*.36,.055,x,y,0,'steel');a.rotation.z=Math.PI/2;}if(o.type==='valve'){cyl(d*.31,.27,0,y,0,'steel');rod([0,y,0],[0,h*.75,0],.055,'steel');b(w*.55,h*.29,d*.65,0,h*.82,0,'blue');g.userData.indicator=cyl(.05,.035,0,h,0,0x28bf7f,.1);const lever=new T.Group();lever.position.set(0,h+.025,0);g.add(lever);b(w*.38,.055,.08,0,0,0,'yellow',.3,lever);motion.push((clock,p,on)=>lever.rotation.y=on?Math.PI/2:0);}
 }else if(o.type==='hmi-terminal'){
  b(w*.67,.12,d,0,.06,0,'dark');rod([0,.1,0],[0,h*.71,0],.08,'steel');b(w,h*.42,.14,0,h*.78,0,'dark');b(w*.86,h*.31,.025,0,h*.80,.083,0x163c45,.06);for(let i=0;i<4;i++)b(w*.60,.022,.012,0,h*.70+i*.075,.101,0x47bfba,.0);for(let i=0;i<3;i++){const a=cyl(.042,.035,-w*.22+i*w*.22,h*.61,.088,i===0?0x25b777:i===1?0xc52c33:0xd9ac29);a.rotation.x=Math.PI/2;}
 }
 else if(o.type==='mixer'){
  const r=Math.min(w,d)*.45;for(const x of [-w*.36,w*.36])for(const z of [-d*.36,d*.36])foot(x,z,h*.22);
  const tank=add(new T.CylinderGeometry(r,r,h*.61,36,1,true),0xb9cbd0,0,h*.48,0,.65,.25,g,{transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});tank.castShadow=false;cyl(r,.08,0,h*.18,0,'steel');cyl(r,.10,0,h*.79,0,'steel');cyl(r*.27,h*.17,0,h*.90,0,'blue');const agitator=rotational(0,h*.50,0);rod([0,-h*.28,0],[0,h*.30,0],.035,'steel',agitator);for(const y of [-h*.20,0,h*.14]){b(r*1.35,.055,.13,0,y,0,'steel',.75,agitator);b(.13,.055,r*1.35,0,y,0,'steel',.75,agitator);}cyl(r*.85,h*.30,0,h*.35,0,0xb38a32,.05,g);tower(w*.33,d*.26,h*.83);
 }else if(o.type==='filter'){
  b(w,.09,d,0,.05,0,'blue');for(const x of [-w*.42,w*.42])for(const z of [-d*.4,d*.4]){foot(x,z,h*.10);b(.08,h*.86,.08,x,h*.49,z,'steel');}
  const vessels=[];for(const x of [-w*.26,0,w*.26]){const rr=Math.min(w*.11,d*.21);cyl(rr,h*.65,x,h*.48,0,'steel',.83);cyl(rr*1.08,.085,x,h*.16,0,'steel');cyl(rr*1.08,.085,x,h*.81,0,'steel');for(const yy of [h*.22,h*.76]){let ring=add(new T.TorusGeometry(rr,.022,10,40),'dark',x,yy,0,.65);ring.rotation.x=Math.PI/2;}for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(x+Math.sin(a)*rr*.87,h*.865,Math.cos(a)*rr*.87);}rod([x,h*.86,0],[x,h*.98,0],.065,'steel');rod([x,h*.14,0],[x,h*.08,0],.055,'steel');b(rr*.36,h*.34,.02,x,h*.48,rr+.014,0x263e47,.16);const line=b(rr*.17,h*.21,.025,x,h*.42,rr+.03,0x3c9dc1,.08);vessels.push(line);}
  rod([-w*.43,h*.97,0],[w*.43,h*.97,0],.065,'steel');rod([-w*.43,h*.11,0],[w*.43,h*.11,0],.055,'steel');b(.34,.44,.17,w*.4,h*.58,d*.43,'dark');b(.26,.26,.02,w*.4,h*.64,d*.43+.095,0x286875,.02);tower(w*.39,-d*.38,h*.88);motion.push((clock,p,on)=>vessels.forEach((v,i)=>{v.scale.y=on?.8+.15*Math.sin(clock*4+i):.12;v.material.emissive.setHex(on?0x1f6680:0);}));
 }else if(o.type==='heat-exchanger'){
  b(w,.12,d,0,.06,0,'blue');for(const x of [-w*.43,w*.43])for(const z of [-d*.39,d*.39])foot(x,z,h*.18);
  for(let i=0;i<26;i++){const x=-w*.36+i*w*.0288;b(w*.024,h*.64,d*.74,x,h*.52,0,i%2?'steel':0x7d8f96,.82);}
  for(const x of [-w*.41,w*.41]){b(w*.12,h*.78,d*.88,x,h*.51,0,'blue');for(const y of [h*.30,h*.69])for(const z of [-d*.27,d*.27]){rod([x-w*.079,y,z],[x+w*.079,y,z],.05,'steel');const flange=cyl(.11,.07,x+Math.sign(x)*w*.12,y,z,'steel');flange.rotation.z=Math.PI/2;}}
  for(const y of [h*.17,h*.86])for(const z of [-d*.35,d*.35])rod([-w*.48,y,z],[w*.48,y,z],.034,'steel');
 }else if(o.type==='transformer'){
  b(w,.13,d,0,.07,0,'dark');b(w*.70,h*.60,d*.67,0,h*.37,0,'steel',.4);b(w*.78,.10,d*.73,0,h*.69,0,'dark');
  for(const z of [-d*.40,d*.40])for(let i=0;i<14;i++){b(w*.024,h*.49,d*.16,-w*.31+i*w*.048,h*.37,z,'steel',.45);}
  for(const i of [-1,0,1]){const x=i*w*.22;cyl(.07,h*.25,x,h*.82,0,'steel');for(let j=0;j<7;j++)cyl(.14,.032,x,h*.75+j*h*.026,0,0x7e552d,.12);cyl(.074,.05,x,h*.99,0,'steel');}
  b(w*.24,.34,.17,w*.23,h*.43,d*.48,'dark');b(w*.19,.22,.025,w*.23,h*.43,d*.57,0xe7d36b,.02);
 }else if(o.type==='forklift'){
  b(w*.66,h*.27,d*.91,-w*.06,h*.25,0,'yellow',.25);const mast=new T.Group();mast.position.set(w*.30,.15,0);g.add(mast);
  for(const z of [-d*.29,d*.29]){b(.10,h*.80,.10,0,h*.44,z,'dark',.65,mast);b(.06,h*.72,.06,.12,h*.44,z,'steel',.75,mast);b(.08,.09,.08,.23,h*.43,z,'steel',.8,mast);}
  for(const y of [h*.1,h*.83])b(.12,.10,d*.74,0,y,0,'dark',.45,mast);
  const carriage=new T.Group();carriage.position.y=.26;mast.add(carriage);b(.10,.31,d*.74,.13,.15,0,'steel',.72,carriage);for(const z of [-d*.29,d*.29]){b(w*.40,.065,.12,w*.23,.02,z,'dark',.8,carriage);b(.10,.27,.12,.19,.12,z,'steel',.7,carriage);}
  const cargo=new T.Group();cargo.position.set(w*.24,.095,0);carriage.add(cargo);b(w*.35,.055,d*.76,0,.025,0,'card');for(let i=0;i<4;i++)carton(w*.16,.31,d*.32,(i%2-.5)*w*.17,.09,(Math.floor(i/2)-.5)*d*.35,cargo);cargo.visible=false;g.userData.setCargo=on=>cargo.visible=on;
  b(w*.19,.14,d*.31,-w*.14,h*.43,0,'dark');b(.13,h*.20,d*.31,-w*.24,h*.51,0,'dark');for(const x of [-w*.31,w*.18])for(const z of [-d*.42,d*.42])b(.06,h*.56,.06,x,h*.68,z,'dark');b(w*.55,.08,d*.96,-w*.07,h*.97,0,'dark');for(const x of [-w*.32,w*.24])for(const z of [-d*.46,d*.46]){const wheel=cyl(h*.145,.22,x,h*.16,z,'black',.1);wheel.rotation.x=Math.PI/2;const hub=cyl(h*.075,.23,x,h*.16,z,'steel');hub.rotation.x=Math.PI/2;}
  b(.19,.12,.25,-w*.30,h*.39,d*.46,0xaab3b4,.2);tower(-w*.26,d*.34,h*.96);motion.push((clock,p,on,extra)=>{carriage.position.y=.25+(extra.carrying?.18:0)+.025*Math.sin(clock*2);});
 }else if(o.type==='agv'){
  b(w,h*.46,d,0,h*.35,0,'yellow',.22);b(w*.90,.065,d*.92,0,h*.64,0,'dark');b(w*.63,.10,d*.75,0,h*.78,0,'steel');for(const x of [-w*.37,w*.37])for(const z of [-d*.49,d*.49]){const wheel=cyl(h*.22,.12,x,h*.23,z,'black',.15);wheel.rotation.x=Math.PI/2;const hub=cyl(h*.10,.13,x,h*.23,z,'steel');hub.rotation.x=Math.PI/2;motion.push((clock,p,on,extra)=>{if(extra.moving){wheel.rotation.y=clock*10;hub.rotation.y=clock*10;}});}b(.10,.10,d*.83,w*.50,h*.42,0,0x293d49);for(const z of [-d*.33,d*.33])b(.035,.055,.13,w*.53,h*.42,z,0x85e6e2);tower(-w*.34,-d*.30,h*.69);
  const load=new T.Group();load.position.y=h*.85;g.add(load);for(let i=0;i<12;i++)grade(.55,.48,.52,(i%2-.5)*.57,Math.floor(i/4)*.48,(Math.floor(i/2)%2-.5)*.54,load,false);load.visible=false;g.userData.setCargo=on=>load.visible=on;
 }else if(o.type==='truck'){
  const bed=b(w*.95,.18,d*.91,0,.67,0,'dark');for(const x of [-w*.34,-w*.08,w*.34])for(const z of [-d*.45,d*.45]){const wheel=cyl(d*.17,.25,x,.43,z,'black',.1);wheel.rotation.x=Math.PI/2;cyl(d*.095,.27,x,.43,z,'steel').rotation.x=Math.PI/2;}
  b(w*.24,h*.65,d*.90,w*.35,h*.48,0,0x345f79,.2);b(.065,h*.24,d*.82,w*.478,h*.67,0,0x193e55,.1);for(const z of [-d*.46,d*.46]){b(w*.17,h*.21,.025,w*.36,h*.64,z,0x224859,.15);b(.06,.18,.06,w*.30,h*.55,z,'steel');}
  const cargo=new T.Group();g.add(cargo);b(w*.61,h*.67,d*.88,-w*.16,h*.55,0,0xd4d8d8,.45);b(.045,h*.55,d*.78,-w*.47,h*.55,0,'steel',.45);for(const z of [-d*.45,d*.45])for(let i=0;i<14;i++)b(.025,h*.61,.018,-w*.45+i*w*.043,h*.57,z,0x8fa0a7,.5);for(const z of [-d*.37,d*.37]){b(.10,.10,.23,w*.51,.65,z,0xe6eac0,0);b(.10,.10,.18,-w*.51,.65,z,0xd65343,0);}
  g.userData.setCargo=on=>{cargo.visible=on;};for(let i=0;i<12;i++)grade(.55,.49,.52,-w*.2+(i%2-.5)*.56,Math.floor(i/4)*.50+.78,(Math.floor(i/2)%2-.5)*.54,cargo,false);cargo.visible=false;
 }else if(o.type==='dock'){
  b(w,h,d,0,h/2,0,0x74828a,.05);b(w,.06,d,0,h,0,'steel');for(const z of [-d*.47,d*.47])b(w,.12,.07,0,h+.04,z,'yellow');for(let i=0;i<6;i++)b(.04,h*.58,d*.92,-w*.46+i*w*.17,h*.35,0,'dark');for(const z of [-d*.32,d*.32])b(.15,.55,.25,w*.51,h*.60,z,'black');
 }
 else if(o.type==='source'){for(const z of [-d*.42,d*.42])b(w,.12,.08,0,h*.36,z,'blue');for(const x of [-w*.42,w*.42])for(const z of [-d*.42,d*.42])foot(x,z,h*.43);}
 else if(o.type==='sensor'){
  for(const z of [-d*.49,d*.49]){b(.055,.92,.055,0,.46,z,'steel');b(.16,.12,.17,0,.82,z,'dark');b(.10,.055,.021,0,.82,z-Math.sign(z)*.095,0xf2423d,0);b(.21,.045,.21,0,.025,z,'steel');}
  const m=add(new T.BoxGeometry(w,.007,d),0x6da6e8,0,.008,0,0,.9,g,{opacity:.12,transparent:true,depthWrite:false});m.castShadow=false;g.userData.indicator=m;
 }else if(o.type==='fence'){
  for(const z of [-d/2,d/2]){b(.09,h,.09,0,h/2,z,'yellow');b(.23,.043,.23,0,.025,z,'steel');b(.12,.06,.12,0,h,z,'black');}
  for(const y of [.15,h-.08])b(.065,.065,d,0,y,0,'dark');
  // Wire mesh in a single line-segment geometry, not an opaque panel.
  const xyz=[];for(let i=0;i<=Math.ceil(d/.085);i++){const z=-d/2+i*d/Math.ceil(d/.085);xyz.push(0,.15,z,0,h-.08,z);}for(let y=.15;y<h;y+=.085)xyz.push(0,y,-d/2,0,y,d/2);
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:0x343d43,transparent:true,opacity:.85})));
 }else if(o.type==='rack'){
  for(const x of [-w*.48,0,w*.48])for(const z of [-d*.45,d*.45]){b(.075,h,.075,x,h/2,z,'blue');b(.19,.035,.19,x,.02,z,'steel');}
  for(const y of [.22,h*.37,h*.7]){b(w,.07,d,0,y,0,'steel');for(const z of [-d*.45,d*.45])b(w,.11,.08,0,y-.06,z,0xd18d35,.3);const count=o.virtualStock?0:Math.max(2,Math.floor(w/.72));for(let i=0;i<count;i++){const x=-w/2+(i+.5)*w/count,hh=Math.min(.59,h*.27);carton(w/count*.82,hh,d*.8,x,y+.04,0);if((i+Math.round(y))%3===0)carton(w/count*.78,hh*.63,d*.76,x,y+.04+hh,0);}}if(o.virtualStock){const stock=[];for(let i=0;i<12;i++){const p=new T.Group();p.position.set(-w*.375+(i%4)*w*.25,.27+Math.floor(i/4)*h*.33,0);b(w*.19,.07,d*.76,0,.04,0,'card',.03,p);for(let j=0;j<12;j++)grade(w*.085,.31,d*.31,(j%2-.5)*w*.095,.08+Math.floor(j/4)*.31,(Math.floor(j/2)%2-.5)*d*.34,p,false);g.add(p);p.visible=false;stock.push(p);}g.userData.setStock=n=>stock.forEach((v,i)=>v.visible=i<n);}
 }
 else if(o.type==='cabinet'){
  b(w,h-.14,d,0,h/2+.07,0,'white');b(w*.94,h*.9,.035,0,h/2+.04,d/2+.01,0xadb8ba);b(w*.72,h*.33,.054,0,h*.73,d/2+.035,'black');b(w*.61,h*.25,.014,0,h*.73,d/2+.067,0x233d47);for(let i=0;i<3;i++){b(w*.42,.015,.006,0,h*.69+i*.09,d/2+.075,0x58a9ae,0);}
  for(const [x,c] of [[-.20,0x42ba74],[0,0xc52c33],[.20,0xd8b641]]){const m=cyl(.05,.035,x,h*.44,d/2+.08,c,.05);m.rotation.x=Math.PI/2;}b(.035,.24,.055,w*.4,h*.31,d/2+.04,'dark');for(let i=0;i<6;i++)b(w*.62,.018,.02,0,.35+i*.035,d/2+.035,'dark');tower(0,0,h);
 }else if(o.type==='gantry'){
  for(const x of [-w*.47,w*.47])for(const z of [-d*.47,d*.47]){b(.09,h,.09,x,h/2,z,'blue');b(.22,.04,.22,x,.025,z,'steel');}
  for(const y of [h-.07,h*.45]){for(const z of [-d*.47,d*.47])b(w,.08,.08,0,y,z,'blue');for(const x of [-w*.47,w*.47])b(.08,.08,d,x,y,0,'blue');}
  b(w*.78,.13,d*.7,0,h-.19,0,'steel');b(.34,.28,.36,0,h-.35,0,'dark');b(.26,.06,.25,0,h-.52,0,0xe9b83b,0);
  for(const z of [-d*.47,d*.47]){const shield=add(new T.BoxGeometry(w*.83,h*.42,.015),0x6a9cb4,0,h*.72,z,0,.24,g,{transparent:true,opacity:.10,depthWrite:false});shield.castShadow=false;for(const x of [-w*.36,w*.36])b(.018,h*.45,.022,x,h*.72,z,'steel');}
  for(const x of [-w*.31,w*.31]){rod([x,h-.24,-d*.4],[x,h*.54,-d*.4],.035,'dark');b(.17,.14,.12,x,h*.55,-d*.4,0x253241);b(.04,.04,.025,x,h*.55,-d*.4-.067,0x4ed9a2,0);}
  b(.22,.27,.12,w*.42,h*.55,d*.47,'dark');b(.16,.18,.015,w*.42,h*.56,d*.47+.067,0x657d8b,0);
  tower(w*.37,-d*.37,h);
 }else if(o.type==='pallet'||o.type==='sink'){
  const lift=Math.max(0,h-.18);for(const x of [-w*.36,0,w*.36])b(.14,.11,d,x,lift+.055,0,'card');for(let i=0;i<5;i++)b(w,.055,d*.17,0,lift+.14,-d*.4+i*d*.2,0xba915b,0);
  g.userData.stack=new T.Group();g.add(g.userData.stack);g.userData.setStack=n=>{if(g.userData.lastStack===n)return;g.userData.lastStack=n;for(const item of [...g.userData.stack.children]){item.geometry.dispose();item.material.dispose();g.userData.stack.remove(item);}for(let i=0;i<n;i++){const x=(i%2-.5)*.7,y=lift+.18+Math.floor(i/4)*.65,z=(Math.floor(i/2)%2-.5)*.7;if(o.gradePallet)grade(.65,.65,.65,x,y,z,g.userData.stack,false);else carton(.65,.65,.65,x,y,z,g.userData.stack);}};
 }else if(o.type==='robot'){
  const base=new T.Group();g.add(base);b(w,.14,d,0,.72,0,'blue');for(const x of [-w*.4,w*.4])for(const z of [-d*.4,d*.4])foot(x,z,.65);cyl(.59,.16,0,.87,0,'black');cyl(.48,.28,0,1.05,0,'dark');for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(.51*Math.cos(a),.97,.51*Math.sin(a));}
  const turret=cyl(.42,.36,0,1.25,0,'white');const joint=(r)=>{const q=new T.Group();const c=cyl(r,r*1.25,0,0,0,'white',.24,q);c.rotation.z=Math.PI/2;const cap=cyl(r*.72,.055,r*.67,0,0,'black',.4,q);cap.rotation.z=Math.PI/2;for(let i=0;i<8;i++){const a=i*Math.PI/4,bt=cyl(r*.055,.045,r*.71,Math.cos(a)*r*.58,Math.sin(a)*r*.58,'steel',.83,q);bt.rotation.z=Math.PI/2;}g.add(q);return q;};
  const shoulder=joint(.31),elbow=joint(.26),wrist=joint(.16);
  const link=(radius)=>{const q=new T.Group();const m=cyl(radius,1,0,0,0,'white',.22,q,radius*.72);b(radius*.72,.76,radius*.42,0,0,radius*.69,'dark',.2,q);for(const yy of [-.24,.24])b(radius*.86,.025,radius*.5,0,yy,radius*.82,'steel',.6,q);g.add(q);return q;};
  const upper=link(.32),lower=link(.22);const cableGeometry=new T.BufferGeometry();const cablePositions=new Float32Array(12);cableGeometry.setAttribute('position',new T.BufferAttribute(cablePositions,3));const cable=new T.Line(cableGeometry,new T.LineBasicMaterial({color:0x151d22,linewidth:2}));g.add(cable);
  const gripper=new T.Group();g.add(gripper);b(.69,.09,.65,0,-.05,0,'steel',.72,gripper);for(const x of [-.23,.23])for(const z of [-.23,.23]){cyl(.045,.15,x,-.13,z,'steel',.6,gripper);cyl(.077,.045,x,-.21,z,0x366a4c,.05,gripper);}
  const seg=(obj,a,b)=>{let v=b.clone().sub(a);obj.position.copy(a).add(b).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());obj.scale.y=v.length();};
  g.userData.pose=(state)=>{const a=(o.rotation||0)*Math.PI/180,x=state?.target?.x??o.x,z=state?.target?.z??o.z+1.6,dx=x-o.x,dz=z-o.z,yy=state?.height??1.8;const target=new T.Vector3(dx*Math.cos(a)+dz*Math.sin(a),yy+.23,-dx*Math.sin(a)+dz*Math.cos(a));const sh=new T.Vector3(0,1.47,0),v=target.clone().sub(sh),len=v.length(),mid=sh.clone().add(target).multiplyScalar(.5),perp=new T.Vector3(-v.x*v.y, v.x*v.x+v.z*v.z,-v.z*v.y).normalize();if(perp.length()<.1)perp.set(1,0,0);mid.addScaledVector(perp,Math.sqrt(Math.max(.12,1.72**2-len**2/4)));shoulder.position.copy(sh);elbow.position.copy(mid);wrist.position.copy(target);seg(upper,sh,mid);seg(lower,mid,target);gripper.position.copy(target);const cablePts=[sh.clone().add(new T.Vector3(.29,.12,0)),mid.clone().add(new T.Vector3(.29,.15,0)),target.clone().add(new T.Vector3(.12,.17,0)),target.clone().add(new T.Vector3(.09,.03,0))];cablePts.forEach((v,i)=>cablePositions.set([v.x,v.y,v.z],i*3));cableGeometry.attributes.position.needsUpdate=true;cableGeometry.computeBoundingSphere();const az=Math.atan2(target.x,target.z);turret.rotation.y=az;for(const q of [shoulder,elbow,wrist])q.rotation.y=az;};
  g.userData.pose();
 }else if(o.type==='lamp'){cyl(.06,h,0,h/2,0,'steel');b(.28,.055,.28,0,.03,0,'dark');tower(0,0,h-.47);}
 else if(o.type==='button'){b(w,h,d,0,h/2,0,'dark');b(w*.88,.12,d*.9,0,h,0,'yellow');g.userData.indicator=cyl(.15,.09,0,h+.09,0,0xc63132,.06);}
 else if(o.type==='pusher'){b(w*.8,h*.5,d*.75,0,h*.4,0,'blue');rod([-w*.3,h*.75,0],[w*.32,h*.75,0],.09,'steel');g.userData.pusher=b(w*.45,.16,d*.9,0,h*.75,0,'steel');}
 else {b(w,h,d,0,h/2,0,o.type==='wall'?'dark':'blue');if(o.type==='motor'){for(let i=0;i<9;i++)b(w*.06,h*.75,d*1.05,-w*.42+i*w*.105,h*.5,0,'dark');}}
 return g;
}
