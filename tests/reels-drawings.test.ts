import {beforeEach,describe,expect,it} from 'vitest';
import {REEL_FX} from '../src/pages/effectsReels';import {REELS,REPOS} from '../src/lib/reels';import {toFrame,toHtml,toPrompt,toReact,uses} from '../src/lib/snippet';
import {PRESETS,cssVars,model,sheet,spec} from '../src/lib/drawing';import {createDrawing,loadDrawing,presetDoc} from '../src/lib/drawProjects';
import {duplicate,listAll,moveToTrash,rename,restoreFromTrash} from '../src/lib/projectsHub';import {makeBackup,openBackup} from '../src/lib/backup';import {idbAll,idbBatch} from '../src/lib/io';
const P={dur:300,ease:'ease',k:40,rm:false};
describe('effects from the reels',()=>{
 it('each belongs to a real reel, and every project named by a reel is described',()=>{
  const ids=new Set(REELS.map(r=>r.id));expect(ids.size).toBe(31);expect(REELS.length).toBe(31);REEL_FX.filter(e=>e.reel).forEach(e=>expect(ids.has(e.reel),e.name).toBe(true));
  const known=new Set(REPOS.map(r=>r.n));expect(known.size).toBe(REPOS.length);REELS.flatMap(r=>r.repos||[]).forEach(n=>expect(known.has(n),n).toBe(true));REPOS.forEach(r=>expect(REELS.some(x=>x.repos?.includes(r.n)),r.n).toBe(true))});
 it('every one can be copied as HTML, React and a prompt, with the chosen settings inside',()=>{
  for(const e of REEL_FX)if(e.snip){const h=toHtml(e.name,e.snip,P),f=toFrame(e.name,e.snip,P);expect(h).toContain('--d:300ms');expect(h.replace(/===undefined/g,'')).not.toMatch(/undefined|\[object/);expect(f).toContain(e.snip.html);expect(h.match(/<script>/g)).toHaveLength(1);
   expect(toReact(e.name,e.snip,P)).toMatch(/export default function [A-Z]\w*\(/);expect(toPrompt(e,P,{easeName:'Soft',snip:e.snip,look:'x',where:'y'})).toContain(e.desc);expect(Object.values(uses(e.snip)).some(Boolean)).toBe(true)}})});
describe('dimensional drawings',()=>{
 beforeEach(async()=>{await idbBatch([],(await idbAll()).map(([k])=>k))});
 it('the parts of every preset add up to its full size, at both ends of every slider',()=>{
  for(const p of PRESETS)for(const pick of [null,...p.fields.flatMap(f=>[[f[0],f[2]],[f[0],f[3]]] as [string,number][])]){const v={...p.def,...(pick?{[pick[0]]:pick[1]}:{})};const g=p.geo(v),M=model(g),s=sheet(g,{show:'both',theme:'paper'});
   expect(s,p.id+pick).not.toMatch(/NaN|undefined|Infinity/);expect(M.v.at(-1)!.b,p.id+pick).toBeCloseTo(g.h,0);for(let i=1;i<M.v.length;i++)expect(M.v[i].a).toBeCloseTo(M.v[i-1].b,1)}});
 it('finds the matching inner corner and small touch areas',()=>{
  const card=PRESETS.find(p=>p.id==='card')!;expect(model(card.geo(card.def)).checks.every(c=>c.ok)).toBe(true);expect(model(card.geo({...card.def,r2:20})).checks.find(c=>!c.ok)!.t).toBe('Inner corner is 20, try 8');
  const chip=PRESETS.find(p=>p.id==='chip')!;expect(model(chip.geo(chip.def)).checks[0]).toEqual({ok:false,t:'Touch size: 32 px. Add 6 px of tap area each side'})});
 it('keeps typed names safe inside the SVG and the CSS',()=>{const g=PRESETS[0].geo(PRESETS[0].def);const l={show:'both' as const,theme:'paper' as const,labels:{name:'<img onerror=x>*/','0.0':'"&'}};expect(sheet(g,l)).not.toContain('<img');expect(sheet(g,l)).not.toContain('<IMG');expect(cssVars(g,l).match(/\*\//g)!.length).toBe(cssVars(g,l).match(/\/\*/g)!.length);expect(spec(g,l)).toContain('156 px wide')});
 it('behaves like any project: list, rename, duplicate, trash, restore and backup',async()=>{
  const id=await createDrawing(presetDoc('card'));const get=async()=>(await listAll()).items.filter(i=>i.studio==='Drawing');let[a]=await get();expect(a).toMatchObject({title:'Card',open:'/drawings/'+id,sub:'320 × 356 px'});
  await rename(a,'Price card');expect((await loadDrawing(id))!.title).toBe('Price card');const copy=await duplicate(a);expect(copy).toBeTruthy();[a]=(await get()).filter(x=>x.id===id);const t=await moveToTrash(a);expect(await loadDrawing(id)).toBeUndefined();expect(await get()).toHaveLength(1);await restoreFromTrash(t);expect(await get()).toHaveLength(2);
  const b=await makeBackup();expect(b.projects).toBe(2);await idbBatch([],(await idbAll()).map(([k])=>k));const o=await openBackup(b.blob);await o.apply();expect((await get()).map(x=>x.title).sort()).toEqual(['Price card','Price card copy'])})});

it('an effect may use any variable name without cutting off the lab sliders',()=>{
 const f=toFrame('x',{html:'',css:'',js:'var D=[1],P0=2;'},{dur:300,ease:'linear',k:50,rm:false});expect(f).toMatch(/\(function\(root,P,R\)\{\s*var D=\[1\]/);
});
it('effect ids and names are unique, and new kinds have enough in them',()=>{
 const ids=REEL_FX.map(e=>e.id),names=REEL_FX.map(e=>e.name);expect(new Set(ids).size).toBe(ids.length);expect(new Set(names).size).toBe(names.length);
 const n=(g:string)=>REEL_FX.filter(e=>e.group===g).length;expect(n('Skeletons')).toBeGreaterThanOrEqual(12);expect(n('Blobs & liquid')).toBeGreaterThanOrEqual(12);
});
