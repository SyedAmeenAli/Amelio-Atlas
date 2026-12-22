// @vitest-environment jsdom
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {idbAll,idbBatch,idbGet,idbSet} from '../src/lib/io';
import {FULL,SHELF_MB,addShelf,getShelf,hashOf,listShelf,removeShelf,renameShelf,shelfKey} from '../src/lib/shelf';
import type {SrcRef,Work} from '../src/lib/shelf';
import {centred,freshOf,moodItem,parseRef,placeWork,recents,forgetItems} from '../src/lib/sendWork';
import {mk,mkPage} from '../src/lib/posterTemplates';
import {createDoc,loadDoc} from '../src/lib/posterProjects';
import {loadPay} from '../src/lib/uiProjects';
import {comp,picOf} from '../src/lib/uiKit';
import '../src/lib/siteKit';
import {boxOf,createProject,getProject,mkObj,transformObj} from '../src/lib/trace';
import {Entry,buildSlides,deckHtml,drawable,handout} from '../src/lib/clientDeck';
import {abEntry,addToDeck,artKey,picEntry,pruneArt} from '../src/lib/deckArt';
import {loadDecks,refreshDecks,saveDecks} from '../src/lib/clientDecks';
import {makeBackup,openBackup} from '../src/lib/backup';
import {payCheck} from '../src/lib/paySig';
import {loadForText} from '../src/lib/fontcat';
import {createBoard,getBoard} from '../src/lib/moodboard';
import {settled} from '../src/lib/autosave';

const svg=(c='#111')=>`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="${c}"/></svg>`;
const work=(c?:string,extra:Partial<Work>={}):Work=>({blob:new Blob([svg(c)],{type:'image/svg+xml'}),kind:'svg',name:'Mark',w:200,h:100,...extra});
const from:SrcRef={studio:'Logo',id:'p1',title:'Mark',at:5};
const wipe=async()=>{await settled();await idbBatch([],(await idbAll()).map(([k])=>k));refreshDecks();forgetItems()};
beforeEach(wipe);

describe('the shelf',()=>{
 it('keeps one copy of the same file, renames it and puts a removed piece back',async()=>{
  const a=await addShelf(work());const b=await addShelf(work('#111',{name:'Other name'}));expect([a.isNew,b.isNew]).toEqual([true,false]);expect(b.item.id).toBe(a.item.id);
  await addShelf(work('#222'));expect(await listShelf()).toHaveLength(2);
  await renameShelf(a.item.id,' Bird ');expect((await getShelf(a.item.id))?.name).toBe('Bird');
  const back=await removeShelf(a.item.id);expect(await listShelf()).toHaveLength(1);expect(await getShelf(a.item.id)).toBeNull();
  await back();expect((await getShelf(a.item.id))?.name).toBe('Bird');expect(await listShelf()).toHaveLength(2)});
 it('gives the same id for the same bytes',async()=>{expect(await hashOf(new Blob(['a']))).toBe(await hashOf(new Blob(['a'])));expect(await hashOf(new Blob(['a']))).not.toBe(await hashOf(new Blob(['b'])))});
 it('says so when a piece is too big or the browser is full, and adds nothing',async()=>{
  const big=work();Object.defineProperty(big.blob,'size',{value:(SHELF_MB+1)*1048576});await expect(addShelf(big)).rejects.toThrow('limit is '+SHELF_MB);
  const st=Object.getOwnPropertyDescriptor(navigator,'storage');Object.defineProperty(navigator,'storage',{configurable:true,value:{estimate:async()=>({quota:1000,usage:999})}});
  await expect(addShelf(work())).rejects.toThrow(FULL);if(st)Object.defineProperty(navigator,'storage',st);else delete (navigator as any).storage;expect(await listShelf()).toHaveLength(0)});
 it('is part of the backup, and a restore keeps newer pieces',async()=>{
  const a=await addShelf(work('#111',{source:from}));const z=await makeBackup();await wipe();const c=await addShelf(work('#333'));
  const o=await openBackup(z.blob);await o.apply();const l=await listShelf();expect(l.map(i=>i.id).sort()).toEqual([a.item.id,c.item.id].sort());
  expect((await getShelf(a.item.id))?.source).toEqual(from);expect(await idbGet(shelfKey(a.item.id))).toBeTruthy()})});

describe('placing work',()=>{
 it('centres it and fits it in the page',()=>{expect(centred(200,100,1000,1000,.5)).toEqual({x:250,y:375,w:500,h:250});const t=centred(100,400,1000,1000,.8);expect([t.w,t.h]).toEqual([200,800])});
 it('adds a vector picture to an existing poster and to a new one, and never touches the rest',async()=>{
  const id=await createDoc('Fair','png',{presetId:'custom',w:1000,h:1000,pages:[mkPage({},[mk('text',{t:'Hello'})])]} as any);
  const r=await placeWork('Poster',work('#111',{source:from}),id);expect(r.open).toBe('#/poster/'+id);const d=(await loadDoc(id))!;expect(d.pages[0].objs).toHaveLength(2);expect(d.pages[0].objs[0].t).toBe('Hello');
  const o=d.pages[0].objs[1];expect(o.src).toMatch(/^data:image\/svg\+xml/);expect([o.x+o.w/2,o.y+o.h/2]).toEqual([500,500]);expect(o.from).toEqual(from);
  const n=await placeWork('Poster',work(),null);expect(n.isNew).toBe(true);expect((await loadDoc(n.id))!.pages[0].objs).toHaveLength(1)});
 it('adds an image block to a UI / UX screen, above the footer',async()=>{
  const n=await placeWork('UI / UX',work('#111',{source:from}),null);let p=await loadPay(n.id);expect(p.frames[0].blocks.map((b:any)=>b.c)).toEqual(['pic']);expect(parseRef(p.frames[0].blocks[0].p.picFrom)).toEqual(from);
  p={...p,frames:[{...p.frames[0],blocks:[...p.frames[0].blocks,{id:900,c:'footer',p:{},pad:'md',bg:'none'}]}]};const{savePay}=await import('../src/lib/uiProjects');await savePay(n.id,p);
  await placeWork('UI / UX',work('#222'),n.id);const b=(await loadPay(n.id)).frames[0].blocks;expect(b.map((x:any)=>x.c)).toEqual(['pic','pic','footer']);expect(new Set(b.map((x:any)=>x.id)).size).toBe(3)});
 it('puts it on a moodboard as a card that remembers its source',async()=>{
  const b=createBoard({title:'Mood'});await settled();await placeWork('Moodboard',work('#111',{source:from}),b.id);const i=getBoard(b.id)!.items;expect(i).toHaveLength(1);expect(i[0].type).toBe('logo');expect(i[0].data.from).toEqual(from);
  const second=moodItem(work(),'a1',{items:i} as any);expect(second.x).toBeGreaterThanOrEqual(i[0].x+i[0].w)});
 it('lists recent projects without the one you are in, and knows when the original changed or is gone',async()=>{
  const a=createProject({title:'A',kind:'trace'} as any),b=createProject({title:'B',kind:'trace'} as any);await settled();expect((await recents('Trace',{studio:'Trace',id:a.id})).map(i=>i.id)).toEqual([b.id]);
  const u=getProject(a.id)!.updated;expect(await freshOf({studio:'Trace',id:a.id,title:'',at:u})).toBe('same');expect(await freshOf({studio:'Trace',id:a.id,title:'',at:u-1})).toBe('newer');expect(await freshOf({studio:'Trace',id:'nope',title:'',at:1})).toBe('gone')})});

describe('own pictures in UI / UX blocks',()=>{
 const px='data:image/png;base64,iVBORw0KGgo=';
 it('draws an embedded picture and nothing else',()=>{expect(picOf({pic:px,picAlt:'A "b"'},'pic')).toContain('alt="A &quot;b&quot;"');for(const bad of ['https://x.test/a.png','javascript:1','data:image/png;base64,"onerror="1','data:text/html;base64,AA==',7])expect(picOf({pic:bad as any},'pic')).toBe('')});
 it('works in the logo, hero and card, and older blocks look the same as before',()=>{const c={id:1} as any,ht=(id:string,p:any)=>{const k=comp(id);return String((k.html as any)({...k.def,...p},{...c,st:'',empty:false,hrefs:{p:'#',s:'#'}}))};
  expect(ht('nav',{logo:px})).toContain('<img');expect(ht('nav',{})).not.toContain('<img');expect(ht('hero',{pic:px})).toContain('<img');expect(ht('hero',{})).toContain('ph art');expect(ht('card',{pic:px})).toContain('<img')})});

describe('Client Mode',()=>{
 it('adds a picture slide, keeps it when the original is gone, and never deletes the original',async()=>{
  const s=await addShelf(work());const r=await addToDeck(work('#111',{source:from}),null);const again=await addToDeck(work('#111',{source:from}),r.id);expect(again.isNew).toBe(false);
  const d=(await loadDecks()).find(x=>x.id===r.id)!.deck;expect(d.entries).toHaveLength(2);expect(new Set(d.entries.map(e=>e.key)).size).toBe(2);
  const arts={[d.entries[0].pic!.art]:'data:image/png;base64,AA=='};const sl=buildSlides(d,{},arts);expect(sl.map(x=>x.kind)).toEqual(['cover','agenda','preview','preview','close']);expect(drawable(d.entries[0],{}, {})).toBe(false);expect(handout(d,{})).toContain('Mark');expect(deckHtml(d,sl,'')).toContain('data:image/png');
  await saveDecks((await loadDecks()).map(x=>x.id===r.id?{...x,deck:{...x.deck,entries:[]}}:x));expect(await getShelf(s.item.id)).toBeTruthy()});
 it('puts two works side by side with their labels, safely',()=>{const p=(a:string)=>({art:a,kind:'png' as const,w:10,h:10,name:'N '+a});const e:Entry={...abEntry(p('a'),p('b'),[]),title:'<b>x'};e.ab!.la='Bold & round';const h=buildSlides({client:'',project:'',by:'',date:'',acc:'#000',appendix:true,entries:[e]},{},{a:'data:a',b:'data:b'}).find(s=>s.kind==='preview')!.html;expect(h).toContain('Bold &amp; round');expect(h).not.toContain('<b>x');expect(h.match(/<img/g)).toHaveLength(2)});
 it('frees only old pictures that no deck uses',async()=>{const r=await addToDeck(work(),null);const art=(await loadDecks()).find(x=>x.id===r.id)!.deck.entries[0].pic!.art;await idbSet(artKey('old'),{blob:new Blob(['x']),at:1});await idbSet(artKey('new'),{blob:new Blob(['x']),at:Date.now()});expect(await pruneArt(Date.now()+1000)).toBe(1);expect(await idbGet(artKey(art))).toBeTruthy();expect(await idbGet(artKey('new'))).toBeTruthy();expect(picEntry({art,kind:'svg',w:1,h:1,name:'x'},[]).key).toBe('work:'+art)})});

describe('faults fixed',()=>{
 it('text in Logo and Trace: typing X, Y, W or H gives the visible box that value',()=>{for(const[k,v]of[['x',100],['y',60],['w',500],['h',200]] as const){const o=mkObj('l','text',{t:'Amelio',x:400,y:300,fs:96,ls:2});transformObj(o,k,v,false);const b=boxOf(o);expect({x:b.cx-b.w/2,y:b.cy-b.h/2,w:b.w,h:b.h}[k]).toBeCloseTo(v,3)}});
 it('fonts on a moodboard load the scripts their text uses',async()=>{const got:string[]=[];vi.stubGlobal('FontFace',class{constructor(_:string,u:string){got.push(u)}async load(){return this}});Object.defineProperty(document,'fonts',{configurable:true,value:{add(){}}});
  await loadForText({id:'mukta-t',subsets:['latin','devanagari'],weights:[400,700],def:'latin'} as any,'नमस्ते',650);expect(got.some(u=>u.includes('latin-700'))).toBe(true);expect(got.some(u=>u.includes('devanagari-700'))).toBe(true);vi.unstubAllGlobals()});
 it('a UI / UX project counts as changed when a block or a picture changes, and only then',()=>{const pic='data:'+'a'.repeat(5000);const p=(x:string,t='A')=>({v:2,frames:[{id:1,name:'S',blocks:[{id:1,c:'hero',p:{title:t,pic:x}}]}],theme:{},comps:[],title:'T'}) as any;const c=payCheck();const a=c(p(pic));expect(c(p(pic))).toBe(a);expect(c(p(pic,'B'))).not.toBe(a);expect(c(p('data:'+'a'.repeat(4999)+'b'))).not.toBe(a);expect(a.length).toBeLessThan(500)})});
