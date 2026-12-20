const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import {writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:480,height:320}});
await page.goto((process.env.MODEL_RENDER_URL||'http://127.0.0.1:5188'));
await page.goto((process.env.MODEL_RENDER_URL||'http://127.0.0.1:5188')+'/public/favicon.svg');
const names=await page.evaluate(async()=>{
 const T=await import('/public/vendor/three/three.module.js'),{hardwareMesh,disposeObject}=await import('/src/ui/workbench/hardware-3d.js'),{industrialMesh}=await import('/src/ui/workbench/factory-models.js'),{FACTORY_TYPES,createObject}=await import('/src/modules/factory/index.js'),{COMPONENTS}=await import('/src/data/components.js');
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(480,320);r.setClearColor(0x293740);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.19;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 let scene=new T.Scene();scene.add(new T.HemisphereLight(0xe4f2ff,0x344653,2.1));let sun=new T.DirectionalLight(0xfff0d7,3.8);sun.position.set(3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3});sun.shadow.normalBias=.018;scene.add(sun);const fill=new T.DirectionalLight(0xb8d8ff,1.4);fill.position.set(-4,2,-3);scene.add(fill);const cam=new T.PerspectiveCamera(36,1.5,.04,80);cam.position.set(2.15,1.75,3.15);cam.lookAt(0,0,0);
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x33444f,roughness:.89}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 window.captureModel=(family,id)=>{let g=family==='hardware'?hardwareMesh(T,id):industrialMesh(T,createObject(id));const bbox=new T.Box3().setFromObject(g),sz=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3()),scale=1.75/Math.max(sz.x,sz.y,sz.z,.1);g.position.sub(center);let display=new T.Group();display.add(g);display.scale.setScalar(scale);scene.add(display);floor.position.y=-sz.y*scale/2-.035;r.render(scene,cam);let data=r.domElement.toDataURL('image/webp',.88);scene.remove(display);disposeObject(display);return data.slice(data.indexOf(',')+1);};return {hardware:COMPONENTS.map(c=>c.id),factory:Object.keys(FACTORY_TYPES)};
});
for(const [family,ids] of Object.entries(names)){await mkdir(new URL('public/'+family+'/',root),{recursive:true});for(const id of ids){const data=await page.evaluate(([family,id])=>window.captureModel(family,id),[family,id]);await writeFile(new URL('public/'+family+'/'+id+'.webp',root),Buffer.from(data,'base64'));}console.log(family,ids.length);}
await browser.close();
