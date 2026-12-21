p='src/pages/ShapeLab.tsx';s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b)
rep("import {download,svgToPng} from '../lib/io';","import {download,svgToPng,idbGet,idbSet} from '../lib/io';import {STLExporter} from 'three/examples/jsm/exporters/STLExporter.js';import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';import {buildGeometry,tris,size} from '../lib/shape3d';")
rep("const[msg,setMsg]=useState('');","const[msg,setMsg]=useState('');const[o3,setO3]=useState(D3);const[stats,setStats]=useState('');const up3=(q:Partial<typeof D3>)=>setO3(x=>({...x,...q}));")
rep("export default function ShapeLab(){","const D3={surf:'smooth' as 'smooth'|'blocks',bevel:.12,bseg:3,soft:0,twist:0,taper:1,rough:.5,metal:.05,clear:0,trans:0,az:35,el:45,inten:2.2,fill:1,env:.6,shadow:true,ground:'grid' as 'grid'|'shadow'|'none',bgc:'#EFE7DA',auto:false};\nconst MATS:[string,Partial<typeof D3>&{col?:string}][]=[['Matte clay',{rough:.95,metal:0,clear:0,trans:0}],['Gloss plastic',{rough:.3,metal:0,clear:1,trans:0}],['Brushed metal',{rough:.4,metal:1,clear:0,trans:0}],['Polished gold',{rough:.18,metal:1,clear:0,trans:0,col:'#D4AF37'}],['Frosted glass',{rough:.35,metal:0,clear:0,trans:1}],['Clear glass',{rough:.03,metal:0,clear:0,trans:1}]];\nconst LIGHTS:[string,Partial<typeof D3>][]=[['Studio',{az:35,el:45,inten:2.2,fill:1,env:.6}],['Soft',{az:20,el:60,inten:1.2,fill:1.6,env:1}],['Dramatic',{az:100,el:25,inten:3.6,fill:.2,env:.25}],['Top light',{az:0,el:85,inten:2.6,fill:.8,env:.5}]];\nconst CAMS:[string,[number,number,number]][]=[['Isometric',[14,16,22]],['Front',[0,5,30]],['Side',[30,5,0]],['Top',[0,34,.01]]];\nexport default function ShapeLab(){")
a=s.index(" // three scene");b=s.index(" const glb=async");
new=r""" // three scene
 useEffect(()=>{const el=mount.current!;const sc=new THREE.Scene();sc.background=new THREE.Color(D3.bgc);const cam=new THREE.PerspectiveCamera(40,1,.1,300);cam.position.set(14,16,22);
  const hemi=new THREE.HemisphereLight(0xffffff,0x998877,1);sc.add(hemi);const key=new THREE.DirectionalLight(0xffffff,2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const sh=key.shadow.camera as THREE.OrthographicCamera;sh.left=-24;sh.right=24;sh.top=24;sh.bottom=-24;sh.near=1;sh.far=120;key.shadow.bias=-.0004;sc.add(key);
  const grid=new THREE.GridHelper(40,40,0x887766,0xccbbaa);sc.add(grid);const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.28}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);
  three.current={sc,cam,hemi,key,grid,ground,mesh:null as THREE.Mesh|null,ctl:null as any,r:null as any};setReady(v=>v+1);
  let r:THREE.WebGLRenderer;try{r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch{setNoGL(true);return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;el.appendChild(r.domElement);three.current.r=r;
  try{const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose()}catch{}
  const ctl=new OrbitControls(cam,r.domElement);ctl.enableDamping=true;three.current.ctl=ctl;
  const fit=()=>{const w=el.clientWidth;r.setSize(w,Math.min(w,520));cam.aspect=w/Math.min(w,520);cam.updateProjectionMatrix()};fit();const ro=new ResizeObserver(fit);ro.observe(el);
  let raf=0;const loop=()=>{ctl.update();r.render(sc,cam);raf=requestAnimationFrame(loop)};loop();setReady(v=>v+1);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setMsg('WebGL context lost; reload the page to restore the 3D view.')});
  return()=>{cancelAnimationFrame(raf);ro.disconnect();ctl.dispose();r.dispose();el.removeChild(r.domElement)}},[]);
 useEffect(()=>{const t=three.current;if(!t.key)return;const az=o3.az*Math.PI/180,el=o3.el*Math.PI/180,R=34;t.key.position.set(Math.cos(el)*Math.sin(az)*R,Math.sin(el)*R,Math.cos(el)*Math.cos(az)*R);t.key.intensity=o3.inten;t.key.castShadow=o3.shadow;t.hemi.intensity=o3.fill;t.ground.visible=o3.shadow&&o3.ground!=='none';t.grid.visible=o3.ground==='grid';t.sc.background=new THREE.Color(o3.bgc);t.sc.environmentIntensity=o3.env;if(t.ctl)t.ctl.autoRotate=o3.auto},[o3.az,o3.el,o3.inten,o3.shadow,o3.fill,o3.ground,o3.bgc,o3.env,o3.auto,ready]);
 useEffect(()=>{const t=three.current;if(!t.sc)return;if(t.mesh){t.sc.remove(t.mesh);t.mesh.geometry.dispose();(t.mesh.material as THREE.Material).dispose()}
  let geo:THREE.BufferGeometry|null=null;
  if(o3.surf==='smooth')geo=buildGeometry(g,{depth,bevel:o3.bevel,bevelSeg:o3.bseg,soft:o3.soft,twist:o3.twist,taper:o3.taper});
  else{const geos:THREE.BufferGeometry[]=[];g.forEach((row,y)=>row.forEach((v,x)=>{if(v){const b=new THREE.BoxGeometry(1,depth,1);b.translate(x-(n-1)/2,depth/2,y-(n-1)/2);geos.push(b)}}));if(geos.length){geo=mergeGeometries(geos,false)!;geos.forEach(x=>x.dispose())}}
  if(!geo){t.mesh=null;setStats('');return}
  const mat=new THREE.MeshPhysicalMaterial({color,roughness:o3.rough,metalness:o3.metal,clearcoat:o3.clear,clearcoatRoughness:.1,transmission:o3.trans,thickness:o3.trans?1.5:0,ior:1.45,wireframe:wire});
  const m=new THREE.Mesh(geo,mat);m.name='AmelioShape';m.castShadow=true;m.receiveShadow=true;t.sc.add(m);t.mesh=m;const sz=size(geo);setStats(`${geo.attributes.position.count.toLocaleString()} vertices · ${tris(geo).toLocaleString()} triangles · ${sz.x.toFixed(1)} × ${sz.y.toFixed(1)} × ${sz.z.toFixed(1)} units`)},[g,depth,color,wire,n,ready,o3.surf,o3.bevel,o3.bseg,o3.soft,o3.twist,o3.taper,o3.rough,o3.metal,o3.clear,o3.trans]);
 const cam=(p:[number,number,number])=>{const c=three.current;if(!c.cam)return;c.cam.position.set(...p);c.ctl?.target.set(0,depth/2,0);c.ctl?.update()};
 const stl=async()=>{const m=three.current.mesh;if(!m){setMsg('Draw something first');return}const ex=new STLExporter();const dv=ex.parse(m,{binary:true}) as unknown as DataView;const buf=dv.buffer.slice(dv.byteOffset,dv.byteOffset+dv.byteLength) as ArrayBuffer;const expect=Math.round(((m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count))/3);let got=0;try{const q=new STLLoader().parse(buf);got=Math.round(q.attributes.position.count/3)}catch{setMsg('STL failed validation');return}if(got!==expect){setMsg(`STL failed validation: ${got} triangles read back, ${expect} expected.`);return}download('amelio-shape.stl',new Blob([buf],{type:'model/stl'}));setMsg(`STL exported (${(buf.byteLength/1024).toFixed(0)} KB), re-read with three STLLoader: ${got} triangles. STL has no colour or material. Not yet checked in a slicer.`)};
 const save3=async()=>{await idbSet('shape-project',{n,g,color,depth,o3});setMsg('Saved in this browser (grid, colour and all 3D settings).')};
 const open3=async()=>{const p=await idbGet<any>('shape-project');if(!p){setMsg('No saved shape yet');return}setN(p.n);setG(p.g);setColor(p.color);setDepth(p.depth);setO3({...D3,...p.o3});hist.current=[];fut.current=[];setMsg('Opened the saved shape.')};
"""
s=s[:a]+new+s[b:]
a=s.index("    <div className=\"card row\" style={{marginTop:10}}><label className=\"f\" style={{flex:1}}>Extrusion depth");b=s.index("    <div className=\"row\" style={{margin:'10px 0'}}><button className=\"btn\" onClick={()=>download('shape.svg'")
ui=r"""    <div className="card" style={{marginTop:10,display:'grid',gap:8}}><b>Shape</b>
     <div className="row" role="group" aria-label="Surface style">{([['smooth','Smooth outline (bevel)'],['blocks','Blocks (one box per cell)']] as const).map(([k,l])=><button key={k} className={'chip'+(o3.surf===k?' on':'')} aria-pressed={o3.surf===k} onClick={()=>up3({surf:k})}>{l}</button>)}</div>
     <label className="f">Height {depth}<input type="range" min={1} max={12} step={0.5} value={depth} onChange={e=>setDepth(+e.target.value)}/></label>
     {o3.surf==='smooth'?<label className="f">Bevel (rounded edge) {o3.bevel.toFixed(2)}<input type="range" aria-label="Bevel" min={0} max={0.45} step={0.01} value={o3.bevel} onChange={e=>up3({bevel:+e.target.value})}/></label>:<div className="note">Bevel, soft corners, taper and twist need the smooth outline.</div>}
     <label className="f">Colour<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label>
     <div className="note" role="status" data-mesh-stats>{stats||'No mesh yet'}</div></div>
    <div data-adv className="card" style={{marginTop:10,display:'grid',gap:8}}><b>Bevel detail, soft corners, taper and twist</b>
     <label className="f">Bevel smoothness {o3.bseg} steps<input type="range" aria-label="Bevel smoothness" min={1} max={8} value={o3.bseg} onChange={e=>up3({bseg:+e.target.value})}/></label>
     <label className="f">Soft corners {o3.soft.toFixed(2)} cell<input type="range" aria-label="Soft corners" min={0} max={0.5} step={0.02} value={o3.soft} onChange={e=>up3({soft:+e.target.value})}/></label>
     <label className="f">Taper (top size) {Math.round(o3.taper*100)}%<input type="range" aria-label="Taper" min={0.2} max={1.6} step={0.05} value={o3.taper} onChange={e=>up3({taper:+e.target.value})}/></label>
     <label className="f">Twist {o3.twist}°<input type="range" aria-label="Twist" min={-180} max={180} step={5} value={o3.twist} onChange={e=>up3({twist:+e.target.value})}/></label>
     <button className="chip" onClick={()=>up3({bevel:.12,bseg:3,soft:0,taper:1,twist:0})}>Reset these</button></div>
    <div className="card" style={{marginTop:10,display:'grid',gap:8}}><b>Material</b>
     <div className="row">{MATS.map(([k,m])=><button key={k} className="chip" onClick={()=>{const{col,...rest}=m;up3(rest);if(col)setColor(col)}}>{k}</button>)}<button className="chip" aria-pressed={wire} onClick={()=>setWire(!wire)}>Wireframe</button></div>
     <div data-adv style={{display:'grid',gap:8}}><label className="f">Roughness {o3.rough.toFixed(2)}<input type="range" aria-label="Roughness" min={0} max={1} step={0.01} value={o3.rough} onChange={e=>up3({rough:+e.target.value})}/></label>
     <label className="f">Metalness {o3.metal.toFixed(2)}<input type="range" aria-label="Metalness" min={0} max={1} step={0.01} value={o3.metal} onChange={e=>up3({metal:+e.target.value})}/></label>
     <label className="f">Gloss coat {o3.clear.toFixed(2)}<input type="range" aria-label="Gloss coat" min={0} max={1} step={0.05} value={o3.clear} onChange={e=>up3({clear:+e.target.value})}/></label>
     <label className="f">Transparency (glass) {o3.trans.toFixed(2)}<input type="range" aria-label="Transparency" min={0} max={1} step={0.05} value={o3.trans} onChange={e=>up3({trans:+e.target.value})}/></label></div></div>
    <div data-adv className="card" style={{marginTop:10,display:'grid',gap:8}}><b>Light, shadow and background</b>
     <div className="row">{LIGHTS.map(([k,m])=><button key={k} className="chip" onClick={()=>up3(m)}>{k}</button>)}</div>
     <label className="f">Light direction {o3.az}°<input type="range" aria-label="Light direction" min={0} max={360} value={o3.az} onChange={e=>up3({az:+e.target.value})}/></label>
     <label className="f">Light height {o3.el}°<input type="range" aria-label="Light height" min={5} max={90} value={o3.el} onChange={e=>up3({el:+e.target.value})}/></label>
     <label className="f">Light strength {o3.inten.toFixed(1)}<input type="range" aria-label="Light strength" min={0} max={5} step={0.1} value={o3.inten} onChange={e=>up3({inten:+e.target.value})}/></label>
     <label className="f">Fill light {o3.fill.toFixed(1)}<input type="range" aria-label="Fill light" min={0} max={3} step={0.1} value={o3.fill} onChange={e=>up3({fill:+e.target.value})}/></label>
     <label className="f">Reflections {o3.env.toFixed(1)}<input type="range" aria-label="Reflections" min={0} max={2} step={0.1} value={o3.env} onChange={e=>up3({env:+e.target.value})}/></label>
     <div className="row"><button className="chip" aria-pressed={o3.shadow} onClick={()=>up3({shadow:!o3.shadow})}>Shadow {o3.shadow?'on':'off'}</button><label className="f" style={{display:'inline-flex',gap:6}}>Ground<select className="in" style={{width:'auto'}} value={o3.ground} onChange={e=>up3({ground:e.target.value as any})}><option value="grid">Grid</option><option value="shadow">Shadow only</option><option value="none">None</option></select></label><label className="f" style={{display:'inline-flex',gap:6}}>Background<input type="color" value={o3.bgc} onChange={e=>up3({bgc:e.target.value})}/></label></div></div>
    <div className="card row" style={{marginTop:10}}><b>Camera</b>{CAMS.map(([k,p])=><button key={k} className="chip" onClick={()=>cam(p)}>{k}</button>)}<button className="chip" aria-pressed={o3.auto} onClick={()=>up3({auto:!o3.auto})}>Auto-rotate</button></div>
"""
s=s[:a]+ui+s[b:]
rep("<button className=\"btn ghost\" onClick={glb}>GLB (3D)</button>","<button className=\"btn ghost\" onClick={glb}>GLB (3D)</button><button className=\"btn ghost\" onClick={stl}>STL (print)</button><button className=\"btn ghost\" onClick={save3}>Save</button><button className=\"btn ghost\" onClick={open3}>Open saved</button>")
open(p,'w',encoding='utf8').write(s)
