// Live 3D viewport for the Shape & Vector Lab. The mesh is rebuilt from the active grid or vector source whenever it changes.
import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {STLExporter} from 'three/examples/jsm/exporters/STLExporter.js';
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {buildGeometry,tris,size} from '../lib/shape3d';
import {Prepared,vectorGeometry} from '../lib/vector3d';
import type {G} from '../lib/shapePresets';
import type {O3} from '../lib/shapeProjects';
export type StageApi={glb:()=>Promise<{buf:ArrayBuffer;info:string}>;stl:()=>Promise<{buf:ArrayBuffer;info:string}>;png:(transparent:boolean)=>Promise<Blob|null>;view:(name:string)=>void;fit:()=>void;hasMesh:()=>boolean};
type P={active:boolean;src:'grid'|'vector';g:G;vec:Prepared|null;depth:number;color:string;o3:O3;wire:boolean;vlayer:number;vcol:boolean;onStats:(s:string)=>void;onNote:(s:string)=>void};
const VIEWS:Record<string,[number,number,number]>={Isometric:[1,1.1,1.5],Front:[0,.2,1.9],Side:[1.9,.2,0],Top:[0,2,.001]};
let noise:THREE.CanvasTexture|null=null;
const noiseTex=()=>{if(noise)return noise;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;const im=x.createImageData(256,256);for(let i=0;i<256*256;i++){const v=110+Math.random()*100+Math.sin(i*.07)*10;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}x.putImageData(im,0,0);noise=new THREE.CanvasTexture(c);noise.wrapS=noise.wrapT=THREE.RepeatWrapping;noise.repeat.set(.4,.4);return noise};
const ShapeStage=forwardRef<StageApi,P>(function ShapeStage(p,ref){
 const mount=useRef<HTMLDivElement>(null);const T=useRef<any>({});const[noGL,setNoGL]=useState(false);const[ready,setReady]=useState(0);const{o3}=p;
 const dep=useRef(p.depth);dep.current=p.depth;
 const fitCam=()=>{const t=T.current;if(!t.act||!t.mesh)return;const dir=t.act.position.clone().sub(t.ctl.target).normalize();const r=t.rad;t.ctl.target.set(0,dep.current/2,0);if(t.act.isOrthographicCamera){t.act.zoom=Math.min(2.2,18/(r*1.25));t.act.updateProjectionMatrix();t.act.position.copy(dir.multiplyScalar(60)).add(t.ctl.target)}else{const dist=r/Math.sin(THREE.MathUtils.degToRad(t.pc.fov/2))*1.05;t.act.position.copy(dir.multiplyScalar(dist)).add(t.ctl.target)}t.ctl.update()};
 useImperativeHandle(ref,()=>({
  hasMesh:()=>!!T.current.mesh,
  view:(name)=>{const t=T.current;if(!t.act||!t.mesh)return;const v=VIEWS[name];const d=Math.max(14,t.rad*2.4);t.act.position.set(v[0]*d,v[1]*d+p.depth/2,v[2]*d);t.ctl.target.set(0,p.depth/2,0);t.ctl.update()},
  fit:()=>fitCam(),
  fitOLD:()=>{const t=T.current;if(!t.act||!t.mesh)return;const dir=t.act.position.clone().sub(t.ctl.target).normalize();const r=t.rad;t.ctl.target.set(0,p.depth/2,0);if(t.act.isOrthographicCamera){t.act.zoom=Math.min(2.2,18/(r*1.25));t.act.updateProjectionMatrix();t.act.position.copy(dir.multiplyScalar(60)).add(t.ctl.target)}else{const dist=r/Math.sin(THREE.MathUtils.degToRad(t.pc.fov/2))*1.05;t.act.position.copy(dir.multiplyScalar(dist)).add(t.ctl.target)}t.ctl.update()},
  png:async(transparent)=>{const t=T.current;if(!t.r)return null;const{sc,r}=t;const bg=sc.background,gv=t.grid.visible;if(transparent){sc.background=null;t.grid.visible=false;r.setClearAlpha(0)}r.render(sc,t.act);const blob:Blob|null=await new Promise(res=>r.domElement.toBlob(res,'image/png'));if(transparent){sc.background=bg;t.grid.visible=gv;r.setClearAlpha(1)}return blob},
  glb:async()=>{const m=T.current.mesh;if(!m)throw new Error('There is no 3D shape yet. Draw something first.');const buf:ArrayBuffer=await new Promise((res,rej)=>new GLTFExporter().parse(m,r=>res(r as ArrayBuffer),rej,{binary:true}));
   const sc:any=await new Promise((res,rej)=>new GLTFLoader().parse(buf,'',res,rej));let v=0,mc=0;sc.scene.traverse((o:any)=>{if(o.isMesh){mc++;v+=o.geometry.attributes.position.count}});if(!v)throw new Error('The GLB re-import found no geometry.');
   return{buf,info:`re-imported with three GLTFLoader: ${mc} mesh, ${v.toLocaleString()} vertices`}},
  stl:async()=>{const m=T.current.mesh;if(!m)throw new Error('There is no 3D shape yet. Draw something first.');const dv=new STLExporter().parse(m,{binary:true}) as unknown as DataView;const buf=dv.buffer.slice(dv.byteOffset,dv.byteOffset+dv.byteLength) as ArrayBuffer;
   const expect=Math.round((m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3);const got=Math.round(new STLLoader().parse(buf).attributes.position.count/3);if(got!==expect)throw new Error(`STL failed validation: ${got} triangles read back, ${expect} expected.`);
   return{buf,info:`re-read with three STLLoader: ${got.toLocaleString()} triangles`}}}),[p.depth]);
 // scene, renderer and controls
 useEffect(()=>{const el=mount.current!;const sc=new THREE.Scene();const pc=new THREE.PerspectiveCamera(40,1,.1,400);pc.position.set(14,16,22);const oc=new THREE.OrthographicCamera(-18,18,18,-18,.1,400);oc.position.copy(pc.position);
  const hemi=new THREE.HemisphereLight(0xffffff,0x998877,1);sc.add(hemi);
  const key=new THREE.DirectionalLight(0xffffff,2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const sh=key.shadow.camera as THREE.OrthographicCamera;sh.left=-26;sh.right=26;sh.top=26;sh.bottom=-26;sh.near=1;sh.far=140;key.shadow.bias=-.0004;sc.add(key);
  const rim=new THREE.DirectionalLight(0xffffff,.4);sc.add(rim);
  const grid=new THREE.GridHelper(40,40,0x887766,0xccbbaa);sc.add(grid);const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.ShadowMaterial({opacity:.28}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);
  T.current={sc,pc,oc,act:pc,hemi,key,rim,grid,ground,mesh:null,rad:12};
  let r:THREE.WebGLRenderer;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{setNoGL(true);return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;el.appendChild(r.domElement);r.domElement.style.display='block';T.current.r=r;
  try{const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose()}catch{/* environment optional */}
  const ctl=new OrbitControls(pc,r.domElement);ctl.enableDamping=true;T.current.ctl=ctl;
  const fit=()=>{const w=Math.max(120,el.clientWidth),h=Math.max(120,el.clientHeight);r.setSize(w,h);pc.aspect=w/h;pc.updateProjectionMatrix();const a=w/h;oc.left=-18*a;oc.right=18*a;oc.top=18;oc.bottom=-18;oc.updateProjectionMatrix()};fit();const ro=new ResizeObserver(fit);ro.observe(el);
  let raf=0;const loop=()=>{if(T.current.on){ctl.update();r.render(sc,T.current.act)}raf=requestAnimationFrame(loop)};loop();setReady(v=>v+1);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();p.onNote('WebGL context lost: reload the page to restore the 3D view.')});
  return()=>{cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();r.dispose();if(r.domElement.parentNode===el)el.removeChild(r.domElement)}},[]);
 useEffect(()=>{T.current.on=p.active},[p.active,ready]);
 // lighting, camera type and background
 useEffect(()=>{const t=T.current;if(!t.key)return;const az=o3.az*Math.PI/180,el=o3.el*Math.PI/180,R=34;
  t.key.position.set(Math.cos(el)*Math.sin(az)*R,Math.sin(el)*R,Math.cos(el)*Math.cos(az)*R);t.key.intensity=o3.inten;t.key.color.set(o3.lcol);t.key.castShadow=o3.shadow;t.key.shadow.radius=1+o3.shSoft*2;
  t.rim.position.set(-Math.cos(el)*Math.sin(az)*R,12,-Math.cos(el)*Math.cos(az)*R);t.rim.intensity=o3.rim;t.hemi.intensity=o3.fill;
  t.ground.visible=o3.shadow&&o3.ground!=='none';(t.ground.material as THREE.ShadowMaterial).opacity=o3.shOp;t.grid.visible=o3.ground==='grid';t.sc.background=new THREE.Color(o3.bgc);t.sc.environmentIntensity=o3.env;
  if(t.ctl){t.ctl.autoRotate=o3.auto;const want=o3.ortho?t.oc:t.pc;if(t.act!==want){want.position.copy(t.act.position);want.quaternion.copy(t.act.quaternion);t.act=want;t.ctl.object=want;t.ctl.update()}}},
  [o3.az,o3.el,o3.inten,o3.lcol,o3.shadow,o3.shSoft,o3.shOp,o3.rim,o3.fill,o3.ground,o3.bgc,o3.env,o3.auto,o3.ortho,ready]);
 // geometry and material
 useEffect(()=>{const t=T.current;if(!t.sc)return;if(t.mesh){t.sc.remove(t.mesh);t.mesh.geometry.dispose();(t.mesh.material as THREE.Material).dispose();t.mesh=null}
  let geo:THREE.BufferGeometry|null=null;
  try{
   const base={depth:p.depth,bevel:o3.bevel,bevelSeg:o3.bseg,soft:o3.soft,twist:o3.twist,taper:o3.taper};
   if(p.src==='vector'&&p.vec)geo=vectorGeometry(p.vec,{...base,layer:p.vlayer,useColour:p.vcol&&p.vec.colours>1});
   else if(p.src==='grid'&&o3.surf==='smooth')geo=buildGeometry(p.g,base);
   else if(p.src==='grid'){const parts:THREE.BufferGeometry[]=[];const n=p.g.length,m=p.g[0]?.length||0;p.g.forEach((row,y)=>row.forEach((v,x)=>{if(v){const b=new THREE.BoxGeometry(1,p.depth,1);b.translate(x-(m-1)/2,p.depth/2,y-(n-1)/2);parts.push(b)}}));if(parts.length){geo=mergeGeometries(parts,false)!;parts.forEach(x=>x.dispose())}}
  }catch(e){p.onNote('3D geometry could not be built: '+(e as Error).message+' The previous shape is hidden until the source is valid again.')}
  if(!geo){p.onStats('');return}
  const mat=new THREE.MeshPhysicalMaterial({color:geo.attributes.color?'#ffffff':p.color,vertexColors:!!geo.attributes.color,roughness:o3.rough,metalness:o3.metal,clearcoat:o3.clear,clearcoatRoughness:.1,transmission:o3.trans,thickness:o3.trans?1.5:0,ior:1.45,wireframe:p.wire,transparent:o3.op3<1,opacity:o3.op3,bumpMap:o3.bump>0?noiseTex():null,bumpScale:o3.bump*2.2});
  const m=new THREE.Mesh(geo,mat);m.name='AmelioShape';m.castShadow=true;m.receiveShadow=true;t.sc.add(m);t.mesh=m;
  geo.computeBoundingSphere();t.rad=Math.max(6,geo.boundingSphere!.radius);if(!t.fitted){t.fitted=true;setTimeout(fitCam,0)}const sz=size(geo);p.onStats(`${geo.attributes.position.count.toLocaleString()} vertices · ${tris(geo).toLocaleString()} triangles · ${sz.x.toFixed(1)} × ${sz.y.toFixed(1)} × ${sz.z.toFixed(1)} units`)},
  [p.src,p.g,p.vec,p.vlayer,p.vcol,p.depth,p.color,p.wire,o3.surf,o3.bevel,o3.bseg,o3.soft,o3.twist,o3.taper,o3.rough,o3.metal,o3.clear,o3.trans,o3.bump,o3.op3,ready]);
 return <div ref={mount} className="sv-stage3d" role="group" aria-label="3D preview. Drag to orbit, scroll to zoom, right-drag to pan.">{noGL&&<div className="sv-nogl">This browser could not create a WebGL context, so the 3D view is off. The grid, vector, SVG and PNG tools still work.</div>}</div>});
export default ShapeStage;
