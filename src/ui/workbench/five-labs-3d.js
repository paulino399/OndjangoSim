import {WASH,PACK,STORE,DRILL,WEIGH,FIVE_WASH_POS} from '../../modules/academy/five-labs.js';
// Render only physical plant state. Labels use the existing workspace overlay.
export function buildFiveLab(c,H){
 const {scene,mat,grp,box,cyl,pipe,signal,label,base,cabinet,motor,belt,fence,crate,steel,dark,blue,turq,black,rubber,yellow,green,glass,red,white}=H;
 const cardboard=mat(0xc9a06a,.02,.72),wood=mat(0xac8254,.02,.75),alloy=mat(0xa6b6bd,.7,.33),cyan=mat(0x5bc7e4,.15,.25,{transparent:true,opacity:.35,depthWrite:false}),foam=mat(0xcdeff5,.01,.5,{transparent:true,opacity:.63,depthWrite:false}),gran=mat(0xd3a85d,.05,.78),orange=mat(0xd07f40,.22,.52);
 const glow=(m,on)=>m.emissiveIntensity=on?2.7:0;
 const stand=(x,z,h)=>{box(scene,x,h/2,z,.12,h,.12,steel);box(scene,x,.06,z,.27,.12,.27,dark);};
 const portal=(x,z,w,h,color=blue)=>{const g=grp(scene,x,0,z);for(const k of [-1,1]){box(g,0,h/2,k*w/2,.22,h,.22,color);box(g,0,.06,k*w/2,.38,.12,.4,dark);}box(g,0,h,0,.35,.30,w+.25,color);return g;};
 const photo=(x,z,h,name,tag)=>{stand(x,z,h);box(scene,x,h,z,.19,.16,.20,dark);const led=signal(scene,x,h+.19,z);label(name,x,h+.65,z,tag);return led;};
 const bins=(x,z,color)=>{crate(scene,x,.11,z,color,1.56,1.38);const g=[];for(let i=0;i<6;i++)g.push(box(scene,x+(i%2-.5)*.51,.45+Math.floor(i/2)*.28,z,.48,.23,.49,cardboard));return n=>g.forEach((v,i)=>v.visible=i<Math.min(n,6));};
 const carton=(parent,x=0,y=0,z=0)=>{const g=grp(parent,x,y,z);box(g,0,.055,0,.8,.11,.73,cardboard);for(const i of [-1,1]){box(g,i*.385,.31,0,.055,.60,.73,cardboard);box(g,0,.31,i*.35,.8,.60,.055,cardboard);}return g;};
 if(c.scenario===WASH){
  base(19,11.5);const x0=-7.65,span=15.3,z0=0;
  // Floor-level chain rails wash bay, grated drainage, separate colored treatment arches.
  box(scene,0,.055,0,16.3,.10,3.8,alloy);for(const z of [-1.0,1.0]){box(scene,0,.12,z,16.2,.09,.13,steel);for(let x=-7.8;x<8;x+=.42)box(scene,x,.16,z,.10,.045,.36,dark);}
  for(let x=-7.9;x<8;x+=.36)box(scene,x,.075,-1.7,.025,.04,.42,black);
  const names=['Pré-lavagem','Espuma','Escovas','Enxaguamento','Secagem'],tags=['Q0.1','Q1.0','Q1.1','Q1.2','Q1.3'],colors=[blue,turq,yellow,blue,dark],lamps=[],sprays=[],brushes=[],fans=[];
  for(let i=0;i<5;i++){
   const x=x0+span*FIVE_WASH_POS[i];const g=portal(x,0,3.25,3.24,colors[i]);lamps.push(signal(g,0,3.65,1.45));label(names[i],x,4.06,0,tags[i]);photo(x,1.95,.64,'B'+(i+1),'I1.'+i);
   if(i===2){for(const k of [-1,1]){const br=grp(g,0,1.54,k*1.14);cyl(br,0,0,0,.12,.12,2.52,dark);for(let a=0;a<15;a++){const q=a*Math.PI*2/15;box(br,Math.cos(q)*.34,0,Math.sin(q)*.34,.38,2.28,.13,a%2?blue:turq).rotation.y=-q;}brushes.push(br);}const top=grp(g,0,2.56,0);top.rotation.x=Math.PI/2;cyl(top,0,0,0,.39,.39,1.92,turq);brushes.push(top);
   }else if(i===4){for(const z of [-.85,.85]){const fan=grp(g,0,2.93,z);cyl(fan,0,0,0,.28,.28,.21,dark);for(let k=0;k<4;k++){const a=k*Math.PI/2;box(fan,Math.cos(a)*.14,-.12,Math.sin(a)*.14,.28,.05,.11,steel).rotation.y=-a;}fans.push(fan);}}
   else{const arr=[];for(const z of [-1.15,-.55,0,.55,1.15]){cyl(g,0,3.03,z,.06,.10,.12,steel);const jet=cyl(g,0,2.08,z,.02,.14,1.72,i===1?foam:cyan,12);jet.visible=false;arr.push(jet);}sprays.push([i,arr]);}
  }
  const car=grp(scene,x0,.18,z0),paint=mat(0x296f9d,.50,.29);
  box(car,0,.52,0,2.26,.62,1.31,paint);box(car,-.06,.97,0,1.21,.40,1.12,glass);box(car,-.06,1.14,0,1.16,.11,1.12,paint);box(car,.91,.64,0,.40,.12,1.25,paint);
  for(const z of [-.64,.64])for(const x of [-.72,.72]){const w=cyl(car,x,.23,z,.255,.255,.16,black,20);w.rotation.x=Math.PI/2;const hub=cyl(car,x,.23,z+Math.sign(z)*.09,.135,.135,.028,steel,16);hub.rotation.x=Math.PI/2;}
  for(const z of [-.43,.43]){box(car,1.14,.60,z,.035,.15,.24,white);box(car,-1.14,.58,z,.035,.15,.25,red);}
  const soap=box(car,-.06,1.19,0,1.25,.04,1.17,foam);
  cabinet(scene,-7.3,3.65);label('Quadro de operação',-7.3,2.48,3.65);fence(scene,0,-4.75,16);
  return {sizeHint:18.1,centerY:1.55,yaw:.29,update(s){if(!s)return;car.position.x=x0+span*s.p;soap.visible=s.stage>=2&&s.stage<4;lamps.forEach((v,i)=>glow(v,s.actual[tags[i]]));for(const [i,arr] of sprays)arr.forEach((v,k)=>{v.visible=!!s.actual[tags[i]];v.scale.y=.82+.18*Math.sin(s.time*.02+k);});brushes.forEach((v,i)=>{if(s.actual['Q1.1'])v.rotation.y=s.time*.012*(i%2?-1:1);});fans.forEach(v=>{if(s.actual['Q1.3'])v.rotation.y=s.time*.025;});}};
 }
 if(c.scenario===PACK){
  base(15,10.5);belt(scene,0,0,11.3,1.38,0);const map=p=>-5.45+10.55*p,xf=map(.30),xs=map(.62),xi=map(.83);
  const load=portal(xf,0,1.86,3.0,turq);box(load,0,2.75,0,1.15,.42,1.05,blue);const hopper=cyl(load,0,2.26,0,.49,.21,.56,steel,12);box(load,0,1.94,0,.39,.19,.39,dark);const falling=box(load,0,1.57,0,.30,.34,.29,orange);
  const ledF=signal(load,.15,3.43,.9);label('Alimentador',xf,3.8,0,'Q0.1');
  const seal=portal(xs,0,1.88,2.72,blue);const press=grp(seal,0,2.19,0);box(press,0,0,0,.96,.20,.89,steel);box(press,0,-.13,0,.70,.08,.08,yellow);const ledS=signal(seal,0,3.05,.90);label('Seladora',xs,3.42,0,'Q1.0');
  const inspect=portal(xi,0,1.86,2.42,dark);box(inspect,0,2.24,0,.48,.32,.49,black);cyl(inspect,0,2.04,0,.15,.15,.12,cyan);label('Inspeção',xi,2.97,0,'I1.2');const ledI=signal(inspect,0,2.76,.85);
  const pusher=grp(scene,xi,1.18,-1.38);const rod=cyl(pusher,0,0,0,.15,.15,.58,turq);rod.rotation.x=Math.PI/2;const ram=grp(pusher,0,0,.28);box(ram,0,0,0,.60,.33,.13,yellow);
  const chute=grp(scene,xi,.62,1.70);chute.rotation.x=.24;box(chute,0,0,0,.92,.09,1.74,steel);for(const x of [-.48,.48])box(chute,x,.13,0,.07,.24,1.74,yellow);
  const good=bins(6.05,0,green),bad=bins(xi,3.35,red);label('Conformes',6.0,1.35,0,'Q1.2');label('Refugos',xi,1.3,3.3,'Q1.3');
  const b=carton(scene),items=[];for(let i=0;i<6;i++)items.push(box(b,(i%3-1)*.23,.20,(i<3?-.15:.15),.19,.25,.22,orange));const top=box(b,0,.635,0,.80,.045,.73,cardboard);
  cabinet(scene,-5,2.8);fence(scene,0,-4.1,11);
  return {sizeHint:14.1,centerY:1.25,yaw:.35,update(s){if(!s)return;const badPath=s.phase==='inspect'&&s.actual['Q1.3'],goodPath=s.phase==='inspect'&&s.actual['Q1.2'];b.position.set(goodPath?xi+Math.min(1,s.completed/500)*2.1:map(s.p),.85-(badPath?Math.min(1,s.completed/500)*.5:0),badPath?Math.min(1,s.completed/500)*2.6:0);items.forEach((v,i)=>v.visible=i<s.actualQty);top.visible=s.sealOK;press.position.y=2.2-(s.actual['Q1.0']?Math.min(1,s.seal/700)*.68:0);falling.visible=!!s.actual['Q0.1'];falling.position.y=1.96-(s.feedTime/300)*.84;ram.position.z=.28+(badPath?Math.min(1,s.completed/500)*1.3:0);glow(ledF,s.actual['Q0.1']);glow(ledS,s.actual['Q1.0']);glow(ledI,s.phase==='inspect');good(s.good);bad(s.rejected);}};
 }
 if(c.scenario===STORE){
  base(15,11);const rackZ=-1.85,x0=-5.0,dx=2.12,dy=2.0,deck=.72;
  // Three bays, two levels, pallet beams and cross-bracing.
  for(let i=0;i<=3;i++){const x=x0+dx*(i+.5);for(const z of [rackZ-.84,rackZ+.84]){box(scene,x,2.55,z,.15,5.1,.15,blue);for(let y=.4;y<4.8;y+=.41)box(scene,x,y,z+.09,.035,.08,.025,dark);}box(scene,x,2.5,rackZ,.12,.12,1.85,steel);}
  for(let j=1;j<=2;j++)for(const z of [rackZ-.80,rackZ+.80])box(scene,x0+dx*2,deck+dy*j-.12,z,dx*3+.16,.23,.13,orange);
  const pallet=(p,x,y,z)=>{const g=grp(p,x,y,z);for(let k=0;k<4;k++)box(g,0,.06,(k-1.5)*.31,1.35,.10,.23,wood);for(const k of [-.50,0,.50])box(g,k,-.02,0,.13,.14,1.25,wood);box(g,0,.49,0,1.10,.77,1.04,cardboard);box(g,0,.88,0,.17,.025,1.05,white);return g;};
  const stock=[];for(let i=0;i<6;i++){const x=x0+dx*(i%3+1),y=deck+dy*(Math.floor(i/3)+1);box(scene,x,y-.08,rackZ,1.72,.10,1.56,steel);stock.push(pallet(scene,x,y,rackZ));label('Posição '+(i+1),x,y+.98,rackZ+.94);}
  for(const z of [.10,.86]){box(scene,0,.16,z,13,.12,.12,steel);box(scene,0,.065,z,13,.07,.33,dark);}
  const crane=grp(scene,x0,0,.50);box(crane,0,.29,0,1.48,.32,.96,blue);for(const x of [-.52,.52])for(const z of [-.37,.37]){const w=cyl(crane,x,.16,z,.20,.20,.14,black);w.rotation.x=Math.PI/2;}
  for(const x of [-.46,.46])box(crane,x,2.93,0,.17,5.30,.22,yellow);box(crane,0,5.56,0,1.19,.22,.33,dark);const mast=grp(crane,0,deck,0);box(mast,0,.03,0,1.15,.18,.78,steel);
  const forks=grp(mast,0,0,-.20);for(const x of [-.40,.40])box(forks,x,.04,-.64,.14,.12,1.28,yellow);
  const load=pallet(mast,0,.15,-.63);
  motor(crane,0,.42,.50,.78);
  belt(scene,x0,2.6,2.4,1.38,Math.PI/2);label('Cais de transferência',x0,1.65,2.75,'Q1.4');cabinet(scene,5.8,2.80);label('Quadro AS/RS',5.8,2.45,2.8);fence(scene,0,-4.55,11.5);
  label('Transelevador X/Y',x0,6.0,.50,'AI0 / AI1');
  return {sizeHint:14.6,centerY:2.55,yaw:.22,update(s){if(!s)return;crane.position.x=x0+dx*s.x;mast.position.y=deck+dy*s.y;forks.position.z=-.20-1.56*s.fork;load.position.z=-.63-1.56*s.fork;load.visible=!!s.carry;stock.forEach((g,i)=>g.visible=!!s.slots[i]);}};
 }
 if(c.scenario===DRILL){
  base(13,9.5);belt(scene,0,0,10.2,1.35,0);
  const cell=portal(0,0,2.15,3.94,blue);
  for(const z of [-1.08,1.08]){box(cell,0,2.08,z,1.45,.14,.13,steel);}box(cell,0,3.36,0,1.27,.20,1.8,dark);
  const spindle=grp(cell,0,3.05,0);cyl(spindle,0,.22,0,.25,.25,.56,blue,24);cyl(spindle,0,-.15,0,.16,.16,.22,steel);const bit=grp(spindle,0,-.45,0);cyl(bit,0,-.17,0,.055,.05,.53,steel,12);for(let i=0;i<6;i++){const g=box(bit,0,-.38+i*.09,0,.15,.045,.048,dark);g.rotation.y=i*.6;}
  const clamps=[];for(const k of [-1,1]){const g=grp(scene,0,1.02,k*1.02);box(g,0,0,0,.37,.31,.43,turq);const moving=grp(g,0,0,-k*.20);box(moving,0,0,-k*.15,.50,.22,.16,yellow);clamps.push([moving,k]);}
  const pc=grp(scene,-4.9,.85,0);box(pc,0,.165,0,.80,.33,.67,alloy);const hole=cyl(pc,0,.335,0,.085,.085,.012,black,16);hole.visible=false;label('Célula de furação',0,4.37,0,'Q1.0 / Q1.1');
  const sensor=photo(0,.92,1.38,'Fixação','I1.1'),light=signal(scene,.8,4.25,.78);const out=bins(5.65,0,green);label('Peças concluídas',5.6,1.35,0,'Q0.0');cabinet(scene,-4.25,2.75);fence(scene,0,-3.85,9.5);
  return {sizeHint:12.9,centerY:1.73,yaw:.35,update(s){if(!s)return;pc.position.x=-4.9+9.8*s.p;spindle.position.y=3.05-1.35*s.tool;bit.rotation.y=s.spindle;hole.visible=s.done;clamps.forEach(([g,k])=>g.position.z=-k*(.20+.55*s.clamp));glow(sensor,s.clamp>=1);glow(light,s.actual['Q1.0']);out(s.good);}};
 }
 if(c.scenario===WEIGH){
  base(14,10);belt(scene,0,0,10.65,1.36,0);const x=-5+10*.52;
  for(const dx of [-1.32,1.32])for(const z of [-1.08,1.08])stand(x+dx,z,4.13);
  const silo=grp(scene,x,0,0);cyl(silo,0,4.10,0,.88,.88,2.18,steel,40);cyl(silo,0,2.83,0,.88,.20,.88,steel,32);cyl(silo,0,5.23,0,.70,.88,.13,blue,32);cyl(silo,0,2.29,0,.19,.19,.21,dark);
  // Two parallel gates feed the same container.
  const gateA=box(silo,-.24,2.07,0,.39,.23,.38,turq),gateB=box(silo,.24,2.07,0,.29,.23,.30,blue);
  const streamA=cyl(silo,-.24,1.56,0,.16,.07,.82,gran,16),streamB=cyl(silo,.24,1.56,0,.075,.035,.82,gran,12);
  box(scene,x,.79,0,1.52,.09,1.25,blue);for(const z of [-.46,.46])box(scene,x,.71,z,1.04,.10,.15,steel);
  const readout=grp(scene,x-.98,1.29,-.92);box(readout,0,0,0,.61,.41,.13,black);box(readout,0,0,.075,.43,.20,.025,mat(0x57d4ae,.1,.25,{emissive:0x39c59e,emissiveIntensity:.3}));
  label('Silo de granulado',x,5.72,0);label('Dosagem rápida',x-.85,2.82,-.6,'Q0.1');label('Dosagem fina',x+.85,2.82,.6,'Q1.0');label('Célula de carga',x,1.55,-.92,'AI0');
  const pc=carton(scene);const fill=cyl(pc,0,.14,0,.32,.32,.08,gran,18);
  const good=bins(5.8,0,green),bad=bins(x,3.2,red);label('Doses conformes',5.8,1.36,0,'Q1.2');label('Doses rejeitadas',x,1.35,3.2,'Q1.3');
  const chute=grp(scene,x,.63,1.70);chute.rotation.x=.22;box(chute,0,0,0,1.05,.09,1.7,steel);for(const k of [-1,1])box(chute,k*.55,.11,0,.08,.24,1.7,yellow);
  cabinet(scene,-4.8,2.65);fence(scene,0,-4.3,11);
  return {sizeHint:14.5,centerY:2.40,yaw:.34,update(s){if(!s)return;const badPath=s.phase==='settle'&&s.actual['Q1.3'];pc.position.set(badPath?x:-5+10*s.p,.85-(badPath?Math.min(1,s.completed/600)*.48:0),badPath?Math.min(1,s.completed/600)*2.8:0);fill.visible=s.mass>0;fill.scale.y=Math.max(.02,Math.min(1,s.mass/3100)*5.5);fill.position.y=.12+fill.scale.y*.04;streamA.visible=!!s.actual['Q0.1'];streamB.visible=!!s.actual['Q1.0'];gateA.position.x=-.24-(streamA.visible?.10:0);gateB.position.x=.24+(streamB.visible?.10:0);good(s.good);bad(s.rejected);}};
 }
 throw Error('Laboratório industrial desconhecido.');
}
