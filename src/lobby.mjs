// O estudo usa a mesma versão local do Three.js que a partida.


export async function createLobby(host, THREE) {
  const manifest=await fetch('./assets/lobby-scene.json').then(r=>{
    if(!r.ok)throw new Error('Cena indisponível');
    return r.json();
  });
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x101217);
  const camera=new THREE.PerspectiveCamera(38,1,.1,30);
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,manifest.renderer.pixelRatio));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=manifest.renderer.exposure;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  host.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(manifest.lights.fill.sky,manifest.lights.fill.ground,manifest.lights.fill.intensity));
  const key=new THREE.DirectionalLight(manifest.lights.key.color,manifest.lights.key.intensity);
  key.position.fromArray(manifest.lights.key.position);scene.add(key);
  const rim=new THREE.DirectionalLight(manifest.lights.rim.color,manifest.lights.rim.intensity);
  rim.position.fromArray(manifest.lights.rim.position);scene.add(rim);
  const background=new THREE.Group();scene.add(background);
  const backdrop=await new THREE.TextureLoader().loadAsync('./assets/menu-rooftop.webp');
  backdrop.colorSpace=THREE.SRGBColorSpace;
  const panorama=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshBasicMaterial({map:backdrop,color:0x555565}));
  panorama.position.set(0,2,-6);background.add(panorama);
  const columns=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,2.8,.12),new THREE.MeshStandardMaterial({color:0x17191e,roughness:.85}),4);
  const transform=new THREE.Object3D();
  for(let i=0;i<4;i++){
    transform.position.set((i-1.5)*1.8,1.4,-2.5);transform.updateMatrix();columns.setMatrixAt(i,transform.matrix);
  }
  columns.computeBoundingSphere();columns.computeBoundingBox();background.add(columns);
  const materialLoader=new THREE.TextureLoader();
  const [concreteColor,concreteNormal,concreteRoughness]=await Promise.all([
    materialLoader.loadAsync('./assets/materials/concrete-color.jpg'),
    materialLoader.loadAsync('./assets/materials/concrete-normal.jpg'),
    materialLoader.loadAsync('./assets/materials/concrete-roughness.jpg')
  ]);
  concreteColor.colorSpace=THREE.SRGBColorSpace;
  for(const map of [concreteColor,concreteNormal,concreteRoughness]){
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.repeat.set(8/3,8/3); // A captura original representa uma área de 3 × 3 metros.
    map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  }
  const concrete=new THREE.MeshPhysicalMaterial({
    map:concreteColor,normalMap:concreteNormal,roughnessMap:concreteRoughness,
    color:0x777980,metalness:0,roughness:.5,clearcoat:.65,clearcoatRoughness:.22,
    normalScale:new THREE.Vector2(.45,.45)
  });
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(8,8),concrete);
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.05;scene.add(floor);
  const shadowCanvas=document.createElement('canvas');
  shadowCanvas.width=shadowCanvas.height=64;
  const shadowContext=shadowCanvas.getContext('2d');
  const shadowGradient=shadowContext.createRadialGradient(32,32,2,32,32,32);
  shadowGradient.addColorStop(0,'rgba(0,0,0,.7)');shadowGradient.addColorStop(1,'rgba(0,0,0,0)');
  shadowContext.fillStyle=shadowGradient;shadowContext.fillRect(0,0,64,64);
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.8),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false
  }));
  contact.rotation.x=-Math.PI/2;contact.position.y=-.045;scene.add(contact);
  const stripe=new THREE.Mesh(new THREE.TorusGeometry(1.02,.008,6,64),new THREE.MeshBasicMaterial({color:0x960018}));
  stripe.rotation.x=Math.PI/2;stripe.position.y=.01;scene.add(stripe);
  const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=128;
  const context=textureCanvas.getContext('2d');
  context.fillStyle='#8d8b8c';context.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){
    context.fillStyle=(x+y)%4?'#a5a2a5':'#77757a';context.fillRect(x,y,1,2);
  }
  const weave=new THREE.CanvasTexture(textureCanvas);
  weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(6,6);
  const materials=[
    new THREE.MeshStandardMaterial({color:0x95664f,roughness:.72}),
    new THREE.MeshStandardMaterial({color:0x222329,roughness:.94,bumpMap:weave,bumpScale:.0015}),
    new THREE.MeshStandardMaterial({color:0x101116,roughness:.65})
  ];
  const {GLTFLoader}=await import('../vendor/GLTFLoader.js');
  const model=await new GLTFLoader().loadAsync('./assets/lobby-human.glb');
  const figure=model.scene;scene.add(figure);
  figure.position.fromArray(manifest.spawnPoints[0]);
  const idleClip=model.animations.find(clip=>clip.name===manifest.idle.clip);
  const mixer=idleClip?new THREE.AnimationMixer(figure):null;
  if(mixer)mixer.clipAction(idleClip).play();
  // Volume fechado para avaliar o caimento do moletom.
  const coatVertices=[],coatIndices=[];
  const rings=[[.84,.235,.155],[.94,.25,.175],[1.18,.26,.18],[1.36,.285,.17],[1.46,.22,.14],[1.50,.095,.09]];
  for(const [y,rx,rz] of rings)for(let n=0;n<32;n++){
    const a=n*Math.PI/16;coatVertices.push(Math.sin(a)*rx,y,Math.cos(a)*rz+.02);
  }
  for(let row=0;row<rings.length-1;row++)for(let n=0;n<32;n++){
    const a=row*32+n,b=row*32+(n+1)%32;
    coatIndices.push(a,b,a+32,b,b+32,a+32);
  }
  const coatGeometry=new THREE.BufferGeometry();
  coatGeometry.setAttribute('position',new THREE.Float32BufferAttribute(coatVertices,3));
  coatGeometry.setIndex(coatIndices);coatGeometry.computeVertexNormals();
  const sweatshirt=new THREE.Mesh(coatGeometry,materials[1]);figure.add(sweatshirt);
  for(const x of [-.12,.12]){
    const trousers=new THREE.Mesh(new THREE.CylinderGeometry(.13,.10,.73,16),materials[1]);
    trousers.position.set(x,.48,.01);figure.add(trousers);
    const shoe=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),materials[2]);
    shoe.scale.set(.115,.085,.23);shoe.position.set(x,.07,.12);figure.add(shoe);
  }
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.11,24,16,0,Math.PI*2,0,Math.PI/2),materials[1]);
  cap.position.set(0,1.70,.025);figure.add(cap);
  const brand=await new THREE.TextureLoader().loadAsync('./assets/blvck-mindz.svg');
  brand.colorSpace=THREE.SRGBColorSpace;
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(.16,.19),new THREE.MeshBasicMaterial({map:brand,transparent:true,depthWrite:false}));
  badge.position.set(0,1.29,.209);figure.add(badge);
  let yaw=.2,targetYaw=.2,drag=null,cameraState='overview';
  const targetPosition=new THREE.Vector3(),targetLook=new THREE.Vector3(),currentLook=new THREE.Vector3();
  function setCamera(name){
    const preset=manifest.cameras[name];
    if(!preset)return;
    cameraState=name;
    targetPosition.fromArray(preset.position);targetLook.fromArray(preset.target);
  }
  setCamera('overview');camera.position.copy(targetPosition);currentLook.copy(targetLook);
  host.addEventListener('pointerdown',e=>{drag=e.clientX;host.setPointerCapture(e.pointerId);});
  host.addEventListener('pointermove',e=>{if(drag!==null){targetYaw+=(e.clientX-drag)*manifest.turntable.sensitivity;drag=e.clientX;}});
  const release=()=>{drag=null;};
  host.addEventListener('pointerup',release);host.addEventListener('pointercancel',release);
  host.addEventListener('wheel',e=>{e.preventDefault();targetPosition.z=THREE.MathUtils.clamp(targetPosition.z+e.deltaY*.002,1.3,4.5);},{passive:false});
  let frame=0,active=false,lastTime=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
  function schedule(){frame=requestAnimationFrame(render);}
  function render(time){
    if(!active)return;
    if(document.hidden){lastTime=time;schedule();return;}
    if(time-lastTime<1000/manifest.renderer.maxFPS){schedule();return;}
    const dt=Math.min((time-lastTime)/1000,.1);lastTime=time;
    const width=host.clientWidth,height=host.clientHeight;
    if(renderer.domElement.width!==Math.floor(width*renderer.getPixelRatio()) || renderer.domElement.height!==Math.floor(height*renderer.getPixelRatio())){
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    }
    const blend=reducedMotion.matches?1:1-Math.exp(-manifest.turntable.damping*dt);
    camera.position.lerp(targetPosition,blend);currentLook.lerp(targetLook,blend);camera.lookAt(currentLook);
    yaw=THREE.MathUtils.lerp(yaw,targetYaw,blend);
    figure.rotation.y=yaw;
    if(mixer&&!reducedMotion.matches)mixer.update(dt);
    figure.scale.y=reducedMotion.matches?1:1+Math.sin(time*.0017)*manifest.idle.breathing;
    renderer.render(scene,camera);schedule();
  }
  return {
    show(){if(active)return;active=true;lastTime=performance.now();schedule();},
    hide(){active=false;cancelAnimationFrame(frame);},
    rotate(amount){targetYaw+=amount;},
    setCamera,
    zoom(){setCamera(cameraState==='overview'?'character':'overview');}
  };
}
