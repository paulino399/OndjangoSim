import {inspectModel} from './format.js';
import {modelBytes} from './store.js';
import * as T from '../../../public/vendor/three/three.module.js';
import {GLTFLoader} from '../../../public/vendor/three/loaders/GLTFLoader.js';
export function disposeModel(obj){const geo=new Set(),mats=new Set(),tex=new Set();obj.traverse(n=>{if(n.geometry)geo.add(n.geometry);for(const m of Array.isArray(n.material)?n.material:[n.material])if(m){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}});for(const g of geo)g.dispose();for(const t of tex){t.source?.data?.close?.();t.dispose();}for(const m of mats)m.dispose();}
export async function parseModel(bytes,name){
 const info=inspectModel(bytes,name);
 const manager=new T.LoadingManager();manager.setURLModifier(u=>{if(!u.startsWith('data:')&&!u.startsWith('blob:'))throw Error('Recurso externo bloqueado.');return u;});
 const loader=new GLTFLoader(manager);const gltf=await loader.parseAsync(bytes,'');
 let meshCount=0;gltf.scene.traverse(n=>{if(n.isMesh){meshCount++;n.castShadow=true;n.receiveShadow=true;}if(n.isLight||n.isCamera)n.visible=false;});
 const b=new T.Box3().setFromObject(gltf.scene),dim=b.getSize(new T.Vector3());
 if(!meshCount||b.isEmpty()||![dim.x,dim.y,dim.z].every(Number.isFinite)||Math.max(dim.x,dim.y,dim.z)<.00001){disposeModel(gltf.scene);throw Error('O GLB não tem uma geometria utilizável.');}
 return {gltf,info};
}
export async function verifyModel(bytes,name){const {gltf}=await parseModel(bytes,name);disposeModel(gltf.scene);}
export function fitModel(model,o,asset){
 const root=new T.Group(),oriented=new T.Group();root.add(oriented);oriented.add(model);oriented.rotation.y=asset.rotation*Math.PI/180;root.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(oriented),dim=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),scale=[o.width/Math.max(.00001,dim.x),o.height/Math.max(.00001,dim.y),o.depth/Math.max(.00001,dim.z)];
 if(asset.fit==='uniform')root.scale.setScalar(Math.min(...scale));else root.scale.set(...scale);
 oriented.position.set(-c.x,-b.min.y,-c.z);root.updateMatrixWorld(true);return root;
}
export async function customVisual(o){
 const asset=o.asset,{name,bytes,m}=await modelBytes(asset.id),{gltf,info}=await parseModel(bytes,name),model=fitModel(gltf.scene,o,asset),clip=asset.clip>=0?gltf.animations[asset.clip]:null;
 const mixer=clip?new T.AnimationMixer(gltf.scene):null,action=mixer?mixer.clipAction(clip):null,mode=asset.mode||m.mode||'loop';if(action)action.play();
 return {model,info,animate(clock,on,position){if(!action||!clip?.duration)return;const t=mode==='state'?Math.min(Math.max(0,clip.duration-1e-5),(Number.isFinite(position)?Math.max(0,Math.min(1,position)):on?1:0)*clip.duration):Math.max(0,clock)%clip.duration;action.reset().play();mixer.setTime(t);},dispose(){mixer?.stopAllAction();disposeModel(model);}};
}
