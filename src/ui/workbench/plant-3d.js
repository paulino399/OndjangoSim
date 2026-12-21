import {industrialMesh} from './factory-models.js';
import {hardwareMesh} from './hardware-3d.js';
import {FACTORY_TYPES} from '../../modules/factory/index.js';
const material=(T,c,m=.3)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:.43});
const box=(T,w,h,d,c)=>new T.Mesh(new T.BoxGeometry(w,h,d),material(T,c));
const cyl=(T,r,len,c)=>new T.Mesh(new T.CylinderGeometry(r,r,len,28),material(T,c,.65));
export function cylinderMesh(T){
 const g=new T.Group(),body=box(T,1.9,.51,.51,0x829eaa);body.position.y=.6;g.add(body);
 for(const x of [-.98,.98]){const flange=box(T,.14,.67,.67,0x334a54);flange.position.set(x,.60,0);g.add(flange);for(const y of [.37,.83])for(const z of [-.23,.23]){const bolt=cyl(T,.035,.08,0xaec0c8);bolt.rotation.z=Math.PI/2;bolt.position.set(x+Math.sign(x)*.085,y,z);g.add(bolt);}}
 const rod=cyl(T,.105,1.20,0xc0cbd2);rod.rotation.z=Math.PI/2;rod.position.set(1.40,.60,0);g.add(rod);const end=cyl(T,.17,.13,0x687a83);end.rotation.z=Math.PI/2;end.position.set(2.02,.60,0);g.add(end);
 for(const x of [-.70,.70]){let m=cyl(T,.065,.30,0x246ca0);m.position.set(x,.97,0);g.add(m);const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x,1.1,0),new T.Vector3(x,1.18,-.3),new T.Vector3(x,.3,-.56)]),20,.035,8,false),material(T,0x238bbd,.03));g.add(tube);}
 const base=box(T,2.4,.08,.82,0x24658c);base.position.set(.13,.04,0);g.add(base);g.userData.setPosition=v=>{rod.position.x=1.05+Math.max(0,Math.min(1,v||0))*.8;end.position.x=rod.position.x+.62;};g.userData.setPosition(0);return g;
}
export function pneumaticMesh(T,config){const g=new T.Group(),c=cylinderMesh(T);g.add(c);const valve=industrialMesh(T,{type:'valve',id:'pneu-valve',width:1,depth:.65,height:1.05});valve.scale.setScalar(.66);valve.position.set(0,0,-1);g.add(valve);g.userData.update=st=>{c.userData.setPosition(st?.position/Math.max(1,config.stroke));if(valve.userData.indicator)valve.userData.indicator.material.emissive.set(st?.aBar>.5||st?.bBar>.5?0x38bf9b:0x172c27);};return g;}
export function plantMesh(T,equip){
 const g=new T.Group(),models=new Map(),types={conveyor:'conveyor',tank:'tank',pump:'pump',valve:'valve'},ref={motor:'M3',fan:'M3',lamp:'HL',button:'SB',emergency:'EST',sensor:'BI',temperature:'BT',level:'BL'};
 const cols=Math.max(1,Math.min(5,Math.ceil(Math.sqrt(equip.length))));equip.forEach((eq,i)=>{let model;if(eq.type==='cylinder')model=cylinderMesh(T);else if(types[eq.type]){const t=types[eq.type],size=FACTORY_TYPES[t].size;model=industrialMesh(T,{type:t,id:eq.id,width:size[0],depth:size[1],height:size[2],capacity:100,initialLevel:eq.initial||0});}else model=hardwareMesh(T,ref[eq.type]||'CPU');const bbox=new T.Box3().setFromObject(model),sz=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3());const scale=1.6/Math.max(sz.x,sz.y,sz.z,.1);model.position.set(-center.x,-bbox.min.y,-center.z);const wrap=new T.Group();wrap.add(model);wrap.scale.setScalar(scale);wrap.position.set((i%cols)*2.1,0,Math.floor(i/cols)*2.0);g.add(wrap);const lamp=cyl(T,.065,.08,0x1f7152);lamp.position.set(wrap.position.x+.83,.12,wrap.position.z+.66);g.add(lamp);let part;if(eq.type==='conveyor'){part=box(T,.28,.26,.23,0xb4844d);part.position.set(-.6,.47,0);wrap.add(part);}models.set(eq.id,{model,lamp,part,eq});});
 g.userData.update=state=>{for(const [id,o] of models){const st=state?.[id]||{value:o.eq.initial,on:false};const ratio=Math.max(0,Math.min(1,(st.value||0)/100));o.model.userData.setLevel?.(ratio);o.model.userData.setPosition?.(ratio);if(o.part)o.part.position.x=-.65+ratio*1.3;o.lamp.material.color.set(st.on?0x42c48c:0x53656c);o.lamp.material.emissive.set(st.on?0x25a867:0x000000);}};return g;
}
