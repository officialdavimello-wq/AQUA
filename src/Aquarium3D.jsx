import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const colors={'neon-tetra':['#087f91','#27e7d4'],'betta':['#174eaa','#ec4e9b'],'guppy':['#dca52e','#39cbd0'],'angelfish':['#dfd0a5','#313b4b'],'discus':['#c95035','#e7bd55'],'goldfish':['#dc7024','#f6b944'],'arowana':['#9a6035','#d6ad69'],'peacock-bass':['#a98a3b','#e2c45d'],'dorado':['#c99b2e','#f0cf69'],'piranha':['#96968e','#c65b49'],'pirarucu':['#985638','#d68d59'],'pacu':['#826149','#c29b72'],'tambaqui':['#80563d','#c68c5b'],'traira':['#5f5839','#a99b67'],'pirarara':['#d99b27','#303d43'],'pintado':['#c8b99e','#5a4d3c'],'oscar':['#343d38','#e8a33a'],'corydoras':['#a2947c','#e5d9c3'],'ancistrus':['#584630','#9d8051'],'swordtail':['#36985a','#e9d66d'],'clownfish':['#ed702e','#f6e9d3'],'blue-tang':['#1267c8','#f4d735'],'lionfish':['#984337','#e8b17b'],'seahorse':['#c99b32','#f0d16d'],'yellowfin':['#b6a13a','#e7d34e'],'moray':['#506b45','#9caa68'],'butterflyfish':['#e6bc32','#242d38'],'grouper':['#806d59','#d0ad7c'],'sailfish':['#276b9d','#b9d8e4'],'barracuda':['#81979a','#c3d0c8'],'jau':['#4d5960','#9ba8a6'],'cachara':['#6c6258','#c0b4a0'],'trairao':['#65563d','#a58c60'],'matrinxa':['#8d8d72','#d0c18b'],'robalo':['#82948d','#d0d7c8'],'blue-marlin':['#15518b','#9dc4dc']};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const v=(x,y,z)=>new THREE.Vector3(x,y,z);

export default function Aquarium3D({fish=[],decorations=[],onSelect}){
 const host=useRef(null),api=useRef(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer,raf,observer,disposed=false;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#06314b');scene.fog=new THREE.FogExp2('#15506a',0.012);
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(7,5.3,9);
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;el.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.065;controls.minDistance=5;controls.maxDistance=17;controls.maxPolarAngle=Math.PI*.49;controls.target.set(0,1.7,0);
  scene.add(new THREE.HemisphereLight(0x9deaff,0x253a31,2.1));
  const sun=new THREE.DirectionalLight(0xffe5b4,2.8);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;sun.shadow.bias=-.00018;sun.shadow.radius=5;scene.add(sun);
  const aqua=new THREE.PointLight(0x32bce7,28,17);aqua.position.set(3,5,-3);scene.add(aqua);const fill=new THREE.DirectionalLight(0x55bfe0,.75);fill.position.set(5,3,-6);scene.add(fill);
  const tank=new THREE.Group();scene.add(tank);
  const glass=new THREE.MeshPhysicalMaterial({color:'#79d9ed',transparent:true,opacity:.075,roughness:.1,metalness:.05,side:THREE.DoubleSide,depthWrite:false});
  const edge=new THREE.LineBasicMaterial({color:'#a4edfa',transparent:true,opacity:.52});
  const tankBox=new THREE.BoxGeometry(12,5.4,7);const outline=new THREE.LineSegments(new THREE.EdgesGeometry(tankBox),edge);outline.position.y=2.7;tank.add(outline);
  const walls=new THREE.Mesh(tankBox,glass);walls.position.y=2.7;tank.add(walls);
  const floor=new THREE.Mesh(new THREE.BoxGeometry(11.85,.16,6.85),new THREE.MeshStandardMaterial({color:'#b89b69',roughness:1,flatShading:true}));floor.position.y=-.08;floor.receiveShadow=true;tank.add(floor);
  // Faceted rock formations are also the authoritative solid collision geometry.
  const obstacles=[];
  const rockMat=[0x647d7d,0x7c8980,0x536d70,0x8a8978].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));
  const rockSpecs=[[-4.35,.38,-2.25,.9],[-3.45,.28,-2.5,.62],[4.25,.38,2.15,.95],[3.55,.26,2.45,.62],[-.7,.25,2.8,.52],[1.2,.22,-2.8,.46]];
  rockSpecs.forEach(([x,y,z,s],i)=>{const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(s,1),rockMat[i%rockMat.length]);mesh.position.set(x,y,z);mesh.scale.set(1.25,.78,1.05);mesh.rotation.set(i*.31,i*.77,i*.19);mesh.castShadow=true;mesh.receiveShadow=true;tank.add(mesh);obstacles.push({center:v(x,y,z),radius:s*1.08});});
  // Purchased decorations are instantiated as real 3D objects on the tank substrate.
  const decoGroup=new THREE.Group();tank.add(decoGroup);
  const decoRockMat=new THREE.MeshStandardMaterial({color:0x657b78,roughness:1,flatShading:true});
  const coralMat=new THREE.MeshStandardMaterial({color:0xe87568,roughness:.78,flatShading:true});
  const ruinMat=new THREE.MeshStandardMaterial({color:0x9a9b86,roughness:1,flatShading:true});
  const makeCoral=(x,z,s=1)=>{
   const g=new THREE.Group();g.position.set(x,.02,z);decoGroup.add(g);
   const branch=(a,b,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.65,r,b,6),coralMat);m.position.y=a+b/2;m.rotation.z=(Math.random()-.5)*.55;m.castShadow=true;g.add(m);};
   branch(0,.72*s,.095*s);branch(.35*s,.48*s,.075*s);branch(.42*s,.42*s,.07*s);branch(.2*s,.5*s,.065*s);
   const base=new THREE.Mesh(new THREE.IcosahedronGeometry(.25*s,1),coralMat);base.position.y=.12*s;base.scale.set(1,.65,1);g.add(base);
  };
  if(decorations.includes('coral')){makeCoral(-2.2,-2.45,1);makeCoral(2.7,2.45,.82);makeCoral(.9,-2.55,.7);}
  if(decorations.includes('rocks')){for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.24+(i%3)*.09,1),decoRockMat);m.position.set(-2.9+i*.85,.17,-2.65+(i%2)*.35);m.scale.set(1.25,.75,1);m.rotation.set(i*.2,i*.7,i*.3);m.castShadow=true;decoGroup.add(m);}}
  if(decorations.includes('castle')){const g=new THREE.Group();g.position.set(2.15,.02,-2.35);decoGroup.add(g);const base=new THREE.Mesh(new THREE.BoxGeometry(1.35,.72,.85),ruinMat);base.position.y=.36;base.castShadow=true;g.add(base);for(const x of [-.48,.48]){const tower=new THREE.Mesh(new THREE.CylinderGeometry(.22,.27,1.15,6),ruinMat);tower.position.set(x,.72,0);tower.castShadow=true;g.add(tower);const cap=new THREE.Mesh(new THREE.ConeGeometry(.28,.35,6),ruinMat);cap.position.set(x,1.46,0);g.add(cap);}const arch=new THREE.Mesh(new THREE.TorusGeometry(.23,.075,6,12,Math.PI),ruinMat);arch.position.set(0,.55,.44);arch.rotation.z=Math.PI;g.add(arch);}
  if(decorations.includes('bubbles')){const bubbleMat=new THREE.MeshPhysicalMaterial({color:0x9cecff,transparent:true,opacity:.48,roughness:.08,metalness:.05});for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.07+(i%3)*.025,10,8),bubbleMat);b.position.set(1.8+Math.sin(i*1.8)*.28,.35+i*.48,1.8+Math.cos(i*1.4)*.18);decoGroup.add(b);}}
  if(decorations.includes('plants')){for(let i=0;i<5;i++){const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.035,1.25+(i%3)*.2,5),new THREE.MeshStandardMaterial({color:0x48a96b,roughness:1}));stem.position.set(-1.8+i*.35,.68,2.65);stem.rotation.z=(i-2)*.13;stem.castShadow=true;decoGroup.add(stem);}}
  // Individual articulated leaves, linked by damped spring joints.
  const plants=[];const stemMat=new THREE.MeshStandardMaterial({color:'#347d55',roughness:1,flatShading:true});
  const leafMats=[0x43a96b,0x67bd75,0x2f875c].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true,side:THREE.DoubleSide}));
  const addPlant=(x,z,height,seed)=>{
   const root=new THREE.Group();root.position.set(x,.005,z);tank.add(root);
   const joints=[];let parent=root;const count=6,segment=height/count;
   for(let j=0;j<count;j++){
    const pivot=new THREE.Group();pivot.position.y=j===0?0:segment;parent.add(pivot);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.027,segment*1.04,5),stemMat);stem.position.y=segment*.5;stem.castShadow=true;pivot.add(stem);
    for(let side of [-1,1]){
     const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,7,5),leafMats[(seed+j+(side>0?1:0))%3]);
     leaf.scale.set(.055,segment*(.42+(j%2)*.08),.018);
     leaf.position.set(side*(.075+j*.012),segment*.58,0);
     leaf.rotation.z=side<0?-.62:.62;leaf.rotation.x=side*.22;leaf.castShadow=true;pivot.add(leaf);
    }
    joints.push({pivot,angle:0,velocity:0,rest:0,seed:seed+j});parent=pivot;
   }
   plants.push({root,joints,x,z,height,seed});
  };
  [[-5.1,-2.65,1.65,1],[-4.9,2.5,1.35,2],[5.1,2.55,1.8,3],[4.9,-2.6,1.5,4],[-2.7,-2.9,1.25,5],[2.5,2.9,1.35,6]].forEach(a=>addPlant(...a));
  // A sheltered, dense algae bed in the back-left corner; the traíra uses it as a resting habitat.
  const algaeBed={x:-4.45,z:2.35,center:v(-4.45,.72,2.35)};
  for(let i=0;i<13;i++){
   const a=i*2.399,r=.18+(i%4)*.17;
   addPlant(algaeBed.x+Math.cos(a)*r,algaeBed.z+Math.sin(a)*r,1.55+(i%4)*.22,20+i);
  }
  // Small low-poly substrate pebbles add scale and depth.
  const pebbleMat=new THREE.MeshStandardMaterial({color:'#c4a77b',roughness:1,flatShading:true});
  for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.07+(i%4)*.025,0),pebbleMat);m.position.set(Math.sin(i*8.3)*5.35,.015,Math.cos(i*3.7)*3.05);m.scale.y=.55;m.rotation.set(i,i*.7,0);tank.add(m);}
  const fishActors=[];
  const makeFish=(data,index)=>{
   const id=data.id||data;const [c1,c2]=colors[id]||['#3995a8','#d7c17b'];
   const group=new THREE.Group(),bodyRig=new THREE.Group();group.add(bodyRig);
   const bodyMat=new THREE.MeshStandardMaterial({color:c1,roughness:.82,flatShading:true});
   const finMat=new THREE.MeshStandardMaterial({color:c2,roughness:1,flatShading:true,side:THREE.DoubleSide});
   const bellyMat=new THREE.MeshStandardMaterial({color:c2,roughness:1,flatShading:true});
   const body=new THREE.Mesh(new THREE.IcosahedronGeometry(.43,1),bodyMat);body.scale.set(1.55,.77,.72);body.castShadow=true;bodyRig.add(body);
   const belly=new THREE.Mesh(new THREE.IcosahedronGeometry(.29,0),bellyMat);belly.scale.set(1.35,.62,.68);belly.position.y=-.12;bodyRig.add(belly);
   const tailPivot=new THREE.Group();tailPivot.position.x=-.62;bodyRig.add(tailPivot);
   const tail=new THREE.Mesh(new THREE.ConeGeometry(.36,.72,5),finMat);tail.rotation.z=Math.PI/2;tail.position.x=-.31;tail.scale.set(1,.95,.22);tailPivot.add(tail);
   const dorsal=new THREE.Mesh(new THREE.ConeGeometry(.22,.48,4),finMat);dorsal.position.set(-.12,.42,0);dorsal.rotation.z=-Math.PI/2;bodyRig.add(dorsal);
   const anal=new THREE.Mesh(new THREE.ConeGeometry(.17,.34,4),finMat);anal.position.set(-.25,-.35,0);anal.rotation.z=Math.PI/2;bodyRig.add(anal);
   const pectorals=[];
   for(const side of [-1,1]){const finPivot=new THREE.Group();finPivot.position.set(.05,-.02,side*.31);bodyRig.add(finPivot);const fin=new THREE.Mesh(new THREE.ConeGeometry(.12,.42,4),finMat);fin.rotation.x=side*Math.PI/2;fin.rotation.z=.4;fin.position.set(.02,-.13,side*.12);finPivot.add(fin);pectorals.push(finPivot);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),new THREE.MeshStandardMaterial({color:'#101d24',roughness:.3}));eye.position.set(.48,.14,side*.235);bodyRig.add(eye);
    const glint=new THREE.Mesh(new THREE.SphereGeometry(.019,6,5),new THREE.MeshBasicMaterial({color:'#ffffff'}));glint.position.set(.5,.165,side*.285);bodyRig.add(glint);
   }
   if(['clownfish','piranha'].includes(id)){for(const x of [-.25,.18]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.075,.52,.53),new THREE.MeshBasicMaterial({color:'#f4ead2'}));stripe.position.x=x;bodyRig.add(stripe);}}
   const scale=(.78+(index%4)*.09)*(id==='seahorse'?.82:1);group.scale.setScalar(scale);if(id==='seahorse')bodyRig.rotation.z=Math.PI/2;
   tank.add(group);
   const angle=index*2.399,rad=1.15+(index%4)*.62;
   const start=v(Math.cos(angle)*rad,1.05+(index%5)*.58,Math.sin(angle)*rad);
   group.position.copy(start);
   fishActors.push({group,bodyRig,tailPivot,pectorals,index,id,phase:index*1.71,radius:.31*scale,position:start.clone(),velocity:v(0,0,0),target:null,targetAt:0,speed:1.05+(index%5)*.16,turn:0,restUntil:0,seed:index,interest:'wander'});
  };
  fish.slice(0,22).forEach(makeFish);
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};observer=new ResizeObserver(resize);observer.observe(el);resize();
  const clock=new THREE.Clock(),desired=v(0,0,0),avoid=v(0,0,0),forward=v(0,0,0);
  const tick=()=>{if(disposed)return;raf=requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
   // Cada peixe tem um estado de navegação próprio: destinos, pausas, velocidade e ruído não são compartilhados.
   fishActors.forEach((f,i)=>{
    const p=f.position;
    if(!f.target||t>f.targetAt||p.distanceTo(f.target)<.32){
     const angle=Math.random()*Math.PI*2, radius=.65+Math.random()*3.5;
     f.target=v(
      clamp(p.x+Math.cos(angle)*radius+(Math.random()-.5)*1.1,-4.8,4.8),
      clamp(p.y+(Math.random()-.5)*2.1,.58,4.75),
      clamp(p.z+Math.sin(angle)*radius+(Math.random()-.5)*1.1,-2.75,2.75)
     );
     f.interest='explore';
     f.targetAt=t+5+Math.random()*10;
     f.speed=.48+Math.random()*.78;
     f.cruiseNoise=(Math.random()-.5)*.28;
     f.pauseUntil=Math.random()<.13?t+.7+Math.random()*2.1:0;
     f.turnSeed=Math.random()*Math.PI*2;
    }
    // Curva suave e independente: o peixe não persegue pontos fixos do cenário.
    const toTarget=desired.copy(f.target).sub(p);
    const distance=toTarget.length();
    if(distance>.001)toTarget.multiplyScalar(1/ distance);
    const wander=v(
      Math.sin(t*.37+f.turnSeed)*.19+Math.sin(t*.91+f.phase)*.07,
      Math.sin(t*.29+f.turnSeed*1.7)*.11,
      Math.cos(t*.41+f.turnSeed)*.19+Math.cos(t*.83+f.phase)*.07
    );
    desired.copy(toTarget).add(wander);
    if(distance<.9)desired.multiplyScalar(.35+distance*.72);
    if(desired.lengthSq()>.0001)desired.normalize().multiplyScalar(f.speed);
    avoid.set(0,0,0);
    // Evita rochas com antecipação, não apenas depois de atravessá-las.
    obstacles.forEach(o=>{
     const delta=p.clone().sub(o.center),d=delta.length(),safe=o.radius+f.radius+.24;
     if(d<safe+1.25&&d>.001){
      const away=delta.normalize(),strength=clamp((safe+1.25-d)/1.25,0,1);
      avoid.addScaledVector(away,strength*3.8);
      if(d<safe){p.addScaledVector(away,(safe-d)*.82);const inward=f.velocity.dot(away);if(inward<0)f.velocity.addScaledVector(away,-inward*1.5);}
     }
    });
    // Separação individual forte e preditiva. Não existe alinhamento de cardume.
    fishActors.forEach((other,j)=>{
     if(i===j)return;
     const delta=p.clone().sub(other.position),d=delta.length();
     const minGap=f.radius+other.radius+.32;
     if(d>.001&&d<1.35){
      const away=delta.multiplyScalar(1/d);
      const urgency=clamp((1.35-d)/1.35,0,1);
      avoid.addScaledVector(away,urgency*4.6);
      const relative=f.velocity.clone().sub(other.velocity);
      const closing=relative.dot(away);
      if(closing<0)avoid.addScaledVector(away,Math.min(2.4,-closing)*urgency);
      if(d<minGap)p.addScaledVector(away,(minGap-d)*.78);
     }
    });
    // Paredes e fundo: cada peixe escolhe outra direção ao se aproximar dos limites.
    const margin=f.radius+.18;
    if(p.x>5.65-margin)avoid.x-=(p.x-(5.65-margin))*4.5;
    if(p.x< -5.65+margin)avoid.x+=(-5.65+margin-p.x)*4.5;
    if(p.z>3.15-margin)avoid.z-=(p.z-(3.15-margin))*4.5;
    if(p.z< -3.15+margin)avoid.z+=(-3.15+margin-p.z)*4.5;
    if(p.y<.42)avoid.y+=(.42-p.y)*6;
    if(p.y>5.02)avoid.y-=(p.y-5.02)*6;
    desired.add(avoid);
    const paused=f.pauseUntil>t;
    if(desired.lengthSq()>.0001)desired.normalize().multiplyScalar(paused?0:f.speed);
    const response=1-Math.exp(-(.85+f.speed*.38)*dt);
    f.velocity.lerp(desired,response);
    // Microvariações de velocidade impedem trajetórias sincronizadas.
    f.velocity.multiplyScalar(1+Math.sin(t*.7+f.phase)*.012);
    p.addScaledVector(f.velocity,dt);
    p.x=clamp(p.x,-5.62,5.62);p.z=clamp(p.z,-3.12,3.12);p.y=clamp(p.y,.38,5.05);
    f.group.position.copy(p);
    forward.copy(f.velocity);
    if(forward.lengthSq()>.0005){
     forward.normalize();
     const yaw=Math.atan2(-forward.z,forward.x);
     f.group.rotation.y=THREE.MathUtils.damp(f.group.rotation.y,yaw,2.8,dt);
     const bank=clamp(-f.velocity.x*.12,-.25,.25);
     f.group.rotation.z=THREE.MathUtils.damp(f.group.rotation.z,bank,2.1,dt);
    }
    const swim=clamp(f.velocity.length()/Math.max(.01,f.speed),0,1);
    const phase=t*(1.5+swim*2.1)+f.phase;
    f.tailPivot.rotation.y=Math.sin(phase)*(.12+swim*.55);
    f.tailPivot.rotation.x=Math.sin(phase*.47)*.065;
    f.bodyRig.rotation.z=Math.sin(phase*.43)*.035*swim;
    f.bodyRig.position.y=Math.sin(phase*.61)*.035*swim;
    f.pectorals.forEach((fin,j)=>{fin.rotation.x=Math.sin(phase*1.45+j*Math.PI)*(.12+swim*.36);fin.rotation.y=Math.cos(phase*1.13+j*.8)*.14;});
    // Plantas respondem ao contato, mas não atraem os peixes.
    plants.forEach(plant=>{
     const dx=p.x-plant.x,dz=p.z-plant.z,dist=Math.hypot(dx,dz);
     if(dist<.65&&p.y<plant.height+1){
      const push=clamp((.65-dist)/.65,0,1)*(dx>=0?1:-1);
      plant.joints.forEach((joint,k)=>{joint.velocity+=push*(1-k*.11)*dt*2.1;});
     }
    });
   }););
   // Damped spring return and traveling sway create delayed, organic plant motion.
   plants.forEach(plant=>plant.joints.forEach((joint,k)=>{const current=Math.sin(t*.48+plant.seed*.37+k*.42)*.075;const acceleration=-joint.angle*3.8-joint.velocity*1.9+current;joint.velocity+=acceleration*dt;joint.angle+=joint.velocity*dt;joint.angle=clamp(joint.angle,-.62,.62);joint.pivot.rotation.z=joint.angle;joint.pivot.rotation.x=Math.sin(t*.55+joint.seed+k*.7)*.025;}));
   controls.update();renderer.render(scene,camera);
  };tick();
  api.current={reset:()=>{camera.position.set(7,5.3,9);controls.target.set(0,1.7,0);controls.update();}};
  return()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});};
 },[fish.map(f=>f.id||f).join(','),decorations.join(',')]);
 return <div className="aquarium3d-shell"><div className="aquarium3d-viewport" ref={host}/><div className="aquarium3d-hud"><span><i/> ECOSSISTEMA 3D</span><small>Arraste para girar · Role para aproximar</small><button type="button" onClick={()=>api.current?.reset()}>Centralizar câmera</button></div></div>;
}