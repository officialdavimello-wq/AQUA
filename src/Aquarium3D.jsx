import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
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
  const loader=new GLTFLoader();let biome=null;
  fetch('/assets/blender/aqua-biome.glb.gz').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(buf=>new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(buf=>loader.parse(buf,'/',g=>{biome=g.scene;biome.name='Blender-authored low-poly biome';biome.position.set(0,.18,0);biome.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});tank.add(biome);},e=>console.error('AQUA Blender GLB parse failed',e))).catch(e=>console.error('AQUA Blender biome load failed',e));
  const floor=new THREE.Mesh(new THREE.BoxGeometry(11.85,.12,6.85),new THREE.MeshStandardMaterial({color:'#b89b69',roughness:1,flatShading:true}));floor.position.y=-.08;floor.receiveShadow=true;tank.add(floor);
  const plants=[];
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
   fishActors.forEach((f,i)=>{
    const pos=f.group.position;
    if(!f.target||pos.distanceTo(f.target)<.55||t>f.nextTarget){f.target=new THREE.Vector3((Math.sin(t*.17+f.phase)*.5+Math.sin(t*.071+f.phase*2)*.5)*4.55,.9+(Math.sin(t*.23+f.phase)+1)*1.55,(Math.cos(t*.13+f.phase)*.55+Math.sin(t*.09+f.phase*1.3)*.45)*2.5);f.nextTarget=t+7+(i%6)*1.6;}
    const steer=f.target.clone().sub(pos).normalize();
    fishActors.forEach((other,j)=>{if(i===j)return;const away=pos.clone().sub(other.group.position);const d=away.length();if(d>0&&d<.85)steer.add(away.normalize().multiplyScalar((.85-d)*1.8));});
    if(Math.abs(pos.x)>4.7)steer.x-=Math.sign(pos.x)*2.5;if(Math.abs(pos.z)>2.65)steer.z-=Math.sign(pos.z)*2.5;if(pos.y<.65)steer.y+=2;if(pos.y>4.8)steer.y-=2;
    const obstacle=pos.clone().sub(new THREE.Vector3(3,.85,-1.8));const d=obstacle.length();if(d<1.5&&d>.001)steer.add(obstacle.normalize().multiplyScalar((1.5-d)*2));
    steer.normalize();pos.addScaledVector(steer,.018+(i%4)*.002);f.group.rotation.y=Math.atan2(steer.x,steer.z);f.group.rotation.z=-steer.y*.22;f.tail.rotation.y=Math.sin(t*8+f.phase)*.55;
   });
   if(biome)biome.traverse(o=>{if(o.isMesh&&o.name.toLowerCase().includes("leaf"))o.rotation.x=Math.sin(t*.8+o.id)*.025;});
   // Fish passing close to plants gently stirs their leaves.
   plants.forEach((p,i)=>{const near=fishActors.some(f=>f.group.position.distanceTo(p.position)<1.15);p.rotation.x+=(near?.1:0-p.rotation.x)*.04;});
   controls.update();renderer.render(scene,camera);
  };tick();api.current={reset:()=>{camera.position.set(7,5.3,9);controls.target.set(0,1.7,0);controls.update();}};
  return()=>{cancelAnimationFrame(raf);observer?.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});};
 },[fish.map(f=>f.id||f).join(','),decorations.join(',')]);
 return <div className="aquarium3d-shell"><div className="aquarium3d-viewport" ref={host}/><div className="aquarium3d-hud"><span><i/> ECOSSISTEMA 3D</span><small>Arraste para girar · Role para aproximar</small><button type="button" onClick={()=>api.current?.reset()}>Centralizar câmera</button></div></div>;
}