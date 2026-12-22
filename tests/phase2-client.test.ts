import {describe,expect,it} from 'vitest';
import {altsField,autoEntry,parseAlts,parseLines,shown,variant,whyField,type Src} from '../src/lib/clientDeck';
import {newDeck,projectSources} from '../src/lib/clientDecks';
import {comp,pageHtml,type Block} from '../src/lib/uiKit';
import {htmlFor,screenOf} from '../src/lib/uiRender';
import {defTheme,putMeta,savePay} from '../src/lib/uiProjects';
import {copyBoard,copyItems,emptyBrief,parseTags,tagsField,type Board,type Item} from '../src/lib/moodboard';
/** Types text one letter at a time through a field, the way React feeds it back. */
const type=<T,>(text:string,show:(s:T)=>string,next:(v:string)=>T,start:T)=>{let s=start;for(const ch of text)s=next(show(s)+ch);return s};
describe('Client Mode notes',()=>{
 it('keeps every typed character of “Other options” and still builds the list',()=>{
  const text='Big bold type | too loud\n\nSmall  serif | calm | slow\n Plain ';
  const s=type(text,altsField,v=>({altsText:v,alts:parseAlts(v)}),{alts:[]} as {alts:[string,string][];altsText?:string});
  expect(altsField(s)).toBe(text);expect(s.alts).toEqual([['Big bold type','too loud'],['Small  serif','calm | slow'],['Plain','']])});
 it('keeps new lines while typing “Why it works”',()=>{
  const s=type('One\nTwo words ',whyField,v=>({whyText:v,why:parseLines(v)}),{why:[]} as {why:string[];whyText?:string});
  expect(whyField(s)).toBe('One\nTwo words ');expect(s.why).toEqual(['One','Two words'])});
 it('shows older decks, and a changed list wins over stale typed text',()=>{
  expect(altsField({alts:[['Menu','hidden'],['Tabs','']]})).toBe('Menu | hidden\nTabs');
  expect(altsField({alts:[['New','list']],altsText:'Old | text'})).toBe('New | list')});
});
describe('UI / UX slides',()=>{
 const def=(c:string)=>({...comp(c).def});const k=Object.keys(def('btn'))[0];
 const blocks:Block[]=[{id:1,c:'head',p:def('head'),pad:'md',bg:'none'},{id:2,c:'alert',p:def('alert'),pad:'md',bg:'none',hide:true},{id:3,c:'btn',p:def('btn'),pad:'md',bg:'none',ci:7,ov:{[k]:'Changed here'},lw:'fixed',lfw:240}];
 const comps=[{id:7,name:'Mine',c:'btn',p:{...def('btn'),[k]:'Main'},vars:[]}];const al={dir:'row',wrap:true,gap:24,px:40,py:40,align:'start',just:'start'} as const;
 it('draws exactly the page the studio draws',async()=>{
  await savePay('u1',{v:2,aid:1,theme:defTheme,comps,frames:[{id:1,name:'Home',vp:'custom',cw:900,ch:600,blocks,tpl:'',al}]});await putMeta({id:'u1',title:'Mine',updated:1,created:1,screens:1,links:0});
  const s=(await projectSources())[0];const v=variant(s,'filled');
  expect(pageHtml(v.blocks,s.theme,v.empty,'',{al:s.al})).toBe(htmlFor(blocks,comps,defTheme,al).replace(/@font-face\{.*?\}/g,''));
  expect(v.blocks.map(b=>b.c)).toEqual(['head','btn']);expect(v.blocks[1].p[k]).toBe('Changed here');expect(variant(s,'blank').blocks).toHaveLength(2);
  expect(screenOf(s.vp,s.cw,s.ch)).toMatchObject({w:900,h:600,phone:false})});
 it('leaves built-in screens and the starter deck as they were',()=>{
  const d=newDeck();expect(d.entries).toHaveLength(2);const s:Src={key:'k',group:'g',title:'t',vp:'nope',theme:defTheme,intro:'',blocks:[blocks[0]]};
  expect(shown(s)).toEqual([blocks[0]]);expect(screenOf('nope').id).toBe('d1280');expect(autoEntry({...s,blocks}).why.join()).not.toContain(comp('alert').name)});
});
describe('Moodboard',()=>{
 it('accepts commas and spaces in tags',()=>{
  const s=type('warm red, hero,brand, ',x=>tagsField(x.typed,x.tags),v=>({typed:v as string|null,tags:parseTags(v)}),{typed:null as string|null,tags:[] as string[]});
  expect(tagsField(s.typed,s.tags)).toBe('warm red, hero,brand, ');expect(s.tags).toEqual(['warm red','hero','brand']);expect(tagsField(null,s.tags)).toBe('warm red, hero, brand');expect(tagsField('a,',['b'])).toBe('b')});
 const I=(id:string,sec?:string):Item=>({id,type:sec?'text':'section',title:id,x:0,y:0,w:1,h:1,z:1,tags:[],note:'',at:1,data:{n:{v:1}},...(sec?{sec}:{})});
 it('points a duplicated board’s links inside the copy',()=>{
  const b:Board={id:'b',title:'T',type:'',desc:'',client:'',status:'Draft',created:1,updated:1,opened:1,layout:'freeform',items:[I('n','s'),I('s'),I('lost','gone')],brief:emptyBrief(),decisions:[],checks:[],cam:{x:0,y:0,k:1},cover:'n'};
  const before=JSON.stringify(b);const c=copyBoard(b,5);
  expect(c.items[0].sec).toBe(c.items[1].id);expect(c.cover).toBe(c.items[0].id);expect(c.items[2].sec).toBeUndefined();
  expect(c.items.some(i=>['n','s','lost'].includes(i.id))).toBe(false);c.items[0].data.n.v=2;expect(JSON.stringify(b)).toBe(before);
  expect(copyBoard({...b,cover:'asset:a1'}).cover).toBe('asset:a1');expect(copyBoard({...b,cover:undefined}).cover).toBeUndefined()});
 it('keeps a copied note in its section, or moves it to the copied section',()=>{
  expect(copyItems([I('n','s')],'keep')[0].sec).toBe('s');const[n,s]=copyItems([I('n','s'),I('s')],'keep');expect(n.sec).toBe(s.id)});
});
