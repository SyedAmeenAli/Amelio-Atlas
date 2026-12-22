import {describe,expect,it} from 'vitest';
import {CG,CW,G,View,fill,full,inView,newWall} from '../src/lib/wall';
import {TOPICS,blunt,deck,exact,helping,ideas,nearby,nextAsks} from '../src/lib/gallerySupply';
import {allows,isVam} from '../src/lib/openSources';
import {KINDS,build,darken,follows,pairResults,readable,surprise} from '../src/lib/palette';
const view=(x:number,y:number,w=1500,h=900):View=>({x0:x,y0:y,x1:x+w,y1:y+h});
const stock=(from:number,n:number)=>Array.from({length:n},(_,i)=>({it:from+i,ratio:[.7,1,1.5,.5,1.9,.8][(from+i)%6]}));
/** Moves a window about and keeps filling it, the way a person drags the wall. */
const wander=(steps:[number,number][])=>{const w=newWall<number>();let n=0,x=0,y=0;for(const[dx,dy]of[[0,0],...steps] as [number,number][]){x+=dx;y+=dy;for(let i=0;i<20&&!full(w,view(x,y));i++){fill(w,view(x,y),stock(n,60));n+=60}expect(full(w,view(x,y))).toBe(true)}return w};
const cells=(w:ReturnType<typeof wander>)=>[...w.cols.values()].flatMap(g=>g.flatMap(s=>s.cells));
describe('the gallery wall',()=>{
 const w=wander([[900,0],[900,0],[0,700],[-700,600],[-2500,-300],[0,-2600],[4000,0],[0,3000],[-1800,-900]]);
 it('never places a picture twice',()=>{const ids=cells(w).map(c=>c.it);expect(ids.length).toBeGreaterThan(200);expect(new Set(ids).size).toBe(ids.length)});
 it('leaves no overlap, also where two parts of a column meet',()=>{for(const g of w.cols.values()){const l=g.flatMap(s=>s.cells).sort((a,b)=>a.y-b.y);for(let i=1;i<l.length;i++)expect(l[i].y-l[i-1].y-l[i-1].h).toBeGreaterThan(G-.6)}});
 it('keeps every picture a usable size',()=>{for(const c of cells(w)){expect(c.h).toBeGreaterThan(38);expect(c.h).toBeLessThanOrEqual(CW*2+1)}});
 it('does not move what is already there',()=>{const a=newWall<number>();fill(a,view(0,0),stock(0,60));const was=JSON.stringify(inView(a,view(0,0)).slice(0,20));fill(a,view(800,500),stock(60,60));const now=inView(a,view(0,0));for(const c of JSON.parse(was))expect(now).toContainEqual(c)});
 it('stops, instead of repeating, when there is nothing left',()=>{const a=newWall<number>();const s=stock(0,7);expect(fill(a,view(0,0),s)).toBe(7);expect(fill(a,view(0,0),s)).toBe(0);expect(inView(a,view(-3000,-3000,6000,6000)).length).toBe(7);expect(CG).toBe(CW+G)});
});
describe('what feeds the wall',()=>{
 it('asks a different question every time, for hundreds of turns',()=>{const d=deck('all',5);let at=0;const seen=new Set<string>();let n=0;for(let i=0;i<120;i++){const r=nextAsks(d,at,6);at=r.at;for(const a of r.asks){seen.add([a.q,a.src,a.page,a.part].join('|'));n++}}expect(n).toBe(720);expect(seen.size).toBe(n)});
 it('starts somewhere else for another visit, and the same place for the same one',()=>{expect(deck('all',1)).toEqual(deck('all',1));expect(deck('all',1).slice(0,12)).not.toEqual(deck('all',2).slice(0,12));expect(ideas(3)).toEqual(ideas(3))});
 it('keeps neighbours in the list from different categories',()=>{const d=deck('all',9).slice(0,60);let same=0;for(let i=1;i<d.length;i++)if(d[i].cat===d[i-1].cat)same++;expect(same).toBe(0)});
 it('passes over sources that are resting',()=>{const r=nextAsks(deck('all',4),0,8,x=>x.src==='openverse');expect(r.asks).toHaveLength(8);expect(r.asks.some(a=>a.src==='openverse')).toBe(false)});
 it('hands out every picture of an answer once',()=>{const l=Array.from({length:20},(_,i)=>i);expect([0,1,2].flatMap(p=>helping(l,p)).sort((a,b)=>a-b)).toEqual(l)});
 it('has topics for every category in the filter',()=>{for(const c of ['posters','branding','type','ui','photo','illus','texture','arch','3d','pack','editorial','product','fashion','art','nature','places','food'])expect(TOPICS.filter(t=>t[0]===c).length,c).toBeGreaterThan(3)});
 it('knows an exact match from a loose one',()=>{const f=(title:string,desc='')=>({title,desc,tags:[]});expect(exact('tiger',f('Tigers at dusk'))).toBe(1);expect(exact('spiderman',f('Cosplay of Spider-Man'))).toBe(1);expect(exact('nike shoes',f('A pair of shoes'))).toBe(.5);expect(exact('cat',f('A category of screens'))).toBe(0);expect(exact('samosa',f('Fatehpur Sikri'))).toBe(0)});
 it('keeps blunt pictures out unless they are searched for',()=>{const f={title:'Surgical instruments',desc:''};expect(blunt(f,'woodcut')).toBe(true);expect(blunt(f,'surgical tools')).toBe(false);expect(blunt({title:'Swiss poster',desc:''},'poster')).toBe(false);expect(blunt({title:'20120303 zoophilia Temple Khajuraho',desc:''},'temple india')).toBe(true);expect(blunt({title:'Essex and Middlesex',desc:'Sussex'},'map')).toBe(false)});
 it('suggests words that really appear in the results',()=>{expect(nearby('tiger',[{title:'Bengal tiger'},{title:'Tiger, Bengal'},{title:'White tiger'}])).toEqual(['bengal'])});
});
describe('V&A rules',()=>{it('are clear: no client work, always credit',()=>{const a=allows('© Victoria and Albert Museum, London (not for commercial use)');expect(a.client).toBe(false);expect(a.credit).toBe(true);expect(isVam('https://collections.vam.ac.uk/item/O1/')).toBe(true);expect(isVam('https://commons.wikimedia.org/')).toBe(false)})});
describe('simple colour view',()=>{
 it('only makes palettes that can be read, in light and dark',()=>{for(const[k]of KINDS)for(let h=0;h<360;h+=24){const s=surprise();for(const p of [readable(build(s.base,k)),darken(readable(build(s.base,k)))])expect(pairResults(p).filter(r=>!r.ok).map(r=>r.label)).toEqual([])}});
 it('repairs hard colours without touching the page and card',()=>{const p=['#FFFFFF','#F0F0F0','#CCCCCC','#DDDDDD','#FFEE88','#FFCCEE','#AAFFAA','#FFFF99','#FFBBBB','#EEEEEE'];const r=readable(p);expect(pairResults(r).every(x=>x.ok)).toBe(true);expect(r.slice(0,2)).toEqual(p.slice(0,2));expect(p[2]).toBe('#CCCCCC')});
 it('knows when the second colour does not follow the rule',()=>{const p=build('#2448C8','complementary');expect(follows(p[4],p[5],'complementary')).toBe(true);expect(follows(p[4],p[5],'analogous')).toBe(false)});
});
