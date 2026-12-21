import {campusZones} from '../../modules/factory/campus.js';
/** Original procedural environment and industrial markings, no external CAD assets. */
export function addCampusEnvironment(T,scene,f){
 const box=(w,h,d,x,y,z,color,roughness=.66,metalness=.1)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness,metalness}));a.position.set(x,y,z);a.castShadow=h>.03;a.receiveShadow=true;scene.add(a);return a;};
 const floorMark=(x,z,w,d,color)=>box(w,.007,d,x,.005,z,color,.82,.02);
 // Open-front steel-framed building; the two front sides are intentionally open for clear viewing.
 box(f.width+.7,5.4,.15,f.width/2,2.7,-.65,0xaab9be);
 box(.15,5.4,f.depth-.4,-.65,2.7,f.depth/2,0xaab9be);
 for(let x=0;x<f.width;x+=.82)box(.025,5.15,.048,x,2.6,-.54,0x899aa3);
 for(let z=0;z<f.depth;z+=.82)box(.048,5.15,.025,-.54,2.6,z,0x899aa3);
 for(let x=1;x<f.width;x+=7.8){box(.22,5.8,.30,x,2.9,-.35,0x28475d,.34,.45);box(.6,.10,.53,x,.06,-.34,0x5b6d79);if(x<f.width-4){box(5.6,1.05,.05,x+2.9,4.0,-.52,0x8db5cb,.23,.1);for(let i=0;i<5;i++)box(.043,1.1,.07,x+.7+i*1.05,4,-.48,0x38536b);}}
 for(let z=1;z<f.depth;z+=7){box(.30,5.8,.22,-.35,2.9,z,0x29495d,.34,.45);if(z<f.depth-4)box(.05,1.05,5.6,-.52,4.0,z+2.7,0x86b2cd,.3,.1);}
 box(f.width+.4,.24,.31,f.width/2,5.42,-.33,0x31516a,.4,.4);box(.31,.24,f.depth+.4,-.33,5.42,f.depth/2,0x31516a,.4,.4);
 // overhead services mounted against the back wall
 box(f.width-.8,.13,.14,f.width/2,3.04,-.30,0x4f819c,.4,.6);
 for(let x=3;x<f.width;x+=8){box(1.7,.095,.35,x,4.7,-.14,0xe6e5d7,.38,.1);box(1.45,.025,.28,x,4.63,-.14,0xf5f2d8,.22,.02);}
 for(const z of campusZones(f)){
  const c=new T.Color(z.color);
  floorMark(z.x+z.w/2,z.z+z.d/2,z.w,z.d,c.clone().multiplyScalar(f.campus?.version===2?.23:.43));
  for(const x of [z.x,z.x+z.w])floorMark(x,z.z+z.d/2,.055,z.d,c);
  for(const zz of [z.z,z.z+z.d])floorMark(z.x+z.w/2,zz,z.w,.055,c);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=132;const ctx=cv.getContext('2d');ctx.fillStyle='#192832';ctx.fillRect(0,0,1024,132);ctx.fillStyle=z.color;ctx.fillRect(0,0,14,132);ctx.font='bold 54px Arial';ctx.textBaseline='middle';ctx.fillStyle='#e7edf1';ctx.fillText(z.name.toUpperCase(),38,66,950);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const label=new T.Mesh(new T.PlaneGeometry(Math.min(z.w*.70,8.5),1.0),new T.MeshBasicMaterial({map:tex,transparent:false}));label.rotation.x=-Math.PI/2;label.position.set(z.x+z.w/2,.019,z.z+.7);scene.add(label);
 }
 // yellow dashed pedestrian corridors and road crossing markings.
 for(let x=1;x<47;x+=1.05){floorMark(x,12.25,.56,.065,0xe0b941);floorMark(x,25.15,.56,.065,0xe0b941);}
 for(let z=1;z<37;z+=1.05){floorMark(31.5,z,.065,.56,0xe0b941);}
 for(let i=0;i<8;i++){floorMark(31.15,27+.25*i,1.15,.12,0xe5e4d4);}
 // service walkway, floor drains and bollards.
 for(let x=2;x<29;x+=3.8){floorMark(x,24.45,.24,.24,0x303a42);for(let i=0;i<3;i++)floorMark(x-.075+i*.075,24.45,.025,.17,0x71838a);}
 for(const [x,z] of [[31.9,28],[31.9,36.8],[46.65,28],[46.65,36.8],[30.4,26.8]]){const b=new T.Mesh(new T.CylinderGeometry(.13,.15,.86,16),new T.MeshStandardMaterial({color:0xe9b937,metalness:.25,roughness:.5}));b.position.set(x,.43,z);b.castShadow=true;scene.add(b);box(.27,.12,.27,x,.61,z,0x242b2e);}
 if(f.campus?.version===2){for(let z=1;z<f.depth-1;z+=1.15)floorMark(48.15,z,.075,.65,0xe0b941);for(let x=1;x<47;x+=1.15)floorMark(x,38.2,.65,.075,0xe0b941);for(let x=49;x<71;x+=1.15)floorMark(x,26.8,.65,.075,0xe0b941);for(let z=28;z<47;z+=1.15)floorMark(64,z,.075,.65,0xe0b941);}
 // Beverages delivery line from buffer to filler; no connection to diesel area.
 const points=[new T.Vector3(23.2,3.1,6.6),new T.Vector3(23.2,3.1,12),new T.Vector3(13.1,3.1,12),new T.Vector3(13.1,3.1,18),new T.Vector3(13.1,2.55,18)];
 const path=new T.CurvePath();for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(points[i-1],points[i]));
 const line=new T.Mesh(new T.TubeGeometry(path,80,.075,12,false),new T.MeshStandardMaterial({color:0xb5c6ce,metalness:.78,roughness:.27}));line.castShadow=true;scene.add(line);
 for(const x of [13.1,23.2]){box(.10,3.10,.10,x,1.55,12.15,0x537586,.44,.55);box(.34,.09,.34,x,.05,12.15,0x6a7e8d);}
 return line;
}
export function studioEnvironment(T,renderer,scene){
 // Light-card equirectangular reflection panorama built locally; PBR metals receive realistic broad highlights.
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256);g.addColorStop(0,'#dfe8eb');g.addColorStop(.38,'#8eabbc');g.addColorStop(.52,'#384b55');g.addColorStop(1,'#667882');ctx.fillStyle=g;ctx.fillRect(0,0,512,256);
 for(const x of [28,154,280,406]){ctx.fillStyle='#fff9e6';ctx.fillRect(x,26,74,15);ctx.fillStyle='#d5ecff';ctx.fillRect(x+10,80,54,23);}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;const pmrem=new T.PMREMGenerator(renderer),target=pmrem.fromEquirectangular(tex);scene.environment=target.texture;scene.environmentIntensity=.62;tex.dispose();pmrem.dispose();return ()=>{scene.environment=null;target.dispose();};
}
