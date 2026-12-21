import {isFive} from '../../modules/academy/five-labs.js';
import {buildFiveLab} from './five-labs-3d.js';
import {isTimedLab} from '../../modules/academy/timed-labs.js';
import {buildTimedLab} from './timed-labs-3d.js';
import {SORT_BOX,SED,LIFT} from '../../modules/academy/three-labs.js';
// Integrates original parametric meshes with the existing camera, labels, PBR materials and WebGL lifecycle.
export function buildThreeLab(c,H){
 if(isFive(c))return buildFiveLab(c,H);
 if(isTimedLab(c))return buildTimedLab(c,H);
 const {scene,mat,grp,box,cyl,pipe,signal,label,base,cabinet,motor,belt,frameRig,fence,crate,steel,dark,blue,turq,black,rubber,yellow,green,glass,red,white}=H;
 const cardboard=mat(0xc8a16b,.04,.68),tape=mat(0xe4c79a,.06,.65),wood=mat(0x946d3b,.08,.72);
 function carton(){
  const g=grp(scene);const body=box(g,0,.32,0,.72,.64,.65,cardboard);box(g,0,.645,0,.15,.014,.66,tape);box(g,0,.32,.331,.15,.64,.014,tape);box(g,-.18,.37,.339,.20,.16,.01,white);for(let i=0;i<5;i++)box(g,-.255+i*.026,.37,.346,.009,.1,.009,black);
  return {g,set(tall,x,y,z){g.scale.set(tall?1.20:.83,tall?1.30:.62,tall?1.15:.83);g.position.set(x,y,z);}};
 }
 const between=(x1,z1,x2,z2,width=1.2,lift=0)=>{const g=belt(scene,(x1+x2)/2,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),width,Math.atan2(z1-z2,x2-x1));g.position.y=lift;return g;};
 const photo=(x,y,z,tag,name)=>{const g=grp(scene,x,y,z);box(g,0,.14,0,.07,.29,.07,steel);box(g,0,.28,0,.22,.12,.19,dark);const led=signal(g,0,.46,0);label(name,x,y+.83,z,tag);return led;};
 const cylinder=(x,y,z,rot=0,length=.66)=>{const g=grp(scene,x,y,z);g.rotation.y=rot;const barrel=cyl(g,0,0,0,.14,.14,length,turq);barrel.rotation.z=Math.PI/2;for(const q of [-1,1])box(g,q*length/2,0,0,.075,.34,.31,steel);const rod=grp(g,length/2,0,0);const shaft=cyl(rod,.32,0,0,.048,.048,.65,steel);shaft.rotation.z=Math.PI/2;box(rod,.67,0,0,.09,.38,.54,yellow);return n=>rod.position.x=length/2-.45+n*.55;};
 const powered=(l,on)=>{l.emissiveIntensity=on?2.7:0;};
 const conveyorLamp=(labelText,tag,x,z,y=1.15)=>{label(labelText,x,y+.55,z,tag);return signal(scene,x,y,z);};
 const stack=(x,z,m)=>{const out=[];crate(scene,x,.10,z,m,1.66,1.3);for(let i=0;i<6;i++)out.push(box(scene,x+(i%2-.5)*.64,.42+Math.floor(i/2)*.34,z,.57,.30,.68,cardboard));return n=>out.forEach((v,i)=>v.visible=i<Math.min(n,6));};
 if(c.scenario===SORT_BOX){
  base(14,11);between(-5.4,0,0,0,1.45);between(0,0,4.7,0,1.45);between(0,.70,0,3.8,1.35);
  frameRig(scene,0,0,2.1,2.35,1.95);
  box(scene,0,1.48,-.77,1.35,.055,.085,steel);
  const low=photo(-.40,1.02,-.76,'I0.4','Presença B1'),high=photo(.42,1.46,-.76,'I1.0','Altura B2');
  const push=cylinder(0,1.05,-1.34,-Math.PI/2);label('V1 · Desviador',0,1.92,-1.5,'Q0.1');
  const lp=conveyorLamp('KM1 · Alimentação','Q0.0',-3.1,-.95),ls=conveyorLamp('KM2 · Pequenas','Q1.0',3.3,-.88),lg=conveyorLamp('KM3 · Grandes','Q1.1',1.05,2.2);
  const small=stack(5.5,0,green),large=stack(0,4.5,blue),pc=carton();cabinet(scene,-4.65,-2.5);
  label('Saída caixas pequenas',5.45,1.35,0,'I1.2');label('Saída caixas grandes',0,1.42,4.5,'I1.3');
  fence(scene,-3,-4.6,6);
  return {sizeHint:13,centerY:1.05,yaw:.38,update(s){if(!s)return;let x=-5+5*s.p,z=0;
   if(s.phase==='sort'){x=0;z=s.cylinder*.75;}else if(s.phase==='small'){x=.2+4.4*s.p;}else if(s.phase==='large'){x=0;z=.75+3.1*s.p;}
   pc.set(s.piece.tall,x,.84,z);push(s.cylinder);powered(low,s.phase==='sort');powered(high,s.phase==='sort'&&s.piece.tall);powered(lp,s.actual['Q0.0']);powered(ls,s.actual['Q1.0']);powered(lg,s.actual['Q1.1']);small(s.bins[0]);large(s.bins[1]);}};
 }
 if(c.scenario===SED){
  base(16,12);const y=1.60,top=.83+y,lower=.83;
  // Upper Y and lower return belt; lifted conveyor legs are supported by the frame.
  between(4.65,0,-.8,0,1.20,y);between(-.8,0,-5,-2.5,1.04,y);between(-.8,0,-5,2.5,1.04,y);between(-5,0,4.65,0,1.23);
  for(const [x,z] of [[4.25,0],[1.7,0],[-.65,0],[-3.1,1.25],[-3.1,-1.25],[-5,2.5],[-5,-2.5]])for(const k of [-1,1]){box(scene,x,y/2,z+k*.65,.095,y,.095,yellow);box(scene,x,.14,z+k*.65,.24,.14,.24,dark);}
  // Vertical loading cylinder V5 / stock and V1 pusher at upper level.
  for(const z of [-.57,.57]){box(scene,4.87,1.5,z,.11,3,.11,steel);box(scene,5.25,1.5,z,.11,3,.11,steel);}
  const load=grp(scene,4.88,lower,0);box(load,0,-.06,0,1.03,.12,1.16,steel);box(scene,4.98,.39,0,.32,.70,.32,turq);const liftingRod=cyl(scene,4.98,1,0,.074,.074,1,steel);
  const v1=cylinder(5.8,top+.19,0,Math.PI),v2=cylinder(-.65,top+.20,.80,Math.PI*.5),v3=cylinder(-.65,top+.20,-.8,-Math.PI*.5);
  const v4=cylinder(-6.40,lower+.18,0,0);
  // Transverse linear track and motorised shuttle below the two discharge ends.
  for(const x of [-5.47,-4.53]){box(scene,x,.34,0,.075,.12,6.2,steel);box(scene,x,.15,0,.22,.2,6.35,blue);}
  const cart=grp(scene,-5,lower,0);box(cart,0,-.09,0,1.07,.15,1.16,steel);box(cart,0,.035,0,.93,.1,1.02,blue);for(const x of [-.42,.42])for(const z of [-.42,.42]){const wheel=cyl(cart,x,-.18,z,.13,.13,.09,black,16);wheel.rotation.z=Math.PI/2;}
  motor(scene,-5.95,.36,-3.15,.84);
  // The vertical open chutes guide pieces from upper branches to the trolley.
  for(const z of [-2.5,2.5]){for(const x of [-5.5,-4.5])box(scene,x,1.65,z,.075,1.60,.075,steel);box(scene,-5,2.04,z+.56,1.1,.76,.045,glass);box(scene,-5,1.48,z-.55,1.1,.73,.045,glass);}
  const station=photo(-.6,top+.15,-.63,'I0.4','C2 · Triagem'),lo=photo(2.9,top+.15,-.63,'I1.3','C4 · Altura baixa'),hi=photo(2.6,top+.62,-.63,'I1.4','C3 · Altura alta');
  label('V5 · Elevador de peças',5.03,3.4,0,'Q1.4');label('V1 · Carga',5.68,3.1,-.6,'Q1.0');label('V2 · Pequenas',-1.10,3.15,-1,'Q1.1');label('V3 · Grandes',-1.10,3.15,1,'Q1.2');
  label('CV1 · Nível superior',1.65,3.3,0,'Q0.0');label('CV2 · Esquerda',-3,3.35,-1.68,'Q0.1');label('CV3 · Direita',-3,3.35,1.68,'Q0.3');label('CV4 · Retorno inferior',.45,1.25,.78,'Q0.4');label('Carrinho · C5',-5.3,1.22,0,'I2.1');label('V4 · Descarga',-6.5,1.4,0,'Q1.3');label('Butée esquerda',-5.8,1.05,-2.8,'I2.0');label('Butée direita',-5.8,1.05,2.8,'I2.2');
  cabinet(scene,5.9,-2.4);label('Quadro PLC / pneumática',5.9,2.55,-2.4);fence(scene,0,-5.0,12);
  const pc=carton();return {sizeHint:15.5,centerY:1.8,yaw:.42,update(s){if(!s)return;
   const f=s.phase;let x=4.88,z=0,yPiece=lower;
   load.position.y=lower+y*s.cyl[4];liftingRod.scale.y=.25+1.4*s.cyl[4];liftingRod.position.y=.45+liftingRod.scale.y*.50;
   v1(s.cyl[0]);v2(s.cyl[1]);v3(s.cyl[2]);v4(s.cyl[3]);cart.position.z=s.cart*2.5;
   if(f==='stock'){yPiece=lower+y*s.cyl[4];}
   else if(f==='feed'){yPiece=top;x=4.88-.55*s.cyl[0];}
   else if(f==='cv1'){x=4.33-5.13*s.p;yPiece=top;}
   else if(f==='divert'){x=-.8;yPiece=top;z=(s.cyl[2]-s.cyl[1])*.35;}
   else if(f==='cv2'||f==='cv3'){x=-.8-4.2*s.p;z=(f==='cv2'?-1:1)*2.5*s.p;yPiece=top;}
   else if(f==='shuttle'){x=-5;z=s.cart*2.5;yPiece=lower+.08;}
   else if(f==='unload'){x=-5+.75*s.cyl[3];yPiece=lower;}
   else if(f==='cv4'){x=-4.25+8.9*s.p;yPiece=lower;}
   pc.set(s.piece.tall,x,yPiece,z);powered(station,f==='divert');const measure=f==='divert'||f==='cv1'&&s.p>=.34;powered(lo,measure);powered(hi,measure&&s.piece.tall);
  }};
 }
 if(c.scenario===LIFT){
  base(11,10);const story=2.75,deck=.13,top=8.35;const gx=-.8,gz=0;
  // Steel shaft, three landings and travel counterweight; the side and front are open for training visibility.
  for(const x of [-1.4,1.4])for(const z of [-1.26,1.26])box(scene,gx+x,top/2,z, .14,top,.16,steel);
  for(let i=0;i<=3;i++)for(const z of [-1.26,1.26])box(scene,gx,i*story+.13,z,2.95,.13,.14,dark);
  for(let i=0;i<3;i++){const y=deck+i*story;box(scene,gx-2.52,y-.08,.15,2.06,.14,3.35,steel);box(scene,gx,y-.08,2.05,2.75,.14,1.38,steel);for(const x of [-3.37,1.4])box(scene,gx+x,y+.54,2.66,.08,1.08,.08,yellow);}
  for(const x of [-1.1,1.1])box(scene,gx+x,3.98,-.9,.105,7.95,.115,blue);
  box(scene,gx,top+.03,-.52,2.95,.25,1.15,dark);motor(scene,gx-.30,top+.37,-.52,1.25);const pulley=cyl(scene,gx+.75,top+.37,-.52,.40,.40,.18,steel);pulley.rotation.z=Math.PI/2;
  const cab=grp(scene,gx,deck,0);box(cab,0,.08,0,2.14,.16,1.92,blue);box(cab,0,1.98,0,2.14,.14,1.92,steel);box(cab,0,1.04,-.94,2.10,1.78,.08,dark);for(const x of [-1.05,1.05]){box(cab,x,1.05,0,.08,1.86,1.86,glass);box(cab,x,1.05,-.91,.115,1.86,.10,steel);}box(cab,0,1.54,-.87,1.4,.08,.04,white);
  // Sliding door leaves of transparent safety-glass model (educational cutaway).
  const dl=grp(cab,-.49,0,.91),dr=grp(cab,.49,0,.91);
  for(const g of [dl,dr]){box(g,0,1.04,0,.96,1.86,.075,glass);for(const x of [-.45,.45])box(g,x,1.04,0,.06,1.86,.10,steel);box(g,0,.15,0,.96,.08,.09,blue);box(g,0,1.92,0,.96,.08,.09,blue);}
  const landing=[],lights=[];
  for(let i=0;i<3;i++){const y=deck+i*story;const l=grp(scene,gx-.53,y,1.22),r=grp(scene,gx+.53,y,1.22);
   for(const g of [l,r]){box(g,0,1.02,0,1.00,1.87,.046,glass);box(g,0,.11,0,1,.08,.08,steel);box(g,0,1.94,0,1,.09,.08,steel);}
   landing.push([l,r]);box(scene,gx+1.80,y+.94,1.46,.3,.4,.13,black);lights.push(signal(scene,gx+1.80,y+1.45,1.48));label('Piso '+i,gx-2.5,y+1.25,1.15,['I0.4','I1.0','I1.1'][i]);}
  const counter=grp(scene,gx+1.85,deck+story*2,-.77);box(counter,0,.62,0,.43,1.25,.85,dark);for(let i=0;i<6;i++)box(counter,0,.13+i*.19,0,.48,.14,.92,steel);
  const cable1=cyl(scene,gx,4,-.68,.016,.016,1,dark),cable2=cyl(scene,gx+1.85,4,-.77,.018,.018,1,dark);
  cabinet(scene,3.95,.30);label('Quadro EV-301',3.95,2.5,.30);label('Motor / polia',gx,top+.85,-.52,'Q0.0 / Q0.1');
  return {sizeHint:13.6,centerY:4.15,yaw:.24,update(s){if(!s)return;const y=deck+story*s.height;cab.position.y=y;dl.position.x=-.49-.80*s.door;dr.position.x=.49+.80*s.door;counter.position.y=deck+story*(2-s.height);
   const ropeEnd=y+2.10;cable1.position.y=(top+ropeEnd)/2;cable1.scale.y=Math.max(.02,top-ropeEnd);const e=counter.position.y+1.25;cable2.position.y=(top+e)/2;cable2.scale.y=Math.max(.02,top-e);
   for(let i=0;i<3;i++){const at=Math.abs(s.height-i)<1e-6,f=at?s.door:0;landing[i][0].position.x=gx-.53-.80*f;landing[i][1].position.x=gx+.53+.80*f;powered(lights[i],s.calls[i]);}
   pulley.rotation.x=s.height*9.5;
  }};
 }
 throw Error('Célula desconhecida.');
}
