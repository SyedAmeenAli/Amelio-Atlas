import {beforeEach,describe,expect,it} from 'vitest';
import {colDraft,colsFor,fontsFor,fromText,linkDraft,pack,subject,textDraft,tidy} from '../src/lib/mbQuick';
import type {Item} from '../src/lib/moodboard';
import {makePreset,PRESET_NAMES,count} from '../src/lib/shapePresets';
beforeEach(()=>localStorage.clear());
const item=(id:string,x:number,y:number,o:Partial<Item>={}):Item=>({id,type:'image',title:id,x,y,w:280,h:200,z:1,tags:[],note:'',at:0,data:{},...o});
const hits=(a:{x:number;y:number;w:number;h:number}[])=>a.some((p,i)=>a.some((q,j)=>j>i&&p.x<q.x+q.w&&q.x<p.x+p.w&&p.y<q.y+q.h&&q.y<p.y+p.h));
describe('Moodboard: from a sentence to a board',()=>{
 it('searches for the subject, not the style words',()=>{const s=subject('minimal coffee shop branding');expect(s).toContain('coffee');expect(s).not.toContain('minimal');expect(s).not.toContain('branding')});
 it('never ends up with nothing to search for',()=>{for(const q of ['minimal','modern logo','चाय','x'])expect(subject(q).length).toBeGreaterThan(0)});
 it('knows what was pasted',()=>{expect(fromText('#E45E43')?.type).toBe('color');expect(fromText('https://example.com/a')?.type).toBe('link');expect(fromText('Warm and quiet')?.type).toBe('text');expect(fromText('   ')).toBeNull()});
 it('refuses links that are not web pages',()=>{expect(linkDraft('javascript:alert(1)')).toBeNull()});
 it('gives a readable palette and two fonts for any words',()=>{for(const t of ['coffee shop','bank app','','zzz']){const c=colsFor(t);expect(c.p.length).toBeGreaterThanOrEqual(5);c.p.forEach(h=>expect(h).toMatch(/^#[0-9a-f]{6}$/i));expect(fontsFor(t)).toHaveLength(2)}});
 it('places new things without overlaps',()=>{const l=pack([textDraft('heading','Hello'),colDraft('#112233'),...Array.from({length:9},(_,i)=>({...colDraft('#445566'),h:120+i*30}))],4,0,0);expect(l).toHaveLength(11);expect(hits(l)).toBe(false)});
});
describe('Moodboard: Tidy up',()=>{
 it('removes overlaps and keeps every item with its contents',()=>{const a=[item('a',0,0),item('b',10,10),item('c',20,20,{data:{keep:1}})];const t=tidy(a);expect(hits(t)).toBe(false);expect(t.map(i=>i.id).sort()).toEqual(['a','b','c']);expect(t.find(i=>i.id==='c')!.data).toEqual({keep:1})});
 it('leaves sections and what is inside them alone',()=>{const s=item('s',500,500,{type:'section'}),k=item('k',510,540,{sec:'s'});const t=tidy([s,k,item('a',0,0),item('b',0,0)]);expect(t.find(i=>i.id==='s')).toEqual(s);expect(t.find(i=>i.id==='k')).toEqual(k)});
 it('does nothing to a board with nothing loose',()=>{const l=[item('s',0,0,{type:'section'})];expect(tidy(l)).toBe(l)});
});
describe('Ready shapes',()=>{
 it('draws a heart with a dip and a point, also on small grids',()=>{for(const n of [12,16,24,32]){const g=makePreset('Heart',n,n);const m=n/2;const top=g.findIndex(r=>r.some(Boolean)),dip=g.findIndex(r=>r[m]);expect(dip-top,'dip on '+n).toBeGreaterThanOrEqual(1);const low=[...g].reverse().find(r=>r.some(Boolean))!;expect(low.filter(Boolean).length,'point on '+n).toBeLessThanOrEqual(4);expect(g.every(r=>r.every((v,x)=>!!v===!!r[n-1-x]))).toBe(true)}});
 it('gives every ready shape some cells',()=>{PRESET_NAMES.forEach(n=>expect(count(makePreset(n,16,16)),n).toBeGreaterThan(0))});
});
