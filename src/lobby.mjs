// O estudo usa a mesma versão local do Three.js que a partida.


export async function createLobby(host, THREE) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x101217);
  const camera=new THREE.PerspectiveCamera(38,1,.1,30);
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  host.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xc7d9f4,0x292124,2));
  const key=new THREE.DirectionalLight(0xffe1ce,3.5);
  key.position.set(2,3,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xd01838,4);
  rim.position.set(-2,2,-2);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.1,.1,48),new THREE.MeshStandardMaterial({color:0x30323a,metalness:.45,roughness:.25}));
  floor.position.y=-.05;scene.add(floor);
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
  const data=await fetch('./assets/lobby-human.json').then(r=>{
    if(!r.ok)throw new Error('Modelo indisponível');
    return r.json();
  });
  const figure=new THREE.Group();scene.add(figure);
  const positions=new THREE.Float32BufferAttribute(data.positions,3);
  const smooth=new THREE.BufferGeometry();
  smooth.setAttribute('position',positions);
  smooth.setIndex(Object.values(data.groups).flat());smooth.computeVertexNormals();
  for(const [i,sourceIndices] of Object.values(data.groups).entries()){
    if(i===2)continue;
    const indices=[];
    for(let n=0;n<sourceIndices.length;n+=3){
      const tri=sourceIndices.slice(n,n+3);
      const x=tri.reduce((sum,j)=>sum+positions.getX(j),0)/3;
      const y=tri.reduce((sum,j)=>sum+positions.getY(j),0)/3;
      if(i===1 && Math.abs(x)<.29 && y<1.49)continue;
      indices.push(...tri);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',positions);geometry.setIndex(indices);geometry.setAttribute('normal',smooth.getAttribute('normal'));
    // UVs em projeção simples para estudar a trama do tecido.
    const uvs=[];
    for(let n=0;n<positions.count;n++)uvs.push(positions.getX(n)*2,positions.getY(n)*2);
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    figure.add(new THREE.Mesh(geometry,materials[i]));
  }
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
  cap.position.set(0,1.77,.025);figure.add(cap);
  const brand=await new THREE.TextureLoader().loadAsync('./assets/blvck-mindz.svg');
  brand.colorSpace=THREE.SRGBColorSpace;
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(.16,.19),new THREE.MeshBasicMaterial({map:brand,transparent:true,depthWrite:false}));
  badge.position.set(0,1.29,.209);figure.add(badge);
  let yaw=.2,distance=3.6,drag=null;
  host.addEventListener('pointerdown',e=>{drag=e.clientX;host.setPointerCapture(e.pointerId);});
  host.addEventListener('pointermove',e=>{if(drag!==null){yaw+=(e.clientX-drag)*.012;drag=e.clientX;}});
  const release=()=>{drag=null;};
  host.addEventListener('pointerup',release);host.addEventListener('pointercancel',release);
  host.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.002,1.8,4.5);},{passive:false});
  let frame=0,active=false;
  function render(time){
    if(!active)return;
    const width=host.clientWidth,height=host.clientHeight;
    if(renderer.domElement.width!==Math.floor(width*renderer.getPixelRatio()) || renderer.domElement.height!==Math.floor(height*renderer.getPixelRatio())){
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    }
    camera.position.set(0,1.22,distance);camera.lookAt(0,1,0);
    figure.rotation.y=yaw;
    figure.scale.y=matchMedia('(prefers-reduced-motion:reduce)').matches?1:1+Math.sin(time*.0017)*.002;
    renderer.render(scene,camera);frame=requestAnimationFrame(render);
  }
  return {
    show(){active=true;frame=requestAnimationFrame(render);},
    hide(){active=false;cancelAnimationFrame(frame);},
    rotate(amount){yaw+=amount;},
    zoom(){distance=distance>2.5?2.1:3.6;}
  };
}
