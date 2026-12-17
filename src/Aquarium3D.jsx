import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
const colors={'neon-tetra':['#087f91','#27e7d4'],'betta':['#174eaa','#ec4e9b'],'guppy':['#dca52e','#39cbd0'],'angelfish':['#dfd0a5','#313b4b'],'discus':['#c95035','#e7bd55'],'goldfish':['#dc7024','#f6b944'],'arowana':['#9a6035','#d6ad69'],'peacock-bass':['#a98a3b','#e2c45d'],'dorado':['#c99b2e','#f0cf69'],'piranha':['#96968e','#c65b49'],'pirarucu':['#985638','#d68d59'],'pacu':['#826149','#c29b72'],'tambaqui':['#80563d','#c68c5b'],'traira':['#5f5839','#a99b67'],'pirarara':['#d99b27','#303d43'],'pintado':['#c8b99e','#5a4d3c'],'oscar':['#343d38','#e8a33a'],'corydoras':['#a2947c','#e5d9c3'],'ancistrus':['#584630','#9d8051'],'swordtail':['#36985a','#e9d66d'],'clownfish':['#ed702e','#f6e9d3'],'blue-tang':['#1267c8','#f4d735'],'lionfish':['#984337','#e8b17b'],'seahorse':['#c99b32','#f0d16d'],'yellowfin':['#b6a13a','#e7d34e'],'moray':['#506b45','#9caa68'],'butterflyfish':['#e6bc32','#242d38'],'grouper':['#806d59','#d0ad7c'],'sailfish':['#276b9d','#b9d8e4'],'barracuda':['#81979a','#c3d0c8'],'jau':['#4d5960','#9ba8a6'],'cachara':['#6c6258','#c0b4a0'],'trairao':['#65563d','#a58c60'],'matrinxa':['#8d8d72','#d0c18b'],'robalo':['#82948d','#d0d7c8'],'blue-marlin':['#15518b','#9dc4dc']};
export default function Aquarium3D({fish=[],decorations=[],onSelect}){
 const host=useRef(null),api=useRef(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer,raf,observer;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#06314b');scene.fog=new THREE.Fog('#06314b',9,22);
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(7,5.3,9);
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch{return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;el.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=5;controls.maxDistance=17;controls.maxPolarAngle=Math.PI*.49;controls.target.set(0,1.7,0);
  scene.add(new THREE.HemisphereLight(0x9deaff,0x253a31,2));
  const sun=new THREE.DirectionalLight(0xffe5b4,3);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const aqua=new THREE.PointLight(0x32bce7,24,14);aqua.position.set(3,5,-3);scene.add(aqua);
  const glass=new THREE.MeshPhysicalMaterial({color:'#79d9ed',transparent:true,opacity:.105,roughness:.08,metalness:.08,side:THREE.DoubleSide,depthWrite:false});
  const edge=new THREE.LineBasicMaterial({color:'#a4edfa',transparent:true,opacity:.45});
  const tank=new THREE.Group();scene.add(tank);
  const box=new THREE.BoxGeometry(12,5.4,7);const edges=new THREE.EdgesGeometry(box);const outline=new THREE.LineSegments(edges,edge);outline.position.y=2.7;tank.add(outline);
  const wall=new THREE.Mesh(box,glass);wall.position.y=2.7;tank.add(wall);
  const floor=new THREE.Mesh(new THREE.BoxGeometry(11.85,.32,6.85),new THREE.MeshStandardMaterial({color:'#b89b69',roughness:1,flatShading:true}));floor.position.y=.08;floor.receiveShadow=true;tank.add(floor);
  const sand=new THREE.Mesh(new THREE.PlaneGeometry(11.7,6.7,12,8),new THREE.MeshStandardMaterial({color:'#d4bb84',roughness:1,flatShading:true}));sand.rotation.x=-Math.PI/2;sand.position.y=.25;tank.add(sand);
  // Polygonal pebbles scattered over the substrate.
  for(let i=0;i<110;i++){const g=new THREE.IcosahedronGeometry(.055+Math.random()*.09,0);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:['#d7c49a','#897e69','#b6a27c'][i%3],flatShading:true}));m.position.set((Math.random()-.5)*11,.29,(Math.random()-.5)*6.2);m.scale.y=.45;m.castShadow=true;tank.add(m);}
  // Rock cave with a genuine tunnel opening.
  const cave=new THREE.Group();cave.position.set(3,.3,-1.8);tank.add(cave);
  const rockMat=new THREE.MeshStandardMaterial({color:'#687c78',roughness:1,flatShading:true});
  for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.45+Math.random()*.45,0),rockMat);r.position.set((Math.random()-.5)*2,.35+Math.random()*.4,(Math.random()-.5)*1.25);r.scale.y=.7;r.castShadow=true;r.receiveShadow=true;cave.add(r);}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(.72,.2,4,7,Math.PI),new THREE.MeshStandardMaterial({color:'#82918a',flatShading:true}));arch.rotation.z=Math.PI;arch.position.set(0,.55,-.1);arch.scale.set(1.3,.9,1);cave.add(arch);
  // Broad-leaf low-poly plants with individually swaying stems.
  const plants=[];
  for(let n=0;n<9;n++){const plant=new THREE.Group();plant.position.set(-5.1+(n%5)*.62,.28,-2.5+Math.floor(n/5)*4.7);tank.add(plant);const green=['#397b52','#55945a','#79a85d'][n%3];for(let j=0;j<5;j++){const h=1+Math.random()*1.35,angle=(j/5)*Math.PI*2;const leaf=new THREE.Mesh(new THREE.ConeGeometry(.17,h,4,1),new THREE.MeshStandardMaterial({color:green,flatShading:true,roughness:1}));leaf.position.set(Math.cos(angle)*.28,h*.48,Math.sin(angle)*.28);leaf.rotation.z=-.2+Math.cos(angle)*.45;leaf.rotation.x=Math.sin(angle)*.5;leaf.castShadow=true;plant.add(leaf);}plants.push(plant);}
  // Decor selections add actual meshes, not flat overlays.
  if(decorations.includes('coral')){const coral=new THREE.Group();coral.position.set(-3,.3,-2);tank.add(coral);for(let i=0;i<7;i++){const branch=new THREE.Mesh(new THREE.ConeGeometry(.16,.8+Math.random()*.5,5),new THREE.MeshStandardMaterial({color:'#d87962',flatShading:true}));branch.position.set((Math.random()-.5)*.65,.45,0);coral.add(branch);}}
  if(decorations.includes('rocks')){const deco=new THREE.Mesh(new THREE.DodecahedronGeometry(.9,0),rockMat);deco.position.set(-3,.8,2);deco.scale.set(1.5,.65,1);tank.add(deco);}
  if(decorations.includes('castle')){const deco=new THREE.Mesh(new THREE.TorusGeometry(.7,.24,4,8),rockMat);deco.position.set(0,.8,-2.6);deco.rotation.x=Math.PI/2;tank.add(deco);}
  if(decorations.includes('plants')){for(let n=0;n<4;n++){const p=new THREE.Group();p.position.set(4+n*.4,.3,2);tank.add(p);for(let j=0;j<4;j++){const l=new THREE.Mesh(new THREE.ConeGeometry(.13,1.8,4),new THREE.MeshStandardMaterial({color:'#4d9d62',flatShading:true}));l.position.set((j-2)*.17,.8,0);l.rotation.z=(j-1.5)*.23;p.add(l);}plants.push(p);}}
  const fishActors=[];
  const makeFish=(data,index)=>{
   const group=new THREE.Group(),id=data.id||data;const [c1,c2]=colors[id]||['#3995a8','#d7c17b'];const bodyMat=new THREE.MeshStandardMaterial({color:c1,roughness:.82,flatShading:true}),finMat=new THREE.MeshStandardMaterial({color:c2,roughness:1,flatShading:true,side:THREE.DoubleSide});
   const body=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),bodyMat);body.scale.set(1.45,.72,.72);body.castShadow=true;group.add(body);
   const tail=new THREE.Group();tail.position.x=-.65;group.add(tail);const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.68,0,.4,-.68,0,-.4],3));tg.setIndex([0,1,2]);tg.computeVertexNormals();tail.add(new THREE.Mesh(tg,finMat));
   for(const side of [-1,1]){const fgeo=new THREE.BufferGeometry();fgeo.setAttribute('position',new THREE.Float32BufferAttribute([.05,side*.25,0,.48,side*.6,-.1,.2,side*.25,-.35],3));fgeo.setIndex([0,1,2]);fgeo.computeVertexNormals();const fin=new THREE.Mesh(fgeo,finMat);group.add(fin);}
   const eyeMat=new THREE.MeshBasicMaterial({color:'#101d24'});for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,6,5),eyeMat);eye.position.set(.47,side*.22,.1);group.add(eye);}
   if(['clownfish','piranha'].includes(id)){for(const x of [-.2,.25]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.09,.56,.57),new THREE.MeshBasicMaterial({color:'#f4ead2'}));stripe.position.x=x;group.add(stripe);}}
   if(id==='seahorse'){group.rotation.z=Math.PI/2;group.scale.set(.7,.8,.7);}
   group.scale.setScalar(.78+(index%4)*.09);tank.add(group);
   const angle=index*2.399,rad=1.1+(index%4)*.72;
   fishActors.push({group,tail,index,phase:index*1.7,seed:index,base:new THREE.Vector3(Math.cos(angle)*rad,1.1+(index%5)*.62,Math.sin(angle)*rad),id});
  };
  fish.slice(0,22).forEach(makeFish);
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};observer=new ResizeObserver(resize);observer.observe(el);resize();
  const clock=new THREE.Clock();const tick=()=>{raf=requestAnimationFrame(tick);const t=clock.getElapsedTime();
   fishActors.forEach((f,i)=>{const speed=.19+(i%5)*.025;const x=Math.sin(t*speed+f.phase)*4.5+Math.cos(t*.13+f.phase)*.55;const z=Math.cos(t*speed*.83+f.phase)*2.35;const y=1.05+(Math.sin(t*.55+f.phase)*.78)+((i%3)*.18);const next=new THREE.Vector3(x,y,z);const tangent=new THREE.Vector3(Math.cos(t*speed+f.phase)*4.5*speed,Math.cos(t*.55+f.phase)*.43,-Math.sin(t*speed*.83+f.phase)*2.35*speed*.83);f.group.position.lerp(next,.035);f.group.rotation.y=Math.atan2(tangent.x,tangent.z);f.group.rotation.z=-tangent.y*.22;f.tail.rotation.y=Math.sin(t*8+f.phase)*.55;f.group.position.y=Math.max(.72,Math.min(4.55,f.group.position.y));});
   plants.forEach((p,i)=>{p.rotation.z=Math.sin(t*.8+i)*.07;});
   // Fish passing close to plants gently stirs their leaves.
   plants.forEach((p,i)=>{const near=fishActors.some(f=>f.group.position.distanceTo(p.position)<1.15);p.rotation.x+=(near?.1:0-p.rotation.x)*.04;});
   controls.update();renderer.render(scene,camera);
  };tick();api.current={reset:()=>{camera.position.set(7,5.3,9);controls.target.set(0,1.7,0);controls.update();}};
  return()=>{cancelAnimationFrame(raf);observer?.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});};
 },[fish.map(f=>f.id||f).join(','),decorations.join(',')]);
 return <div className="aquarium3d-shell"><div className="aquarium3d-viewport" ref={host}/><div className="aquarium3d-hud"><span><i/> ECOSSISTEMA 3D</span><small>Arraste para girar · Role para aproximar</small><button type="button" onClick={()=>api.current?.reset()}>Centralizar câmera</button></div></div>;
}