import {precisionBox,precisionCylinder,precisionSphere,precisionLathe,precisionTorus} from '../realism/geometry.js';
import {isThreeLab} from '../../modules/academy/three-labs.js';
import {buildThreeLab} from './three-labs-3d.js';
import {baseScenario,advancedScenario,BEVERAGE_STATIONS,BEVERAGES,stageOutput} from '../../modules/academy/index.js';
/** Shared live and offline machine scene. */
export function buildAcademyScene(T,c,scene,latest,{surface=()=>null}={}){
 let sizeHint=12,centerY=1.5,yaw=.5;const labels=[];
  const mat=(color,metalness=0,roughness=.45,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const brushed=surface('steel'),concrete=surface('concrete');
  const steel=mat(0xd0d8dd,.78,.28,{map:brushed}),dark=mat(0x425d6a,.65,.36),blue=mat(0x255e80,.5,.38),turq=mat(0x238b7e,.38,.35),black=mat(0x233640,.12,.7),rubber=mat(0x273b40,.1,.75),yellow=mat(0xe0b342,.2,.4),green=mat(0x358e5c,.3,.43),glass=mat(0x96dce5,.1,.16,{transparent:true,opacity:.22,depthWrite:false}),floor=mat(0xc0c4c0,.08,.65,{map:concrete}),wall=mat(0xb9c2c2,.15,.60),red=mat(0xbf453e,.2,.48),white=mat(0xe8ecde,.1,.48);
  const mesh=(g,m,p,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o;};
  const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const box=(p,x,y,z,w,h,d,m)=>mesh(precisionBox(T,w,h,d),m,p,x,y,z);
  const cyl=(p,x,y,z,rt,rb,h,m,n=24)=>mesh(precisionCylinder(T,rt,rb,h,n),m,p,x,y,z);
  const pipe=(p,a,b,r,m)=>{const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5);const o=mesh(precisionCylinder(T,r,r,dir.length(),12),m,p,...mid.toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o;};
  const signal=(p,x,y,z)=>{const m=mat(0x408875,.12,.3,{emissive:0x42db9a,emissiveIntensity:0});box(p,x,y-.14,z,.1,.28,.1,dark);cyl(p,x,y,z,.075,.075,.12,m,12);cyl(p,x,y+.10,z,.075,.075,.07,red,12);return m;};
  const label=(title,x,y,z,tag='',idx=null)=>{labels.push({title,position:new T.Vector3(x,y,z),tag,idx});};
  const base=(w,d)=>{box(scene,0,-.09,0,w,.16,d,floor);
   for(let x=-w/2+.6;x<w/2-.5;x+=1.3){box(scene,x,.012,d/2-.60,.63,.025,.095,yellow);box(scene,x,.012,-d/2+.65,.63,.025,.095,yellow);}for(const z of [-d/2+.65,d/2-.58])box(scene,0,.01,z,w-.95,.02,.025,white);
   box(scene,0,2.9,-d/2,w,5.8,.15,wall);for(let x=-w/2+1;x<w/2;x+=3.5)box(scene,x,2.9,-d/2+.11,.12,5.8,.14,dark);
   for(let x=-w/2+2;x<w/2;x+=7){box(scene,x,4.7,-d/2+.28,3,.12,.17,mat(0xd0efff,.1,.3,{emissive:0x9fe5ff,emissiveIntensity:.7}));box(scene,x,3.8,-d/2+.09,2.4,.65,.025,glass);}for(let x=-w/2+.6;x<w/2;x+=5.5){box(scene,x,2.65,-d/2+.32,.23,5.3,.24,dark);box(scene,x,4.85,-d/2+.9,.15,.15,1.3,steel);}box(scene,0,5.25,-d/2+.27,w,.24,.22,dark);};
  const cabinet=(p,x,z,h=1.8)=>{box(p,x,h/2,z,.86,h,.51,steel);box(p,x,h/2,z+.263,.78,h-.1,.042,mat(0xb9c6c7,.35,.52));box(p,x+.31,h*.53,z+.30,.055,.22,.06,dark);for(let n=0;n<6;n++)box(p,x,h*.21+n*.055,z+.29,.38,.009,.02,dark);box(p,x,.07,z,.91,.14,.56,dark);box(p,x,h*.72,z+.275,.54,.35,.035,black);box(p,x,h*.72,z+.3,.37,.22,.025,mat(0x236b71,.1,.4,{emissive:0x1d7d78,emissiveIntensity:.5}));for(let i=0;i<3;i++){const m=[green,yellow,red][i];cyl(p,x-.18+i*.18,h*.43,z+.29,.044,.044,.045,m,10).rotation.x=Math.PI/2;}for(const xx of [x-.34,x+.34])for(const yy of [.16,h-.14]){const screw=cyl(p,xx,yy,z+.293,.023,.023,.018,steel,6);screw.rotation.x=Math.PI/2;}for(const yy of [h*.22,h*.77])box(p,x-.39,yy,z+.286,.055,.13,.06,dark);box(p,x,h*.87,z+.296,.37,.075,.012,white);for(let n=0;n<9;n++)box(p,x-.13+n*.03,h*.87,z+.305,.012,.035,.006,dark);return signal(p,x,h+.25,z);};
  const motor=(p,x,y,z,scale=1)=>{const g=grp(p,x,y,z);g.scale.setScalar(scale);const o=cyl(g,0,0,0,.26,.26,.68,blue);o.rotation.z=Math.PI/2;for(let i=0;i<18;i++){const a=i*Math.PI/9;const fin=box(g,0,Math.cos(a)*.24,Math.sin(a)*.24,.62,.055,.07,dark);fin.rotation.x=a;}box(g,.43,0,0,.27,.39,.39,dark);for(const q of [-1,1]){const flange=cyl(g,q*.31,0,0,.3,.3,.09,steel,28);flange.rotation.z=Math.PI/2;for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(g,q*.365,Math.cos(a)*.24,Math.sin(a)*.24,.037,.037,.045,dark,6).rotation.z=Math.PI/2;}}box(g,0,.33,0,.31,.16,.28,blue);return g;};
  const belt=(p,x,z,len,width=1.13,rotation=0)=>{const g=grp(p,x,0,z);g.rotation.y=rotation;box(g,0,.65,0,len,.16,width,blue);box(g,0,.77,0,len,.07,width-.15,rubber);for(const q of [-1,1])box(g,0,.76,q*width*.49,len,.11,.08,steel);
   const count=Math.ceil(len/.13),rg=precisionCylinder(T,.047,.047,width-.19,32);rg.rotateX(Math.PI/2);const inst=new T.InstancedMesh(rg,steel,count),mx=new T.Matrix4();for(let i=0;i<count;i++){mx.makeTranslation(-len/2+.065+i*len/count,.80,0);inst.setMatrixAt(i,mx);}inst.castShadow=true;inst.receiveShadow=true;g.add(inst);for(const q of [-1,1]){box(g,0,1.04,q*width*.43,len,.043,.045,steel);for(let x=-len/2+.4;x<len/2;x+=1.45)box(g,x,.91,q*width*.43,.045,.30,.043,dark);}
   for(let i=-len/2+.25;i<len/2;i+=2.2){for(const q of [-1,1]){box(g,i,.31,q*(width*.41),.09,.61,.09,steel);box(g,i,.045,q*(width*.41),.24,.07,.22,dark);}box(g,i,.31,0,.065,.065,width*.83,steel);}motor(g,-len/2+.55,.53,width*.6,.7);
   // Fasteners, adjustable feet and side support remain clear of the moving product.
   for(const z1 of [-width*.505,width*.505])for(let xx=-len/2+.20;xx<len/2;xx+=.48){const screw=cyl(g,xx,.66,z1,.025,.025,.022,dark,6);screw.rotation.x=Math.PI/2;}
   for(let xx=-len/2+.25;xx<len/2;xx+=2.2)for(const z1 of [-width*.41,width*.41]){cyl(g,xx,.095,z1,.042,.042,.09,steel,20);for(const off of [-.08,.08])cyl(g,xx+off,.09,z1,.023,.023,.032,dark,6);}
   return g;};
  const frameRig=(p,x,z,w=2.15,h=2.8,d=1.7)=>{const g=grp(p,x,0,z);for(const a of [-1,1])for(const b of [-1,1])box(g,a*w/2,h/2,b*d/2,.095,h,.095,steel);for(const a of [-1,1]){box(g,0,h,a*d/2,w+.1,.12,.11,dark);box(g,a*w/2,h,0,.11,.12,d,steel);}box(g,0,h+.075,0,w+.12,.09,d+.1,steel);for(const a of [-1,1]){box(g,0,.46,a*d*.48,w-.13,.7,.045,blue);box(g,a*w*.489,1.8,0,.032,1.6,d-.15,glass);box(g,0,1.8,a*d*.48,w-.13,1.6,.035,glass);box(g,0,1.11,a*d*.49,w-.1,.055,.068,steel);box(g,0,2.56,a*d*.49,w-.1,.055,.068,steel);box(g,.36,1.76,a*d*.5,.045,.24,.08,dark);
   for(const xx of [-w*.44,w*.44])for(const yy of [.22,.68,1.13,2.50]){const screw=cyl(g,xx,yy,a*d*.505,.025,.025,.025,steel,6);screw.rotation.x=Math.PI/2;}
   // Dark rubber door seals and stainless hinge blocks.
   box(g,-w*.46,1.81,a*d*.496,.026,1.37,.024,black);box(g,w*.46,1.81,a*d*.496,.026,1.37,.024,black);for(const yy of [1.32,2.25])box(g,-w*.46,yy,a*d*.508,.08,.12,.045,dark);
   }return g;};
  const tank=(p,x,z,r=1.05,h=2.9,color=0xe0a44c)=>{const g=grp(p,x,0,z),tankMat=mat(0xa6b8bf,.55,.3,{transparent:true,opacity:.2,depthWrite:false}),fillMat=mat(color,.08,.28,{transparent:true,opacity:.84});
   for(const a of [-1,1])for(const b of [-1,1])box(g,a*r*.55,.27,b*r*.55,.13,.54,.13,steel);
   cyl(g,0,.48,0,r,r,.14,steel);cyl(g,0,.56+h/2,0,r,r,h,tankMat,48);mesh(precisionCylinder(T,r+.01,r+.01,h,48,1,true,1.20,3.88),steel,g,0,.56+h/2,0);cyl(g,0,h+.64,0,r*.78,r,.24,steel,48);cyl(g,0,h+.79,0,r*.28,r*.28,.14,dark,32);cyl(g,0,h+.88,0,r*.3,r*.3,.05,steel,32);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(g,Math.sin(a)*r*.23,h+.925,Math.cos(a)*r*.23,.034,.034,.035,dark,6);}box(g,r*.79,.94,.18,.09,.85,.12,blue);box(g,r*.85,.94,.18,.026,.64,.082,glass);
   const liquid=cyl(g,0,.57,0,r*.93,r*.93,h*.96,fillMat,40);liquid.scale.y=0;liquid.castShadow=false;liquid.visible=false;
   for(let k=0;k<4;k++){const a=k*Math.PI/2;pipe(g,[Math.sin(a)*r,.56,Math.cos(a)*r],[Math.sin(a)*r,.56+h,Math.cos(a)*r],.035,steel);}
   for(const y of [.57,1.2,h+.54]){const o=mesh(precisionTorus(T,r,.037,8,40),dark,g,0,y,0);o.rotation.x=Math.PI/2;}
   const ladder=grp(g,r+.18,0,.22);for(const z1 of [-.22,.22])box(ladder,0,h/2+.42,z1,.05,h+.8,.05,steel);for(let y=.4;y<h+.6;y+=.28)box(ladder,0,y,0,.05,.05,.47,steel);
   for(const yy of [.59,h+.57])for(let k=0;k<12;k++){const a=k*Math.PI/6;cyl(g,Math.cos(a)*r*.90,yy+.06,Math.sin(a)*r*.90,.031,.031,.05,dark,6);}
   const outlet=pipe(g,[r,.75,0],[r+.34,.75,0],.065,steel);const flange=cyl(g,r+.29,.75,0,.115,.115,.065,steel,32);flange.rotation.z=Math.PI/2;
   for(let k=0;k<4;k++){const a=k*Math.PI/2;const screw=cyl(g,r+.34,.75+.087*Math.cos(a),.087*Math.sin(a),.021,.021,.038,dark,6);screw.rotation.z=Math.PI/2;}
   const setLevel=(v,max=100)=>{const f=Math.max(0,Math.min(1,v/max));liquid.visible=f>.0001;liquid.scale.y=Math.max(.001,f);liquid.position.y=.56+h*.96*f/2;};
   return {g,setLevel,liquid,top:h+.8};
  };
  const flowPipe=(p,points,color=0x44d9a1,r=.075)=>{const m=mat(0x82999f,.7,.27,{emissive:color,emissiveIntensity:0});for(let i=1;i<points.length;i++){pipe(p,points[i-1],points[i],r,m);for(const q of [points[i]]){mesh(precisionSphere(T,r*1.05,10,8),m,p,...q);const prev=points[i-1],end=q,dir=new T.Vector3(end[0]-prev[0],end[1]-prev[1],end[2]-prev[2]).normalize();const f=cyl(p,...q,r*1.55,r*1.55,r*.57,steel,16);f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);}}return on=>{m.emissiveIntensity=on?.8:0;m.color.setHex(on?color:0x82999f);};};
  const valve=(p,x,y,z)=>{const g=grp(p,x,y,z);cyl(g,0,0,0,.15,.15,.22,steel);for(const q of [-1,1])cyl(g,q*.17,0,0,.19,.19,.062,steel,16).rotation.z=Math.PI/2;box(g,0,.17,0,.32,.11,.21,dark);cyl(g,0,.25,0,.11,.11,.10,blue);const handle=grp(g,0,.26,0);box(handle,0,.03,0,.48,.06,.085,red);return on=>handle.rotation.y=on?Math.PI/2:0;};
  const bottleGeo=precisionLathe(T,[[0,0],[.13,0],[.17,.03],[.17,.37],[.15,.42],[.07,.52],[.055,.61],[.06,.64]].map(([x,y])=>new T.Vector2(x,y)),16);
  const bottleFluid=precisionCylinder(T,.148,.145,.38,16),bottleCap=precisionCylinder(T,.068,.068,.045,12),bottleLabel=precisionCylinder(T,.172,.172,.12,16,1,true);
  function bottle(p,color=0xdc9433,labelColor=0xd33c39,scale=1){const g=grp(p);g.scale.setScalar(scale);const shell=mesh(bottleGeo,glass,g,0,0,0);shell.castShadow=false;const fluid=mesh(bottleFluid,mat(color,.03,.24),g,0,.21,0),cap=mesh(bottleCap,white,g,0,.635,0),mark=mesh(bottleLabel,mat(labelColor,.02,.46),g,0,.25,0);fluid.visible=cap.visible=mark.visible=false;return {g,fluid,cap,mark,set(info,fillFraction=info?.filled?1:0){g.visible=!!info;fluid.visible=!!info&&fillFraction>.001;fluid.scale.y=Math.max(.001,fillFraction);fluid.position.y=.02+.19*fillFraction;cap.visible=!!info?.capped;mark.visible=!!info?.labelled;}};}
  const crate=(p,x,y,z,m=green,w=1.6,d=1.16)=>{const g=grp(p,x,y,z);box(g,0,.07,0,w,.13,d,m);for(const side of [-1,1]){box(g,side*(w/2-.045),.23,0,.09,.38,d,m);box(g,0,.23,side*(d/2-.045),w,.38,.09,m);}for(let a=-2;a<=2;a++)box(g,a*w/6,.27,0,.038,.23,d-.14,m);for(let a=-1;a<=1;a++)box(g,0,.27,a*d/4,w-.14,.22,.038,m);return g;};
  function pallet(p,x,z){const g=grp(p,x,.08,z);const wood=mat(0xb08a5e,.05,.7);for(let i=0;i<7;i++)box(g,-.9+i*.3,.05,0,.25,.1,1.45,wood);for(const x of [-.7,0,.7])box(g,x,-.06,0,.19,.13,1.5,wood);return g;}
  const rigRobot=(p,x,z)=>{const g=grp(p,x,0,z);box(g,0,.18,0,.97,.36,.97,blue);cyl(g,0,.48,0,.38,.38,.24,dark);const pivot=grp(g,0,.66,0);cyl(pivot,0,.17,0,.28,.29,.34,white);const arm=grp(pivot,0,.34,0);pipe(arm,[0,0,0],[.6,1.25,0],.17,white);cyl(arm,.6,1.25,0,.25,.25,.25,dark).rotation.x=Math.PI/2;pipe(arm,[.6,1.25,0],[1.2,.7,0],.14,white);box(arm,1.2,.58,0,.58,.13,.35,dark);return pivot;};
  const fence=(p,x,z,len,rotation=0)=>{const g=grp(p,x,0,z);g.rotation.y=rotation;const count=Math.ceil(len/.22),geo=precisionBox(T,.022,1.72,.022),inst=new T.InstancedMesh(geo,dark,count),mx=new T.Matrix4();for(let k=0;k<count;k++){mx.makeTranslation(-len/2+k*len/count,1.03,0);inst.setMatrixAt(k,mx);}g.add(inst);for(let y=.22;y<1.9;y+=.23)box(g,0,y,0,len,.019,.027,dark);for(let x=-len/2;x<=len/2+.01;x+=Math.max(1,len/Math.ceil(len/2))){box(g,x,1,0,.09,2,.09,yellow);box(g,x,.05,0,.22,.1,.22,dark);}return g;};
  const stand=(p,x,z,w,d)=>{const g=grp(p,x,0,z);box(g,0,.65,0,w,.1,d,steel);for(const a of [-1,1])for(const b of [-1,1]){box(g,a*(w*.42),.34,b*(d*.42),.09,.64,.09,steel);box(g,a*(w*.42),.06,b*(d*.42),.21,.06,.21,dark);}return g;};
  const capsInCrate=(g,w,d,color)=>{const m=mat(color,.18,.3),geo=precisionCylinder(T,.056,.067,.12,10),inst=new T.InstancedMesh(geo,m,24),mx=new T.Matrix4();for(let i=0;i<24;i++){mx.makeTranslation((i%6-2.5)*w/6,.39,(Math.floor(i/6)-1.5)*d/4);inst.setMatrixAt(i,mx);}g.add(inst);};
  const rack=(p,x,z,w,d)=>{const g=grp(p,x,0,z);for(const a of [-1,1])for(const b of [-1,1])box(g,a*w/2,1.35,b*d/2,.095,2.7,.095,blue);for(const y of [.15,1.03,1.9,2.65]){box(g,0,y,0,w+.08,.085,d+.08,steel);for(const a of [-1,1])box(g,0,y+.045,a*d/2,w,.14,.07,yellow);}return g;};
  let update;
  if(isThreeLab(c)){
   const r=buildThreeLab(c,{scene,mat,grp,box,cyl,pipe,signal,label,base,cabinet,motor,belt,frameRig,fence,crate,steel,dark,blue,turq,black,rubber,yellow,green,glass,red,white});
   sizeHint=r.sizeHint;centerY=r.centerY;yaw=r.yaw;update=r.update;
  }else if(baseScenario(c)==='lab-beverage'){
   const pro=advancedScenario(c);sizeHint=pro?25:22;centerY=1.4;yaw=.32;base(pro?28:23,pro?18.4:13.4);
   const pos=[[-6,-2.5],[-2,-2.5],[2,-2.5],[6,-2.5],[6,2.4],[2,2.4],[-2,2.4],[-6,2.4]];
   belt(scene,0,-2.5,16.9,1.2);belt(scene,0,2.4,16.9,1.2);belt(scene,8.35,-.06,5.1,1.2,Math.PI/2);
   const lights=[],machines=[],sprays=[];
   for(let i=0;i<8;i++){
    const [x,z]=pos[i],g=frameRig(scene,x,z,2.25,2.7,1.87);machines.push(g);
    const l=signal(g,1,3.04,.62);lights.push(l);
    box(g,-.9,1.1,-.79,.31,1.9,.26,dark);box(g,-.9,1.62,-.60,.23,.22,.025,mat(0x478f9e,.1,.3,{emissive:0x4ab6c8,emissiveIntensity:.4}));
    if(i===0){const cr=crate(g,-.66,.84,-.35,green,1,.76);rigRobot(g,-.8,-1.16);box(g,-.1,2.03,0,.9,.13,.43,steel);}
    if(i===1){box(g,0,1.72,-.83,2,1.69,.13,steel);box(g,0,1.73,.91,1.92,1.73,.045,glass);for(let j=-1;j<=1;j++){pipe(g,[j*.5,2.27,-.55],[j*.5,2.27,.55],.045,steel);const jet=cyl(g,j*.5,1.68,0,.012,.08,.75,mat(0x68d7ff,.02,.3,{transparent:true,opacity:.48}));jet.visible=false;sprays.push(jet);}}
    if(i===2||i===6){box(g,0,1.72,-.71,1.54,1.5,.1,dark);box(g,0,2.0,.38,1.3,.4,.7,black);box(g,0,1.99,.75,.9,.12,.04,turq);box(g,0,1.22,-.62,1.28,.055,.06,turq);box(g,.83,.43,.65,.9,.58,.61,red);}
    if(i===3){for(let j=-1;j<=1;j++){cyl(g,j*.47,2.3,0,.18,.18,.38,turq);cyl(g,j*.47,1.97,0,.08,.08,.27,steel);}box(g,0,2.6,-.65,1.85,.26,.2,steel);}
    if(i===4){cyl(g,0,2.25,0,.43,.43,.56,blue);cyl(g,0,1.93,0,.19,.19,.25,steel);box(g,.72,1.72,-.56,.6,1.25,.25,steel);}
    if(i===5){for(const x1 of [-.64,.64]){cyl(g,x1,1.42,.15,.24,.24,.56,white);cyl(g,x1,1.76,.15,.27,.27,.07,dark);}box(g,0,1.31,-.5,1.3,.43,.17,blue);}
    if(i===7){box(g,0,1.93,0,1.56,.24,.82,blue);for(let a=-1;a<=1;a++)box(g,a*.35,1.67,0,.21,.38,.24,steel);}
    label(BEVERAGE_STATIONS[i].name,x,3.25,z,stageOutput(i),i);
   }
   const prep=tank(scene,7.9,-4.75,.92,2.55,0xd18c28);label('Produto preparado',7.9,3.65,-4.75,'Q0.1');const prepPipe=flowPipe(scene,[[7.9,1,-4.75],[6.1,1,-4.75],[6.1,2.9,-4.75],[6.1,2.9,-2.5]],0x55d79f);
   cabinet(scene,-9.6,-3.3,2);const recipe=BEVERAGES.find(r=>r.id===latest?.recipe)||BEVERAGES[0];
   const color=new T.Color(recipe.color).getHex(),labelColor=new T.Color(recipe.label).getHex();prep.liquid.material.color.setHex(color);const bottles=Array.from({length:8},()=>bottle(scene,color,labelColor,1.35));
   const crateGroup=crate(scene,-7.0,.83,4.45,green,2.25,1.65),slots=[];
   for(let row=0;row<4;row++)for(let col=0;col<6;col++){const b=bottle(crateGroup,color,labelColor,.86);b.g.position.set(-.92+col*.366,.13,-.61+row*.40);slots.push(b);}
   label('Grade 24',-7,1.65,4.45,'Q1.7');const staging=crate(scene,-9.6,.1,3.7,green,1.8,1.2);staging.visible=false;
   const pivot=rigRobot(scene,-9.3,.3);const palletGroup=pallet(scene,-10.0,5.0),packed=[];
   for(let i=0;i<4;i++){const x=i%2? .54:-.54,z=i<2?-.4:.4;const g=crate(palletGroup,x,.15,z,green,1.04,.76);capsInCrate(g,1.04,.76,color);packed.push(g);}
   label('Paletizador',-9.3,3.0,.3,'Q2.0');fence(scene,-10.65,1.15,3.3,Math.PI/2);fence(scene,-9.1,2.85,3.0);
   let prepMix,prepRotor,prepMixPipe,prepDischarge,gradeWasher,gradeLight,gradeJet,dirtyStack=[],cleanStack=[],storage=[],dispatchLamp,dispatchBelt;
   if(pro){
    prepMix=tank(scene,3.2,-6.5,1.10,2.8,color);prepRotor=grp(scene,3.2,2.7,-6.5);pipe(prepRotor,[0,-1.7,0],[0,.8,0],.07,steel);box(prepRotor,0,-1.3,0,1.4,.1,.24,steel);motor(scene,3.2,3.75,-6.5,.9);
    prepMixPipe=flowPipe(scene,[[4.3,.9,-6.5],[7.9,.9,-6.5],[7.9,.9,-4.75]],0x55d79f);prepDischarge=flowPipe(scene,[[3.2,.9,-5.45],[3.2,.9,-4.9],[1.4,.9,-4.9]],0xe66a65);const rejectBin=crate(scene,1.0,.1,-4.9,red,1.3,1.0);label('Mistura e análise de lote',3.2,4.15,-6.5,'Q2.2',8);
    gradeWasher=frameRig(scene,-3.3,6.35,2.45,2.5,1.8);box(gradeWasher,0,1.5,-.4,1.9,1.4,.1,steel);gradeLight=signal(gradeWasher,1.05,2.8,.65);gradeJet=cyl(gradeWasher,0,1.35,0,.018,.30,.84,mat(0x70cde6,.05,.22,{transparent:true,opacity:.45}));gradeJet.visible=false;crate(gradeWasher,0,.83,0,green,1.4,1.0);
    belt(scene,-3.3,6.35,6.4,1.25);label('Lavadora de grades',-3.3,3.1,6.35,'Q2.1',9);
    for(let i=0;i<6;i++){dirtyStack.push(crate(scene,-6.8,.13+i*.33,6.4,green,1.45,1.1));cleanStack.push(crate(scene,.5,.13+i*.33,6.4,green,1.45,1.1));}
    label('Grades limpas',.5,2.45,6.4,'I4.1',10);
    const r=rack(scene,7.2,6.45,5.2,1.9);for(let i=0;i<3;i++){const pp=pallet(r,-1.65+i*1.65,0);pp.scale.setScalar(.78);for(let j=0;j<4;j++){const gg=crate(pp,(j%2-.5)*.8,.15,(Math.floor(j/2)-.5)*.7,green,.78,.65);capsInCrate(gg,.78,.65,color);}storage.push(pp);}
    label('Armazém de paletes',7.2,3.25,6.45,'Q2.6',11);
    dispatchBelt=belt(scene,10.3,4.4,3.0,1.65,Math.PI/2);dispatchLamp=signal(scene,10.3,1.9,4.4);fence(scene,7.2,8.05,6);fence(scene,11.8,6.4,3.4,Math.PI/2);cabinet(scene,10.9,-5.8,2.2);
   }
   update=s=>{
    if(!s)return;const frac=s.indexTime/350;
    bottles.forEach((b,i)=>{const info=s.stations[i];const fill=info?.filled?1:i===3&&info&&!info.done?Math.min(1,info.progress/850)*(info.fillDefect?.35:1):info?.fillDefect&&i>3?.35:0;b.set(info,fill);if(info){const [x,z]=pos[i],next=pos[i+1]||[-7,4.45];let t=frac;if(info.reject){b.g.position.set(x+.8*t,.83-.36*t,z+.75*t);}else if(i===3){const p=t<.25?[x+(8.35-x)*t*4,z]:t<.75?[8.35,z+(next[1]-z)*(t-.25)*2]:[8.35+(next[0]-8.35)*(t-.75)*4,next[1]];b.g.position.set(p[0],.83,p[1]);}else b.g.position.set(x+(next[0]-x)*t,.83,z+(next[1]-z)*t);}});
    lights.forEach((l,i)=>l.emissiveIntensity=s.actual[stageOutput(i)]?2.5:.05);sprays.forEach(x=>x.visible=!!s.actual['Q1.1']);prep.setLevel(s.product,60);prepPipe(!!s.actual['Q0.1']||!!s.actual['Q1.3']);
    slots.forEach((b,i)=>b.set(i<s.gradeSlots?{filled:true,capped:true,labelled:true}:null));packed.forEach((g,i)=>g.visible=i<s.palletLoad);staging.visible=s.readyGrades>0;
    pivot.rotation.y=s.actual['Q2.0']?Math.sin(s.time*.005)*.75:0;if(pro){prepMix.setLevel(s.prepLevel,24);prepRotor.rotation.y=s.actual['Q2.2']?s.prepProgress*.012:0;prepMixPipe(!!s.actual['Q2.4']);prepDischarge(!!s.actual['Q2.5']);gradeLight.emissiveIntensity=s.actual['Q2.1']?2.8:.05;gradeJet.visible=!!s.actual['Q2.1'];dirtyStack.forEach((g,i)=>g.visible=i<Math.min(6,s.dirtyCrates));cleanStack.forEach((g,i)=>g.visible=i<s.cleanCrates);storage.forEach((g,i)=>g.visible=i<s.warehouse);dispatchLamp.emissiveIntensity=s.actual['Q2.6']?3:0;}
   };
  }else if(baseScenario(c)==='lab-diesel'){
   const pro=advancedScenario(c);sizeHint=pro?23:19;centerY=1.9;yaw=.38;base(pro?22:18,pro?16:12);const raw=tank(scene,-5,-1.8,1.35,3.6,0xb87e22),clean=tank(scene,5,-1.8,1.35,3.6,0xe3b44e),waste=tank(scene,1.5,3.4,.75,1.9,0x78643e);
   label('TK-01 · Diesel bruto',-5,4.7,-1.8,'AI virtual');label('TK-02 · Diesel tratado',5,4.7,-1.8,'AI virtual');label('TK-03 · Rejeitos',1.5,3.05,3.4,'Q1.5');
   // Loading skid / separator / discharge skid.
   const load=grp(scene,-7,0,2.7);box(load,0,.16,0,2.2,.3,1.45,blue);motor(load,-.4,.66,0,1.25);cyl(load,.42,.67,0,.34,.34,.45,steel).rotation.x=Math.PI/2;const loadLamp=signal(load,.86,1.35,.55);
   const sep=grp(scene,0,0,-.2);box(sep,0,.21,0,2.8,.4,2.3,blue);for(const x of [-.8,.8])box(sep,x,.55,0,.24,.44,.7,steel);cyl(sep,0,1.22,0,.79,.78,1.1,steel,40);cyl(sep,0,1.98,0,.44,.79,.45,steel,40);const rotor=grp(sep,0,2.28,0);cyl(rotor,0,0,0,.42,.42,.19,turq);for(let i=0;i<6;i++){const a=i*Math.PI/3;const t=box(rotor,Math.cos(a)*.24,.12,Math.sin(a)*.24,.24,.045,.08,dark);t.rotation.y=-a;}motor(sep,.93,.8,0,.9);const sepLamp=signal(sep,1.1,1.65,.83);
   const out=grp(scene,7,0,2.7);box(out,0,.16,0,2.2,.3,1.45,blue);motor(out,-.4,.66,0,1.25);cyl(out,.42,.67,0,.34,.34,.45,steel).rotation.x=Math.PI/2;const outLamp=signal(out,.86,1.35,.55);
   const lineA=flowPipe(scene,[[-8.35,.68,2.7],[-7,.68,2.7],[-5,.68,2.7],[-5,.68,-.46]],0xebb34f),lineB=flowPipe(scene,pro?[[-3.65,.85,-1.8],[-3.0,.85,-1.8],[-3.0,.85,1.4],[-1.4,.85,1.4],[-1.4,.85,-.2],[-.78,.85,-.2]]:[[-3.65,.85,-1.8],[-1.42,.85,-1.8],[-1.42,.85,-.2],[-.78,.85,-.2]],0xebb34f),lineC=pro?()=>{}:flowPipe(scene,[[.78,1.1,-.2],[3.1,1.1,-.2],[3.1,1.1,-1.8],[3.66,1.1,-1.8]],0x68dba6),lineD=flowPipe(scene,[[5,.82,-.45],[5,.82,2.7],[8.4,.82,2.7]],0x68dba6),lineW=flowPipe(scene,[[.4,.68,.85],[.4,.68,3.4],[.74,.68,3.4]],0x9c8350);
   const v1=valve(scene,-5.7,.68,2.7),v2=valve(scene,-2.1,.85,-1.8),v3=valve(scene,5,.82,1.7),v4=valve(scene,.4,.68,2.2);
   cabinet(scene,-2.1,-3.8,2.3);label('Bomba de receção',-7,1.9,2.7,'Q0.0');label('Centrifugadora',0,2.95,-.2,'Q0.1');label('Bomba de descarga',7,1.9,2.7,'Q1.3');
   let quarantine,filter,filterMat,qIn,qGood,qReject,qualityLamp,qValve,rValve;if(pro){
    quarantine=tank(scene,0,-5.4,1.25,3.35,0xd4a744);label('TK-04 · Quarentena',0,4.6,-5.4,'Q2.1',8);
    filter=grp(scene,-3.0,0,1.4);box(filter,0,.14,0,1.7,.25,1.45,blue);cyl(filter,0,.82,0,.47,.47,1.1,steel,32);cyl(filter,0,1.4,0,.53,.53,.1,dark,32);filterMat=mat(0x62d49d,.15,.4,{emissive:0x41b884,emissiveIntensity:.4});box(filter,0,1.09,.47,.23,.42,.045,filterMat);for(let k=0;k<8;k++){const a=k*Math.PI/4;cyl(filter,Math.sin(a)*.42,1.47,Math.cos(a)*.42,.035,.035,.04,dark,6);}label('Filtro virtual',-3,2.0,1.4,'Q2.0',9);
    qIn=flowPipe(scene,[[0,1.25,-.9],[0,1.25,-4.15]],0xe1b24f);qGood=flowPipe(scene,[[1.25,1.18,-5.4],[5,1.18,-5.4],[5,1.18,-3.15]],0x68dba6);qReject=flowPipe(scene,[[-1.25,.78,-5.4],[-1.55,.78,-5.4],[-1.55,.78,3.4],[.74,.78,3.4]],0xe98775);qValve=valve(scene,3.35,1.18,-5.4);rValve=valve(scene,-1.55,.78,2.4);
    qualityLamp=cabinet(scene,2.3,-4.9,2.15);label('Analisador de lote',2.3,2.7,-4.9,'Q2.1',10);fence(scene,0,6.65,20);fence(scene,10.45,0,12,Math.PI/2);
   }
   update=s=>{if(!s)return;raw.setLevel(s.raw);clean.setLevel(s.clean);waste.setLevel(s.waste);lineA(!!s.actual['Q0.0']);lineB(!!s.actual['Q1.1']);lineC(!!s.actual['Q1.2']);lineD(!!s.actual['Q1.3']);lineW(!!s.actual['Q1.5']);v1(!!s.actual['Q1.0']);v2(!!s.actual['Q1.2']);v3(!!s.actual['Q1.4']);v4(!!s.actual['Q1.5']);loadLamp.emissiveIntensity=s.actual['Q0.0']?2.8:0;sepLamp.emissiveIntensity=s.actual['Q0.1']?2.8:0;outLamp.emissiveIntensity=s.actual['Q1.3']?2.8:0;rotor.rotation.y=s.time*.009*s.speed;if(pro){quarantine.setLevel(s.quarantine);filterMat.color.setHex(s.filterLoad>=100?0xe76253:s.filterLoad>70?0xe6b34c:0x62d49d);filterMat.emissiveIntensity=s.actual['Q2.0']?1.4:.35;qIn(!!s.actual['Q1.2']);qGood(!!s.actual['Q2.2']);qReject(!!s.actual['Q2.3']);qValve(!!s.actual['Q2.2']);rValve(!!s.actual['Q2.3']);qualityLamp.emissiveIntensity=s.actual['Q2.1']?2.8:0;lineC(!!s.actual['Q2.2']);}};
  }else if(c.scenario==='lab-sort'){
   sizeHint=12;centerY=1.1;yaw=.2;base(14,10);belt(scene,-2.2,-1,7.7,1.4);const g=frameRig(scene,0,-1,2.1,2.45,1.8);box(g,0,2.18,0,1.05,.26,.58,black);const scanLight=signal(g,.8,2.8,.55);box(g,0,1.42,-.8,1.15,.065,.09,turq);const chute=[];
   for(let i=0;i<3;i++){const x=1.6+i*1.6;belt(scene,x,.65,3.3,.95,Math.PI/2);const bin=crate(scene,x,.12,3, [red,yellow,green][i],1.45,1.25);label(['A · Vermelhas','B · Altas','C · Restantes'][i],x,1.65,3,['Q0.1','Q1.0','Q1.1'][i]);chute.push(valve(scene,x,.83,-.4));}
   cabinet(scene,-4.6,-2.8);label('Sensores de cor / altura',0,2.95,-1,'I1.0 / I1.1');const pieceMat=mat(0xcf4340,.1,.5),piece=box(scene,-3,1.12,-1,.59,.56,.63,pieceMat);
   const arm=grp(scene,0,.91,-1.75);box(arm,0,.13,.27,.16,.17,.62,steel);
   update=s=>{if(!s)return;pieceMat.color.setHex(s.piece.red?0xc9443f:s.piece.tall?0xe6b03b:0x4a9d77);piece.scale.y=s.piece.tall?1.6:1;piece.position.set(s.piece.x, .82+.28*piece.scale.y,-1);if(s.route!==null){const t=Math.min(1,s.elapsed/500);piece.position.x=t*(1.6+s.route*1.6);piece.position.z=-1+t*4;}scanLight.emissiveIntensity=s.phase==='sort'?2.4:0;chute.forEach((fn,i)=>fn(s.route===i));arm.position.z=-1.85+(s.route!==null?.25:0);};
  }else if(c.scenario==='lab-mix'){
   sizeHint=12;centerY=1.5;yaw=.35;base(14,10);const a=tank(scene,-4,-1.8,.9,2.7,0x6abbd3),b=tank(scene,-.3,-1.8,.9,2.7,0xe8b04a),mix=tank(scene,3.7,0,1.28,3.2,0x58b8a0);a.setLevel(75);b.setLevel(65);
   label('Reservatório A',-4,3.9,-1.8,'Q0.0');label('Reservatório B',-.3,3.9,-1.8,'Q0.1');label('Tanque de mistura',3.7,4.3,0,'Q1.0');
   const pA=flowPipe(scene,[[-3.1,.72,-1.8],[-2.2,.72,-1.8],[-2.2,.72,1],[2.43,.72,1]],0x6dc9e7),pB=flowPipe(scene,[[.6,1.17,-1.8],[2.4,1.17,-1.8],[2.4,1.17,0]],0xe6b34c),pD=flowPipe(scene,[[3.7,.7,1.3],[3.7,.7,3.65],[5.3,.7,3.65]],0x50c69a);
   const vA=valve(scene,-2.2,.72,0),vB=valve(scene,1.7,1.17,-1.8),vD=valve(scene,3.7,.7,2.8);const rotor=grp(scene,3.7,2.4,0);pipe(rotor,[0,-1.3,0],[0,1.7,0],.065,steel);box(rotor,0,-1.1,0,1.65,.12,.2,steel);box(rotor,0,-.3,0,.22,.1,1.35,steel);cyl(scene,3.7,4.03,0,.25,.25,.45,blue);const receiver=crate(scene,5.8,.12,3.65,green,1.5,1.2);label('Saída de lote',5.5,1.7,3.65,'Q1.1');cabinet(scene,-4.9,2.5);
   update=s=>{if(!s)return;mix.setLevel(s.a+s.b,70);rotor.rotation.y=s.agitator;pA(!!s.actual['Q0.0']);pB(!!s.actual['Q0.1']);pD(!!s.actual['Q1.1']);vA(!!s.actual['Q0.0']);vB(!!s.actual['Q0.1']);vD(!!s.actual['Q1.1']);};
  }else{
   sizeHint=14;centerY=.7;yaw=.22;base(16,12);const asphalt=mat(0x40525c,.05,.85);box(scene,0,.035,0,14.7,.06,10.5,asphalt);
   for(let x=-5.4;x<=5.4;x+=2.7){box(scene,x,.077,-3.8,.055,.025,2.7,white);box(scene,x,.077,3.8,.055,.025,2.7,white);}box(scene,0,.08,-2.45,10.8,.024,.055,white);box(scene,0,.08,2.45,10.8,.024,.055,white);for(let x=-5;x<6;x+=1.2)box(scene,x,.08,0,.63,.025,.055,yellow);
   const car=(p,x,z,m=blue)=>{const g=grp(p,x,.2,z);box(g,0,.13,0,.91,.26,1.75,m);box(g,0,.35,-.12,.7,.29,.9,glass);for(const z1 of [-.55,.55])for(const x1 of [-.44,.44]){const w=cyl(g,x1,0,z1,.19,.19,.13,black,12);w.rotation.z=Math.PI/2;}box(g,0,.09,.89,.73,.11,.04,white);return g;};
   const parked=[];for(let i=0;i<8;i++){const x=-4.05+(i%4)*2.7,z=i<4?-3.65:3.65;parked.push(car(scene,x,z,[blue,red,steel,green][i%4]));}
   const barrier=(p,x,z)=>{const g=grp(p,x,0,z);box(g,0,.45,0,.24,.9,.3,yellow);const arm=grp(g,0,.86,0);box(arm,.9,0,0,1.8,.09,.12,white);for(let i=0;i<4;i++)box(arm,.2+i*.45,0,.065,.19,.095,.03,red);return arm;};
   const entry=barrier(scene,-7,-1.1),exit=barrier(scene,5.4,1.1),eCar=car(scene,-6.2,-1.1,red),xCar=car(scene,6.1,1.1,blue);eCar.rotation.y=-Math.PI/2;xCar.rotation.y=-Math.PI/2;
   const em=signal(scene,-6.8,1.65,-1.75),xm=signal(scene,6.5,1.65,1.75);label('Entrada',-6.55,2.0,-1.1,'Q0.0');label('Saída',6.25,2.0,1.1,'Q0.1');label('8 lugares',0,1.4,3.65,'I1.1');
   update=s=>{if(!s)return;parked.forEach((g,i)=>g.visible=i<s.occupied);entry.rotation.z=s.entryGate*Math.PI/2;exit.rotation.z=s.exitGate*Math.PI/2;eCar.visible=s.entryRequest||s.entryCross>0;eCar.position.x=-6.4+2.8*s.entryCross/1000;xCar.visible=s.exitRequest||s.exitCross>0;xCar.position.x=4.8+2.6*s.exitCross/1000;em.emissiveIntensity=s.actual['Q1.0']?2.5:0;xm.emissiveIntensity=s.actual['Q0.1']?2.5:0;};
  }
 return {labels,update,sizeHint,centerY,yaw};
}
