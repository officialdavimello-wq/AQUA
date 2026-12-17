import {useEffect,useRef} from 'react';
import * as THREE from 'three';
const P={
'neon-tetra':['#087f91','#27e7d4'],'betta':['#174eaa','#ec4e9b'],'guppy':['#dca52e','#39cbd0'],'angelfish':['#dfd0a5','#313b4b'],'discus':['#c95035','#e7bd55'],'goldfish':['#dc7024','#f6b944'],'arowana':['#9a6035','#d6ad69'],'peacock-bass':['#a98a3b','#e2c45d'],'dorado':['#c99b2e','#f0cf69'],'piranha':['#96968e','#c65b49'],'pirarucu':['#985638','#d68d59'],'pacu':['#826149','#c29b72'],'tambaqui':['#80563d','#c68c5b'],'traira':['#5f5839','#a99b67'],'pirarara':['#d99b27','#303d43'],'pintado':['#c8b99e','#5a4d3c'],'oscar':['#343d38','#e8a33a'],'corydoras':['#a2947c','#e5d9c3'],'ancistrus':['#584630','#9d8051'],'swordtail':['#36985a','#e9d66d'],'clownfish':['#ed702e','#f6e9d3'],'blue-tang':['#1267c8','#f4d735'],'lionfish':['#984337','#e8b17b'],'seahorse':['#c99b32','#f0d16d'],'yellowfin':['#b6a13a','#e7d34e'],'moray':['#506b45','#9caa68'],'butterflyfish':['#e6bc32','#242d38'],'grouper':['#806d59','#d0ad7c'],'sailfish':['#276b9d','#b9d8e4'],'barracuda':['#81979a','#c3d0c8'],'jau':['#4d5960','#9ba8a6'],'cachara':['#6c6258','#c0b4a0'],'trairao':['#65563d','#a58c60'],'matrinxa':['#8d8d72','#d0c18b'],'robalo':['#82948d','#d0d7c8'],'blue-marlin':['#15518b','#9dc4dc']};
export default function Fish3D({id,name}){
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer,raf,observer;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,50);
  camera.position.set(0,-5.8,1);camera.lookAt(0,0,0);
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});}catch{return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.setClearColor(0,0);el.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff,1.35));
  const key=new THREE.DirectionalLight(0xffe8c4,1.8);key.position.set(-2,-4,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0x75cde0,.65);fill.position.set(2,2,1);scene.add(fill);
  const root=new THREE.Group();scene.add(root);
  const [bc,fc]=P[id]||['#258ca4','#d5c77b'];
  const bodyMat=new THREE.MeshLambertMaterial({color:bc,flatShading:true}),finMat=new THREE.MeshLambertMaterial({color:fc,flatShading:true,side:THREE.DoubleSide}),dark=new THREE.MeshLambertMaterial({color:'#18232a'});
  const long=['moray','barracuda','sailfish','blue-marlin','arowana','traira','trairao','yellowfin'].includes(id),tall=['angelfish','discus','butterflyfish'].includes(id);
  const rings=long?[[-1.15,.03],[-.88,.28],[-.48,.39],[.2,.34],[.68,.23],[.95,.12],[1.08,.025]]:tall?[[-.78,.03],[-.55,.36],[-.2,.57],[.25,.54],[.58,.34],[.78,.03]]:[[-.95,.025],[-.72,.24],[-.35,.43],[.18,.46],[.58,.31],[.88,.10],[1,.02]];
  const verts=[],indices=[],sides=7;
  rings.forEach(([x,r])=>{for(let j=0;j<sides;j++){const a=j/sides*Math.PI*2;verts.push(x,Math.cos(a)*r*.78,Math.sin(a)*r);}});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides,c=(i+1)*sides+(j+1)%sides,d=(i+1)*sides+j;indices.push(a,b,d,b,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();root.add(new THREE.Mesh(geo,bodyMat));
  const tri=(pts,mat=finMat,parent=root)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,2]);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);parent.add(m);return m;};
  const tail=new THREE.Group();tail.position.x=-.91;root.add(tail);
  tri([[0,0,0],[-.58,0,.38],[-.52,0,-.38]],finMat,tail);
  tri([[-.05,0,.03],[-.62,0,.48],[-.4,0,.05]],finMat,tail);tri([[-.05,0,-.03],[-.4,0,-.05],[-.62,0,-.48]],finMat,tail);
  tri([[-.55,0,.28],[.38,0,.34],[.12,0,.72]]);tri([[-.38,0,-.28],[.32,0,-.32],[.02,0,-.62]]);
  const pectorals=[];
  for(const side of [-1,1]){const fin=tri([[.15,side*.29,-.02],[.55,side*.72,-.12],[.28,side*.35,-.34]]);fin.userData.phase=side;pectorals.push(fin);const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,5,4),dark);eye.position.set(.62,side*.28,.14);root.add(eye);}
  if(id==='swordtail')tri([[-.9,0,0],[-1.65,0,.08],[-.88,0,.12]]);
  if(id==='blue-marlin'||id==='sailfish')tri([[.6,0,.22],[.95,0,.9],[.18,0,.28]]);
  if(id==='lionfish')for(let i=0;i<6;i++){const z=-.28+i*.1;tri([[-.35,0,z],[.15,0,z+.06],[-.72,0,z+.3]]);}
  if(id==='clownfish'||id==='piranha')for(const x of [-.25,.22]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.075,.63,.53),new THREE.MeshLambertMaterial({color:'#f2e8cf'}));stripe.position.set(x,0,.02);root.add(stripe);}
  if(id==='peacock-bass'){const spot=new THREE.Mesh(new THREE.CircleGeometry(.1,6),dark);spot.position.set(-.7,-.36,.02);root.add(spot);}
  if(id==='seahorse'){root.scale.set(.72,.8,1.18);root.rotation.y=-.15;}
  if(id==='moray')root.scale.y=.72;
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  observer=new ResizeObserver(resize);observer.observe(el);resize();
  const clock=new THREE.Clock();const tick=()=>{raf=requestAnimationFrame(tick);const t=clock.getElapsedTime();tail.rotation.z=Math.sin(t*7.2)*.48;tail.rotation.x=Math.sin(t*7.2)*.12;pectorals.forEach((f,i)=>f.rotation.x=Math.sin(t*8+i)*.18);renderer.render(scene,camera);};tick();
  return()=>{cancelAnimationFrame(raf);observer?.disconnect();renderer.dispose();renderer.domElement.remove();scene.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});};
 },[id]);
 return <div className="fish3d-view" ref={host} role="img" aria-label={name||id+' em 3D'}/>;
}