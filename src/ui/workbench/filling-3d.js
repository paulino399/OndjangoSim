/** Original procedural 3D bottling cell. Geometry is independent of the PLC engine. */
export function mountFilling(stage,state,{onStatus=()=>{}}={}){
 let latest=state,disposed=false,renderer,scene,camera,resize,raf=0,mode='iso',zoom=1,angle=.12,draw2D=null,groups=[],stream,rollers=[],valveLight,sensorLight,env;
 let T;
 const renderFallback=()=>{
  if(disposed||draw2D)return;
  stage.replaceChildren();const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Vista funcional 2D da estação de enchimento');stage.append(canvas);
  draw2D=()=>{const w=stage.clientWidth||800,h=stage.clientHeight||350,ratio=Math.min(devicePixelRatio||1,2);canvas.width=w*ratio;canvas.height=h*ratio;canvas.style.width=w+'px';canvas.style.height=h+'px';const g=canvas.getContext('2d');g.scale(ratio,ratio);
   const z=Math.min(w/11.2,h/4.5),X=x=>w/2+x*z,Y=y=>h*.79-y*z;
   const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1b4755');bg.addColorStop(1,'#0b1724');g.fillStyle=bg;g.fillRect(0,0,w,h);
   const rect=(x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(X(x),Y(y+hh),ww*z,hh*z);};
   rect(-5.3,-.44,10.6,.44,'#8293a5');rect(-5.3,-.05,10.6,.12,'#273b45');for(let i=-5.1;i<5.2;i+=.23)rect(i+((latest?.travel||0)%.23),-.04,.035,.11,'#67737d');
   rect(-3.2,0,.13,3.8,'#afbec9');rect(3.1,0,.13,3.8,'#afbec9');rect(-3.2,3.5,6.45,.29,'#697c91');rect(-.3,2.5,.6,1.05,'#15776d');rect(-.08,2.0,.16,.5,'#c7dce3');
   for(const bottle of latest?.bottles||[]){const x=bottle.x;g.save();g.translate(X(x),Y(0));g.scale(z,-z);g.beginPath();g.moveTo(-.45,0);g.lineTo(.45,0);g.lineTo(.45,1.35);g.quadraticCurveTo(.45,1.58,.15,1.73);g.lineTo(.15,2);g.lineTo(-.15,2);g.lineTo(-.15,1.73);g.quadraticCurveTo(-.45,1.58,-.45,1.35);g.closePath();g.save();g.clip();g.fillStyle='#82d5ee33';g.fillRect(-.5,0,1,2);g.fillStyle='#e99c2c';g.fillRect(-.46,0,.92,1.45*bottle.fill);g.restore();g.strokeStyle='#c8eaf0';g.lineWidth=.035;g.stroke();g.restore();}
   rect(-.15,.06,.3,.4,latest?.valve?'#29cfa4':'#19333b');rect(-.1,.2,.2,.08,latest?.valve?'#c3fff4':'#627b83');
   if(latest?.valve)rect(-.035,1.1,.07,.94,'#f9b648');
  };draw2D();onStatus('Vista funcional 2D · WebGL indisponível');
 };
 (async()=>{try{
  T=await import('/public/vendor/three/three.module.js');if(disposed)return;
  renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0x102331);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();scene.background=new T.Color(0x102331);
  camera=new T.OrthographicCamera(-6,6,3,-3,.1,80);
  scene.add(new T.HemisphereLight(0xccefff,0x263645,1.8));
  const key=new T.DirectionalLight(0xfff3dd,2.9);key.position.set(-4,8,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:25});key.shadow.normalBias=.035;scene.add(key);
  const rim=new T.DirectionalLight(0x6ddfff,2.3);rim.position.set(1,5,-5);scene.add(rim);const side=new T.DirectionalLight(0xd2e6ff,1.9);side.position.set(7,4,2);scene.add(side);
  // Studio-like reflection strips provide highlights on the steel and transparent shells.
  const texCanvas=document.createElement('canvas');texCanvas.width=512;texCanvas.height=256;const ctx=texCanvas.getContext('2d');ctx.fillStyle='#425969';ctx.fillRect(0,0,512,256);const grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#d7e8f4');grad.addColorStop(.4,'#537489');grad.addColorStop(1,'#172431');ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);ctx.fillStyle='#f0fbff';ctx.fillRect(64,20,45,138);ctx.fillRect(310,16,30,162);ctx.fillStyle='#92dcfb';ctx.fillRect(440,38,12,120);const tex=new T.CanvasTexture(texCanvas);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;const pmrem=new T.PMREMGenerator(renderer);env=pmrem.fromEquirectangular(tex);scene.environment=env.texture;scene.environmentIntensity=.85;tex.dispose();pmrem.dispose();
  const mat=(color,metalness=0,roughness=.45,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const steel=mat(0xb7c7ce,.78,.26),darkSteel=mat(0x536e7c,.65,.3),blue=mat(0x225472,.55,.35),black=mat(0x18272c,.15,.65),rubber=mat(0x263739,.06,.83),teal=mat(0x087864,.5,.31),floor=mat(0x283e4a,.18,.7),wall=mat(0x1b3444,.15,.75),bolt=mat(0x9eaeb7,.65,.23),orange=mat(0xffa126,.05,.22,{emissive:0xd67400,emissiveIntensity:.13});
  const mesh=(g,m,p,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
  const box=(p,x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
  const cyl=(p,x,y,z,rt,rb,h,m,n=24)=>mesh(new T.CylinderGeometry(rt,rb,h,n),m,p,x,y,z);
  const tor=(p,x,y,z,r,t,m)=>{const o=mesh(new T.TorusGeometry(r,t,8,48),m,p,x,y,z);o.rotation.x=Math.PI/2;return o;};
  box(scene,0,-.08,0,38,.16,18,floor);box(scene,0,3,-3.15,29,6,.22,wall);
  for(let i=-9;i<=9;i+=1.2)box(scene,i,3,-2.98,.039,6,.035,darkSteel);
  box(scene,0,4.7,-2.84,16,.09,.13,steel);
  for(const x of [-4.6,4.6])box(scene,x,4.64,-2.75,2.8,.12,.17,mat(0xb6efff,0,.5,{emissive:0x84d8fa,emissiveIntensity:1.2}));
  // Steel conveyor. Belt marker geometry moves with the process position.
  box(scene,0,.75,0,11.8,.27,1.75,blue);box(scene,0,.92,0,11.7,.12,1.45,rubber);
  for(const z of [-.79,.79]){
   box(scene,0,.84,z,11.9,.18,.14,steel);
   box(scene,0,.61,z,11.85,.13,.12,darkSteel);
   for(let x=-5.5;x<=5.5;x+=.64){const b=cyl(scene,x,.84,z+(z>0?.09:-.09),.045,.045,.07,bolt,10);b.rotation.x=Math.PI/2;}
  }
  for(const x of [-5,-2.55,0,2.55,5])for(const z of [-.66,.66]){box(scene,x,.32,z,.11,.67,.11,steel);box(scene,x,.035,z,.26,.07,.28,darkSteel);}
  for(let i=0;i<55;i++){let x=-5.72+i*.213;rollers.push(box(scene,x,.988,0,.045,.025,1.43,darkSteel));}
  // Motor, reducer and coupling.
  const motor=new T.Group();motor.position.set(-4.75,.65,.99);scene.add(motor);const m=cyl(motor,0,0,0,.31,.31,.59,blue);m.rotation.z=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const o=box(motor,0,Math.cos(a)*.265,Math.sin(a)*.265,.58,.08,.08,darkSteel);o.rotation.x=a;}
  box(motor,.43,.01,0,.31,.44,.47,darkSteel);cyl(motor,-.34,0,0,.19,.19,.075,steel).rotation.z=Math.PI/2;
  // Machine gantry and valve with sanitary fittings.
  for(const x of [-2.65,2.65]){for(const z of [-.88,.88]){box(scene,x,2.25,z,.13,2.64,.13,steel);box(scene,x,.92,z,.27,.11,.26,darkSteel);box(scene,x,3.55,z,.26,.2,.27,blue);}box(scene,x,3.55,0,.18,.22,1.98,darkSteel);}
  box(scene,0,3.6,.04,5.5,.25,.25,blue);box(scene,0,3.77,.04,5.5,.09,.22,steel);
  box(scene,0,3.39,.02,.72,.25,.51,steel);cyl(scene,0,3.05,0,.36,.36,.45,teal);cyl(scene,0,3.3,0,.40,.4,.105,steel);cyl(scene,0,2.8,0,.29,.29,.13,steel);cyl(scene,0,2.65,0,.13,.18,.22,steel);cyl(scene,0,2.47,0,.066,.066,.19,steel);
  cyl(scene,0,4.02,0,.112,.112,.8,steel);const feed=cyl(scene,1.72,4.36,0,.095,.095,3.5,steel);feed.rotation.z=Math.PI/2;
  valveLight=mat(0x238b72,.1,.3,{emissive:0x055c44,emissiveIntensity:.3});box(scene,.27,3.08,.33,.13,.14,.08,valveLight);
  // Photoelectric sensor in the foreground, transmitter and reflector behind.
  for(const z of [1.01,-1.01]){box(scene,0,1.13,z,.075,.46,.075,steel);box(scene,0,1.39,z,.31,.29,.20,black);}
  sensorLight=mat(0x2a5b56,.1,.3,{emissive:0x14554e,emissiveIntensity:.25});box(scene,0,1.42,1.125,.19,.065,.025,sensorLight);box(scene,0,1.31,1.126,.12,.05,.025,mat(0xfab556,.05,.45));
  stream=cyl(scene,0,1.78,0,.034,.045,1.25,orange);stream.castShadow=false;stream.visible=false;
  // Clear original bottle geometry with translucent shell and amber liquid mesh.
  const glass=new T.MeshPhysicalMaterial({color:0xb6e5ed,metalness:.06,roughness:.13,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide,clearcoat:1,clearcoatRoughness:.1});
  const edge=new T.MeshStandardMaterial({color:0xb9e8ef,metalness:.18,roughness:.2,transparent:true,opacity:.76,depthWrite:false});
  const liquid=mat(0xde6b05,.04,.21,{emissive:0xb54e00,emissiveIntensity:.16});
  const profile=[[0,0],[.32,0],[.40,.035],[.43,.13],[.43,1.02],[.423,1.12],[.39,1.22],[.30,1.33],[.185,1.42],[.145,1.53],[.145,1.62],[.15,1.67],[.13,1.70]].map(([x,y])=>new T.Vector2(x,y));
  const geo=new T.LatheGeometry(profile,48);
  const glint=new T.MeshBasicMaterial({color:0xd9f4ff,transparent:true,opacity:.38,depthWrite:false});const glintPath=(sign)=>new T.TubeGeometry(new T.CatmullRomCurve3([[sign*.28,.14,.31],[sign*.34,.40,.25],[sign*.34,.90,.25],[sign*.30,1.15,.22],[sign*.12,1.46,.12]].map(p=>new T.Vector3(...p))),22,.012,5,false);const glintLeft=glintPath(-1),glintRight=glintPath(1);
  for(let i=0;i<7;i++){
   const group=new T.Group();group.position.y=1.005;scene.add(group);const shell=mesh(geo,glass,group,0,0,0);shell.castShadow=false;shell.renderOrder=3;
   mesh(glintLeft,glint,group,0,0,0).castShadow=false;mesh(glintRight,glint,group,0,0,0).castShadow=false;
   tor(group,0,1.67,0,.145,.019,edge);tor(group,0,1.59,0,.15,.012,edge);tor(group,0,.06,0,.36,.018,edge);
   // Subtle mould seam / calibrated marks on the front.
   for(let n=0;n<6;n++)box(group,-.23,.25+n*.135,.36,.10,.018,.012,edge);
   const fluid=mesh(new T.CylinderGeometry(.397,.385,1.17,40),liquid,group,0,.585,0);fluid.castShadow=false;
   const surface=mesh(new T.CylinderGeometry(.397,.397,.018,40),mat(0xf79a15,.04,.2),group,0,0,0);surface.castShadow=false;
   groups.push({group,fluid,surface});
  }
  stage.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label','Estação de enchimento 3D interativa');renderer.domElement.tabIndex=0;
  const setCamera=()=>{if(!camera)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),aspect=w/h,vertical=Math.max(4.65,(aspect<2?6.6:10.6)/aspect)*zoom;camera.left=-vertical*aspect/2;camera.right=vertical*aspect/2;camera.top=vertical/2;camera.bottom=-vertical/2;
   if(mode==='top'){camera.position.set(0,15,.01);camera.up.set(0,0,-1);camera.lookAt(0,0,0);}else{camera.up.set(0,1,0);camera.position.set(Math.sin(angle)*13,mode==='walk'?3.3:5.6,Math.cos(angle)*13);camera.lookAt(0,2.55,0);}camera.updateProjectionMatrix();};
  function size(){renderer.setSize(Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight),false);setCamera();}
  resize=new ResizeObserver(size);resize.observe(stage);size();
  let pointer=null;renderer.domElement.addEventListener('pointerdown',e=>{pointer=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);});renderer.domElement.addEventListener('pointermove',e=>{if(pointer===null)return;angle=Math.max(-.8,Math.min(.8,angle+(pointer-e.clientX)*.006));pointer=e.clientX;mode='iso';setCamera();});renderer.domElement.addEventListener('pointerup',()=>pointer=null);renderer.domElement.addEventListener('pointercancel',()=>pointer=null);renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.7,zoom*(e.deltaY>0?1.08:.93)));setCamera();},{passive:false});
  let last=0;
  const draw=(now=0)=>{if(disposed)return;if(now-last>=32){
   const f=latest;for(let i=0;i<groups.length;i++){const {group,fluid,surface}=groups[i],b=f?.bottles[i];group.visible=!!b;if(!b)continue;group.position.x=b.x;const h=Math.max(.001,b.fill)*1.17;fluid.visible=b.fill>.001;fluid.scale.y=h/1.17;fluid.position.y=.035+h/2;surface.visible=fluid.visible;surface.position.y=.035+h;}
   for(let i=0;i<rollers.length;i++)rollers[i].position.x=-5.72+((i*.213+(f?.travel||0))%11.5);
   stream.visible=!!f?.valve;const current=f?.bottles.find(b=>b.x>=-.18&&b.x<=.36);const bottom=1.04+1.17*(current?.fill||0),length=Math.max(.08,2.46-bottom);stream.scale.y=length/1.25;stream.position.y=bottom+length/2;valveLight.emissiveIntensity=f?.valve?2.3:.2;sensorLight.emissiveIntensity=f?.sensor?2.7:.3;
   renderer.render(scene,camera);last=now;
  }raf=requestAnimationFrame(draw);};draw();onStatus('Three.js · 3D em tempo real');
  recamera=setCamera;
 }catch(error){renderer?.dispose();renderer=null;renderFallback();}})();
 let recamera=()=>{};
 return {update(s){latest=s;if(draw2D)draw2D();},camera(cmd){if(cmd==='fullscreen'){if(document.fullscreenElement)document.exitFullscreen?.();else stage.parentElement.requestFullscreen?.();return;}if(cmd==='top'||cmd==='iso'||cmd==='walk')mode=cmd;else if(cmd==='in')zoom=Math.max(.65,zoom*.85);else if(cmd==='out')zoom=Math.min(1.7,zoom*1.18);recamera();},dispose(){disposed=true;cancelAnimationFrame(raf);resize?.disconnect();if(scene){const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.isMesh){gs.add(o.geometry);ms.add(o.material);}});for(const g of gs)g.dispose();for(const m of ms)m.dispose();}env?.dispose();renderer?.dispose();renderer?.forceContextLoss();}};
}
