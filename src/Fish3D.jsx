import {useEffect,useRef} from 'react';
import * as THREE from 'three';
export default function Fish3D({id,name}){
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer,raf,observer;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,-5.2,1.1);camera.lookAt(0,0,0);
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setClearColor(0,0);
  el.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xcdf8ff,0x15334a,2));
  const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-2,-3,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0x42d9ff,1.8);rim.position.set(2,3,1);scene.add(rim);
  const group=new THREE.Group();scene.add(group);
  const palette={
   'neon-tetra':['#087d91','#20e6d7'],'betta':['#174eaa','#ec4e9b'],'guppy':['#e4a82b','#37c7cf'],'angelfish':['#e8d9b0','#262c36'],'discus':['#d95b39','#e6c15b'],'goldfish':['#e77822','#f7bc42'],'arowana':['#a66d38','#d5ad62'],'peacock-bass':['#b08a37','#e2c45d'],'dorado':['#d2a52f','#f0d06c'],'piranha':['#a8a7a0','#bd5545'],'pirarucu':['#a45e3c','#d58c55'],'pacu':['#8e684b','#bd9b70'],'tambaqui':['#8a5b3d','#c68c5b'],'traira':['#665a37','#a69b64'],'pirarara':['#e2a52d','#303b40'],'pintado':['#d6c4a3','#5a4d3c'],'oscar':['#343d38','#e8a33a'],'corydoras':['#a99b82','#e5d9c3'],'ancistrus':['#5d4a32','#9c8050'],'swordtail':['#369b58','#e9d66d'],'clownfish':['#ed702e','#f6e9d3'],'blue-tang':['#1267c8','#f4d735'],'lionfish':['#9c4434','#e8b17b'],'seahorse':['#d5a43a','#f0d16d'],'yellowfin':['#b9a53a','#e7d34e'],'moray':['#557047','#9caa68'],'butterflyfish':['#f2c839','#242d38'],'grouper':['#8b7560','#d0ad7c'],'sailfish':['#276b9d','#b9d8e4'],'barracuda':['#81979a','#c3d0c8'],'jau':['#4d5960','#9ba8a6'],'cachara':['#6c6258','#c0b4a0'],'trairao':['#65563d','#a58c60'],'matrinxa':['#8d8d72','#d0c18b'],'robalo':['#8b9a92','#d0d7c8'],'blue-marlin':['#15518b','#9dc4dc']
  };
  const colors=palette[id]||['#258ca4','#d5c77b'];const mat=new THREE.MeshStandardMaterial({color:colors[0],roughness:.7,flatShading:true});const finmat=new THREE.MeshStandardMaterial({color:colors[1],roughness:.75,flatShading:true,side:THREE.DoubleSide});const dark=new THREE.MeshStandardMaterial({color:0x101820,roughness:.4});
  const tall=['angelfish','seahorse','discus'].includes(id),long=['moray','barracuda','sailfish','blue-marlin','arowana','traira','trairao'].includes(id);
  const body=new THREE.Mesh(new THREE.IcosahedronGeometry(1,tall?2:1),mat);body.scale.set(long?1.35:1,tall?.36:.43,tall?1.05:.67);group.add(body);
  const makeFin=(points,material=finmat)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2]);geo.computeVertexNormals();const m=new THREE.Mesh(geo,material);group.add(m);return m};
  makeFin([[.72,0,0],[1.42,0,.55],[1.35,0,-.5]]);
  makeFin([[-.35,0,.43],[.3,0,.4],[-.1,0,1.12]]);
  makeFin([[-.25,0,-.38],[.4,0,-.34],[.12,0,-.92]]);
  makeFin([[-.2,-.34,-.1],[.35,-.85,-.55],[.42,-.35,.05]]);
  if(id==='blue-marlin'||id==='sailfish')makeFin([[-.72,0,.1],[-1.9,0,.18],[-.65,0,.22]],mat);
  if(id==='lionfish'){for(let i=0;i<7;i++){const z=-.5+i*.16;makeFin([[-.2,0,z],[.15,0,z+.08],[-.48,0,z+.32]])}}
  if(id==='seahorse'){body.scale.set(.5,.42,1.15);body.position.z=.15;makeFin([[-.1,0,-.8],[.1,0,-.8],[.02,0,-1.35]])}
  if(id==='swordtail')makeFin([[1.15,0,0],[2.0,0,.08],[1.15,0,.12]]);
  for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),dark);eye.position.set(-.55,side*.37,.18);group.add(eye)}
  if(id==='clownfish'||id==='piranha'){for(const x of [-.35,.05]){const stripe=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,5,12),finmat);stripe.position.set(x,0,0);stripe.rotation.y=Math.PI/2;group.add(stripe)}}
  if(id==='peacock-bass'){const spot=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),dark);spot.position.set(.85,-.05,0);group.add(spot)}
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(el);resize();
  const clock=new THREE.Clock();const tick=()=>{raf=requestAnimationFrame(tick);const t=clock.getElapsedTime();group.rotation.z=Math.sin(t*1.7)*.045;group.rotation.y=Math.sin(t*.8)*.05;renderer.render(scene,camera)};tick();
  return()=>{cancelAnimationFrame(raf);observer?.disconnect();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()})};
 },[id]);
 return <div className="fish3d-view" ref={host} role="img" aria-label={name||id+' em 3D'}/>;
}