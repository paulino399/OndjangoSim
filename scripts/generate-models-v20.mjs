/** Original detailed engineering-style GLB examples; generated, not manufacturer CAD. */
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mkdir,writeFile} from 'node:fs/promises';
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.();}async readAsDataURL(b){this.result='data:'+b.type+';base64,'+Buffer.from(await b.arrayBuffer()).toString('base64');this.onloadend?.();}};
const materials={steel:new T.MeshStandardMaterial({color:0xb6c4ca,metalness:.86,roughness:.27}),cast:new T.MeshStandardMaterial({color:0x214f6c,metalness:.48,roughness:.46}),dark:new T.MeshStandardMaterial({color:0x23313b,metalness:.3,roughness:.51}),rubber:new T.MeshStandardMaterial({color:0x141d20,metalness:0,roughness:.78}),brass:new T.MeshStandardMaterial({color:0xb19147,metalness:.73,roughness:.35}),cream:new T.MeshStandardMaterial({color:0xbcc4c1,metalness:.4,roughness:.44}),yellow:new T.MeshStandardMaterial({color:0xe6b442,metalness:.2,roughness:.44})};
const mesh=(p,geo,mat,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,materials[mat]);a.position.set(x,y,z);p.add(a);return a;};
const b=(p,w,h,d,x,y,z,m)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,r,h,x,y,z,m,r2=r,n=48)=>mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z);
const axis=(p,r,h,x,y,z,m,n=48)=>{const a=cyl(p,r,h,x,y,z,m,r,n);a.rotation.z=Math.PI/2;return a;};
const ring=(p,r,t,x,y,z,m)=>{const a=mesh(p,new T.TorusGeometry(r,t,12,56),m,x,y,z);a.rotation.y=Math.PI/2;return a;};
const bolt=(p,x,y,z,r=.035)=>{const a=axis(p,r,.045,x,y,z,'steel',6);return a;};
function base(p,w,d){b(p,w,.09,d,0,.045,0,'cast');for(const z of [-d*.42,d*.42]){b(p,w,.11,.08,0,.11,z,'dark');for(const x of [-w*.43,w*.43])cyl(p,.045,.045,x,.19,z,'steel',.045,6);}}
function motor(p,x,y,z,w=.75,r=.23){
 axis(p,r,w,x,y,z,'cast');for(let i=0;i<24;i++){let a=i*Math.PI/12;const k=b(p,w*.90,.045,.055,x,y+Math.cos(a)*r, z+Math.sin(a)*r,'cast');k.rotation.x=a;}
 for(const dx of [-w*.5,w*.5]){axis(p,r*1.1,.10,x+dx,y,z,'steel');ring(p,r*.96,.016,x+dx,y,z,'dark');for(let i=0;i<8;i++){const a=i*Math.PI/4;bolt(p,x+dx+(dx<0?-.055:.055),y+Math.cos(a)*r*.9,z+Math.sin(a)*r*.9,.024);}}
 b(p,w*.38,.17,r*1.12,x,y+r+.05,z,'cast');b(p,w*.42,.035,r*1.3,x,y+r+.15,z,'steel');for(const z2 of [-r*.48,r*.48])b(p,w*.70,.14,.12,x,y-r*.8,z+z2,'cast');b(p,w*.82,.06,r*1.6,x,y-r*.98,z,'steel');
 const fan=new T.Group();fan.name='rotor';fan.position.set(x-w*.58,y,z);p.add(fan);axis(fan,r*.40,.065,0,0,0,'steel');for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const k=b(fan,.040,r*.72,r*.18,0,Math.cos(a)*r*.47,Math.sin(a)*r*.47,'steel');k.rotation.x=a+.23;}ring(p,r*.98,.025,x-w*.62,y,z,'dark');for(let i=0;i<8;i++){const a=i*Math.PI/4;const q=b(p,.026,r*1.95,.016,x-w*.64,y,z,'dark');q.rotation.x=a;}axis(p,r*.23,.20,x+w*.68,y,z,'steel');
 return fan;
}
function pump(){const g=new T.Group();g.name='SK20_Centrifugal_Pump';base(g,1.9,.94);const fan=motor(g,-.45,.42,0,.74,.24);axis(g,.115,.25,.08,.42,0,'steel');axis(g,.12,.17,.10,.42,0,'yellow');
 // Steel volute with an asymmetric discharge neck and cast flange, machined rings, bolts.
 axis(g,.38,.27,.39,.45,0,'cast');axis(g,.33,.10,.54,.45,0,'steel');ring(g,.29,.020,.60,.45,0,'dark');axis(g,.185,.23,.70,.45,0,'steel');axis(g,.24,.055,.82,.45,0,'steel');ring(g,.17,.02,.854,.45,0,'dark');for(let i=0;i<10;i++){let a=i*Math.PI/5;bolt(g,.60,.45+.31*Math.cos(a),.31*Math.sin(a),.028);bolt(g,.85,.45+.208*Math.cos(a),.208*Math.sin(a),.022);}
 cyl(g,.14,.37,.31,.82,0,'cast');cyl(g,.20,.07,.31,1.02,0,'steel');cyl(g,.145,.028,.31,1.07,0,'dark');for(let i=0;i<8;i++){let a=i*Math.PI/4;cyl(g,.023,.047,.31+.17*Math.cos(a),1.08,.17*Math.sin(a),'steel',.023,6);}
 b(g,.25,.19,.52,.45,.16,0,'cast');return {g,clip:spin(fan,'Ventilador em marcha')};}
function valve(){const g=new T.Group();g.name='MV20_Motorised_Valve';const y=.30;axis(g,.115,.90,0,y,0,'steel');for(const x of [-.42,.42]){axis(g,.21,.08,x,y,0,'steel');ring(g,.18,.018,x+Math.sign(x)*.06,y,0,'dark');for(let i=0;i<8;i++){let a=i*Math.PI/4;bolt(g,x+Math.sign(x)*.055,y+.17*Math.cos(a),.17*Math.sin(a),.025);}}
 const body=mesh(g,new T.SphereGeometry(.205,40,28),'cast',0,y,0);body.scale.set(1.05,1,1);cyl(g,.115,.17,0,.51,0,'steel');cyl(g,.16,.06,0,.61,0,'steel');for(const x of [-.12,.12])for(const z of [-.10,.10])cyl(g,.023,.04,x,.65,z,'steel',.023,6);
 b(g,.38,.29,.29,0,.81,0,'cast');b(g,.41,.035,.32,0,.973,0,'steel');for(let i=0;i<7;i++)b(g,.03,.20,.31,-.15+i*.05,.82,0,'dark');b(g,.18,.09,.08,.03,.81,.19,'cream');const lever=new T.Group();lever.name='position_indicator';lever.position.set(0,1.005,0);g.add(lever);b(lever,.30,.055,.08,0,.03,0,'yellow');cyl(lever,.08,.07,0,.035,0,'steel');
 const qs=[new T.Quaternion(),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2)].flatMap(q=>q.toArray());return{g,clip:new T.AnimationClip('Fechar / abrir',1,[new T.QuaternionKeyframeTrack('position_indicator.quaternion',[0,1],qs)])};}
function drive(){let g=new T.Group();g.name='SM20_Electric_Drive';base(g,1.5,.9);let fan=motor(g,0,.50,0,1,.31);return{g,clip:spin(fan,'Rotação do ventilador')};}
function spin(node,name){const t=[0,.25,.5,.75,1],qs=t.flatMap(u=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),u*Math.PI*2).toArray());return new T.AnimationClip(name,1,[new T.QuaternionKeyframeTrack(node.name+'.quaternion',t,qs)]);}
const dir=new URL('../public/models/',import.meta.url);await mkdir(dir,{recursive:true});
for(const [id,make] of [['pump-skid',pump],['smart-valve',valve],['servo-motor',drive]]){const {g,clip}=make();const bytes=await new GLTFExporter().parseAsync(g,{binary:true,animations:[clip],trs:true});await writeFile(new URL(id+'.glb',dir),Buffer.from(bytes));console.log(id,bytes.byteLength);}
