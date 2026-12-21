import {vision,timedClass,pulseMs} from '../../modules/academy/timed-labs.js';
// Original workcell geometry: a linear conveyor, inspection cell and perpendicular chute.
export function buildTimedLab(c,H){
 const {scene,mat,grp,box,cyl,signal,label,base,cabinet,motor,belt,fence,crate,steel,dark,blue,turq,black,rubber,yellow,green,glass,red,white}=H;
 const qc=vision(c),size=10.4,xStart=-5,xPush=1.5,xInspect=-1.6;
 const card=mat(0xc5a06e,.02,.78),tape=mat(0xe2c597,.03,.68),alloy=mat(0x9caab5,.72,.28),defect=mat(0xc84636,.25,.5),ledBlue=mat(0x4abde1,.12,.25,{emissive:0x39b6e4,emissiveIntensity:0}),lightBeam=mat(0x65d4e5,.02,.22,{transparent:true,opacity:.18,depthWrite:false}),stripe=mat(0x6a8188,.12,.65);
 base(15,10.6);
 const conveyor=belt(scene,0,0,size,1.48,0);
 // Moving tread markings are rendered from physical movement, not an independent animation.
 const marks=Array.from({length:24},(_,i)=>box(conveyor,-4.95+i*.43,.852,0,.065,.012,1.10,stripe));
 const motorLED=signal(scene,-4.65,1.31,-.86);
 label('KM1 · Transportador',-4.4,1.65,-.88,'Q0.0');
 const stand=(x,z,h)=>{box(scene,x,h/2,z,.085,h,.085,steel);box(scene,x,.06,z,.27,.12,.27,dark);};
 const photo=(x,z,h,tag,name)=>{stand(x,z,h);box(scene,x,h,z,.19,.16,.22,blue);const l=signal(scene,x,h+.19,z);label(name,x,h+.66,z,tag);return l;};
 const presence=photo(xInspect,.92,1.10,'I1.7',qc?'B1 · Presença':'PE1 · Presença');
 const classifier=qc?null:photo(xInspect,-.92,1.5,'I1.0','PE2 · Altura');
 const station=photo(xPush,.86,1.18,'I0.4',qc?'B3 · Estação de rejeição':'PE3 · Estação de desvio');
 const out=photo(4.85,-.88,1.12,'I1.3','B4 · Saída direta'), reject=photo(xPush+1,2.7,.92,'I1.4','B5 · Saída lateral');
 // Inspection portal; camera model and illumination for quality cell, two light beams in height cell.
 for(const z of [-1,1]){stand(xInspect,z,2.30);box(scene,xInspect,2.27,z,.28,.18,.20,steel);}
 box(scene,xInspect,2.31,0,.21,.19,2.20,blue);
 let cameraLED=null,cameraBeam=null;
 if(qc){
  box(scene,xInspect,2.09,0,.50,.30,.56,dark);
  cyl(scene,xInspect,1.86,0,.15,.18,.22,black);
  cyl(scene,xInspect,1.73,0,.13,.13,.028,ledBlue);
  box(scene,xInspect,1.92,.36,.53,.075,.09,white);
  cameraLED=signal(scene,xInspect,2.50,.28);
  cameraBeam=box(scene,xInspect,1.25,0,.62,.86,.54,lightBeam);cameraBeam.visible=false;
  label('C1 · Câmara de inspeção',xInspect,2.94,0,'I1.0');
 }else{
  const beams=[1.11,1.50].map(y=>box(scene,xInspect,y,0,.022,.018,1.69,lightBeam));
  label('Medição de altura',xInspect,2.72,0,'I1.7 / I1.0');
 }
 // Pneumatic actuator assembly at the rear; moving piston reaches the chute.
 stand(xPush-.43,-1.78,1.15);stand(xPush+.43,-1.78,1.15);
 box(scene,xPush,1.14,-1.63,1.04,.12,.62,steel);
 const barrel=cyl(scene,xPush,1.13,-1.68,.17,.17,.66,turq);barrel.rotation.x=Math.PI/2;
 for(const z of [-2.03,-1.32])box(scene,xPush,1.13,z,.44,.42,.09,steel);
 const moving=grp(scene,xPush,1.13,-1.12);
 const rod=cyl(moving,0,0,-.42,.066,.066,.88,steel);rod.rotation.x=Math.PI/2;
 box(moving,0,0,.10,.95,.40,.12,yellow);
 const pushLight=signal(scene,xPush,1.68,-1.82);
 label('V1 · Expulsor '+pulseMs(c)+' ms',xPush,2.15,-1.65,'Q0.1');
 // Low outfeed chute and rail guards.
 const chute=grp(scene,xPush,.72,1.77);chute.rotation.x=.22;
 box(chute,0,0,0,1.15,.095,1.72,steel);
 for(const x of [-.61,.61])box(chute,x,.13,0,.075,.23,1.72,yellow);
 for(const x of [-.52,.52])stand(xPush+x,2.49,.47);
 const bin=(x,z,material)=>{
  crate(scene,x,.11,z,material,1.72,1.45);
  box(scene,x,.28,z,.92,.17,.68,material);
  const items=[];
  for(let i=0;i<6;i++)items.push(box(scene,x+(i%2-.5)*.57,.48+Math.floor(i/2)*.24,z,.48,.22,.52,qc?alloy:card));
  return n=>items.forEach((g,i)=>g.visible=i<Math.min(n,6));
 };
 const countA=bin(5.95,0,green),countB=bin(xPush,3.35,qc?red:blue);
 label(qc?'Saída · Conformes':'Saída · Pequenas',5.95,1.35,0,'I1.3');
 label(qc?'Refugos':'Caixas grandes',xPush,1.20,3.35,'I1.4');
 cabinet(scene,-4.85,2.57);label('Quadro de comando',-4.85,2.42,2.57);
 fence(scene,0,-4.1,10.5);
 const product=grp(scene);
 let core,defectMark;
 if(qc){
  core=box(product,0,.145,0,.72,.29,.61,alloy);
  for(const x of [-.25,.25]){const hole=cyl(product,x,.298,0,.079,.079,.012,black,16);cyl(product,x,.31,0,.105,.105,.016,steel,16);}
  box(product,0,.31,0,.32,.022,.19,dark);
  defectMark=box(product,.19,.314,.18,.19,.025,.11,defect);defectMark.rotation.y=.62;
 }else{
  core=box(product,0,.26,0,.70,.52,.67,card);
  box(product,0,.527,0,.13,.013,.68,tape);box(product,0,.26,.34,.13,.52,.014,tape);
  box(product,-.18,.27,.346,.16,.12,.008,white);
 }
 const on=(m,a)=>{if(m)m.emissiveIntensity=a?2.6:0;};
 let lastP=0,offset=0;
 return {sizeHint:13.6,centerY:1.04,yaw:.33,update(s){
  if(!s)return;const f=s.phase,detected=f==='inspect',lateral=['retract','reject-confirmed'].includes(f);
  const travel=s.p>=lastP?s.p-lastP:0;offset=(offset+travel*10)% .43;lastP=s.p;
  for(let i=0;i<marks.length;i++)marks[i].position.x=-4.95+((i*.43+offset)%9.90);
  const x=f==='pass-confirmed'?5.72:lateral?xPush:xStart+10*s.p;
  const z=lateral?1.12+2.01*s.chuteP:(f==='station'?Math.max(0,(s.cylinder-.32)/.68)*1.12:0);
  const y=f==='pass-confirmed'?.40:Math.max(.39,.84-Math.max(0,z-.72)*.23);
  product.position.set(x,y,z);
  product.scale.set(qc?1:s.piece.tall?1.12:.84,qc?1:s.piece.tall?1.58:.72,qc?1:s.piece.tall?1.12:.85);
  if(defectMark)defectMark.visible=s.piece.defect;
  moving.position.z=-1.12+s.cylinder*1.65;
  on(motorLED,s.actual['Q0.0']);on(presence,detected);on(classifier,detected&&timedClass(s));on(station,f==='station');on(out,f==='pass-confirmed');on(reject,f==='reject-confirmed');on(pushLight,s.actual['Q0.1']);
  on(cameraLED,detected);on(ledBlue,detected);if(cameraBeam)cameraBeam.visible=detected;
  countA(s.bins[0]);countB(s.bins[1]);
 }};
}
