import {describe,expect,it} from 'vitest';
import {importProject} from '../src/lib/importProject';
import {listPosters,loadDoc} from '../src/lib/posterProjects';
import {listProjects} from '../src/lib/uiProjects';
import {listShapes} from '../src/lib/shapeProjects';
import {listBoards} from '../src/lib/boardProjects';
import {getProject} from '../src/lib/trace';
import {getBoard} from '../src/lib/moodboard';
const file=(data:unknown,name='thing.json')=>{const s=typeof data==='string'?data:JSON.stringify(data);return{name,size:s.length,text:async()=>s}};
describe('importProject',()=>{
 it('imports a poster as a new project',async()=>{
  const r=await importProject(file({title:'Gig',w:100,h:200,presetId:'x',pages:[{bg:'#fff',objs:[{k:'rect',x:1,y:1,w:5,h:5}]}]}));
  expect(r.studio).toBe('Poster');expect((await listPosters()).some(p=>p.title==='Gig')).toBe(true);
  expect((await loadDoc(r.open.split('/').pop()!))?.pages).toHaveLength(1);
 });
 it('imports UI, shape, whiteboard, trace and moodboard files',async()=>{
  const ui=await importProject(file({v:2,title:'App',aid:1,theme:{mode:'light'},comps:[],frames:[{id:1,name:'S',vp:'iphone',cw:390,ch:844,blocks:[],tpl:''}]}));
  expect((await listProjects()).some(p=>p.title==='App')).toBe(true);expect(ui.studio).toBe('UI / UX');
  await importProject(file({cells:[[1,0],[0,1]]},'grid.json'));expect((await listShapes()).some(p=>p.title==='grid')).toBe(true);
  await importProject(file({objs:[],conns:[]},'wall.json'));expect((await listBoards()).some(p=>p.title==='wall')).toBe(true);
  const t=await importProject(file({v:1,kind:'amelio-trace',project:{title:'Mark',w:10,h:10,layers:[],objs:[]},assets:{}}));
  expect(getProject(t.open.split('/').pop()!)?.title).toBe('Mark');
  const m=await importProject(file({version:1,board:{title:'Mood',items:[{id:'a',type:'image',x:0,y:0,w:10,h:10,tags:[],data:{asset:{id:'gone'}}}],brief:{},decisions:[],checks:[]}}));
  expect(m.note).toMatch(/1 uploaded file/);expect(getBoard(m.open.split('/').pop()!)?.items[0].data.asset).toBeUndefined();
 });
 it('never overwrites: the same file twice makes two projects',async()=>{
  const f=file({objs:[],conns:[]},'twice.json');const a=await importProject(f),b=await importProject(f);expect(a.open).not.toBe(b.open);
 });
 it('rejects bad files without saving anything',async()=>{
  const before=(await listPosters()).length;
  await expect(importProject(file('{nope'))).rejects.toThrow(/not valid JSON/);
  await expect(importProject(file({hello:1}))).rejects.toThrow(/not a project file/);
  await expect(importProject(file({w:1,h:1,pages:[{}]}))).rejects.toThrow(/damaged/);
  await expect(importProject(file({v:2,theme:{},frames:[{blocks:[{c:'no-such-part'}]}]}))).rejects.toThrow(/does not have/);
  expect((await listPosters()).length).toBe(before);
 });
});
