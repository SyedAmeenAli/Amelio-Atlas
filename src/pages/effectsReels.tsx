import {BLOB_FX,LOADER_FX,SKELETON_FX} from '../lib/reelFx5';import {FOOTER2_FX,SURFACE_FX,TRANSITION_FX} from '../lib/reelFx6';
import {LAYOUT_FX,OBJECT_FX,TYPE_FX} from '../lib/reelFx4';
import {useEffect,useRef,useState} from 'react';import {Part} from '../components/Recovery';import {part} from '../lib/load';
import type {D,P} from './Effects';
import {MICRO_FX,RFx,TEXT_FX} from '../lib/reelFx1';
import {FOOTER_FX,INBOX_FX,LOGO_FX} from '../lib/reelFx2';
import {CRAFT_FX,LIB_FX} from '../lib/reelFx3';
import {Snip,toFrame,uses} from '../lib/snippet';
const Island=part(()=>import('../components/Island'));
// The Atlas typeface is handed to each preview frame as data, because a locked frame may not load files itself.
let font:Promise<string>|null=null;
const fontCss=()=>font||(font=fetch('./fonts/archivo-latin-wght-normal.woff2').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise<string>((ok,no)=>{const f=new FileReader();f.onload=()=>ok(`@font-face{font-family:Archivo;font-weight:100 900;src:url(${f.result}) format('woff2')}`);f.onerror=no;f.readAsDataURL(b)})).catch(()=>{font=null;return''}));
/** Runs one snippet in a locked frame. Changing speed, easing or strength updates it without restarting. */
export function Reel({s,name,p}:{s:Snip;name:string;p:P}){
 const ref=useRef<HTMLIFrameElement>(null);const[doc,setDoc]=useState('');const u=uses(s);
 // only the settings this effect uses are read, so the lab can show which controls matter
 const dur=u.dur?p.dur:400,ease=u.ease?p.ease:'ease',k=u.k?p.k:50,rm=p.rm;const now=useRef({dur,ease,k,rm});now.current={dur,ease,k,rm};
 useEffect(()=>{let on=true;void fontCss().then(f=>{if(on)setDoc(toFrame(name,s,now.current,f))});return()=>{on=false}},[s,name,rm]);
 const send=()=>ref.current?.contentWindow?.postMessage({fx:now.current},'*');
 useEffect(send,[dur,ease,k]);
 // the frame is only made once its page is ready: filling an empty frame later can leave it blank
 if(!doc)return <div className="n9-skel" style={{width:'100%',height:240,borderRadius:10}} aria-hidden="true"/>;
 return <iframe key={rm?'still':'moving'} ref={ref} title={name+' preview'} sandbox="allow-scripts" srcDoc={doc} onLoad={send} style={{width:'100%',height:240,border:0,display:'block',background:'#F8F0E7',borderRadius:10}}/>}
const ALL:RFx[]=[...TEXT_FX,...MICRO_FX,...INBOX_FX,...FOOTER_FX,...LOGO_FX,...LIB_FX,...CRAFT_FX,...TYPE_FX,...LAYOUT_FX,...OBJECT_FX,...SKELETON_FX,...BLOB_FX,...LOADER_FX,...TRANSITION_FX,...FOOTER2_FX,...SURFACE_FX];
export type ReelD=D&{reel:string;tags:string;moves?:boolean;snip?:Snip};
export const REEL_FX:ReelD[]=[...ALL.map((e):ReelD=>({id:e.id,group:e.group,name:e.name,desc:e.desc,tags:e.tags,reel:e.reel,moves:e.moves,snip:e.snip,tall:true,code:`/* CSS */\n${e.snip.css.replace(/\}(?=[^}\s])/g,'}\n')}\n\n<!-- HTML -->\n${e.snip.html}${e.snip.js?`\n\n// JavaScript\n${e.snip.js}`:''}`,r:p=><Reel s={e.snip} name={e.name} p={p}/>})),
 {id:'r-island',group:'3D & generative',name:'Floating island, ten keywords',reel:'DhM8iCeN-4o',moves:true,tall:true,tags:'webgl 3d canvas 2d glow shadow click',
  desc:'One small 3D world and ten switches. Turn on one technique at a time and see what each word really does, so you can ask for it by name.',
  code:`Built with three.js (WebGL). The ten words to ask for, and the part of three.js behind each:\n\n 1  Displacement        noise moves the vertices, then computeVertexNormals()\n 2  Instanced foliage   InstancedMesh, with wind added in the vertex shader\n 3  Image-based light   PMREMGenerator + scene.environment + ACESFilmicToneMapping\n 4  Soft shadows        PCFSoftShadowMap (a lighter cousin of PCSS)\n 5  Ambient occlusion   GTAOPass\n 6  Flow map            scrolling noise along the water's UVs\n 7  Soft particles      Points with a soft round texture and depthWrite off\n 8  Height fog          colour mixed in by world height in the fragment shader\n 9  Light shafts        additive planes with a soft gradient (not true volumetrics)\n10  Bloom               UnrealBloomPass on emissive lanterns\n\nFull source: src/components/Island.tsx`,
  r:p=><Part wait={<span className="n9-note">Loading 3D…</span>}><Island p={p}/></Part>}];
