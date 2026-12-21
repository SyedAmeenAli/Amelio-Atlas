import {ratio} from './colour';
import type {Block} from './uiKit';
export type CR={total:number;fails:{text:string;ratio:number;need:number;bid?:number}[]};
export type View='clean'|'annotate'|'measure'|'contrast'|'responsive'|'proto'|'frames';
export type Finding={bid?:number;sev:'issue'|'warn'|'info';t:string;fix:string};
export const rgbHex=(s:string)=>{const m=s.match(/[\d.]+/g);if(!m)return null;const[a,b,c,al]=m.map(Number);return{hex:'#'+[a,b,c].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),a:al===undefined?1:al}};
const bidOf=(el:Element)=>{const b=el.closest('.blk') as HTMLElement|null;return b?+(b.dataset.bid||0):undefined};
const txt=(el:Element)=>(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,40);
/** Measures text contrast from the real computed colours in the rendered screen. Text over images or gradients, SVG text and disabled controls are skipped. */
export function contrastScan(d:Document){
 const ui=d.querySelector('.ui') as HTMLElement|null;const items:{el:HTMLElement;bid?:number;text:string;ratio:number;need:number;fail:boolean}[]=[];if(!ui)return items;
 d.querySelectorAll<HTMLElement>('.ui *').forEach(el=>{if(el.closest('svg,.sr,[disabled],.is-disabled,#ov,.ph'))return;const has=[...el.childNodes].some(n=>n.nodeType===3&&(n.textContent||'').trim());if(!has)return;const r=el.getBoundingClientRect();if(!r.width)return;
  const cs=getComputedStyle(el);const fg=rgbHex(cs.color);if(!fg)return;let bg=null as string|null,n:HTMLElement|null=el,skip=false;
  while(n){const c=getComputedStyle(n);const q=rgbHex(c.backgroundColor);if(q&&q.a>=.5){bg=q.hex;break}if(c.backgroundImage!=='none'){skip=true;break}n=n.parentElement}
  if(skip)return;if(!bg)bg=rgbHex(getComputedStyle(ui).backgroundColor)!.hex;
  const fs=parseFloat(cs.fontSize),big=fs>=24||(fs>=18.66&&+cs.fontWeight>=700);const rt=ratio(fg.hex,bg),need=big?3:4.5;
  items.push({el,bid:bidOf(el),text:txt(el),ratio:Math.round(rt*100)/100,need,fail:rt<need})});
 return items}
export function decorate(d:Document,o:{view:View;sel:number|null;safe:{on:boolean;t:number;b:number};hot:Record<number,string>;onContrast:(r:CR)=>void}){
 const ui=d.querySelector('.ui') as HTMLElement|null;if(!ui)return;
 ui.style.paddingTop=o.safe.on?o.safe.t+'px':'';ui.style.paddingBottom=o.safe.on?o.safe.b+'px':'';
 d.getElementById('ov')?.remove();d.querySelectorAll('.cfail').forEach(e=>e.classList.remove('cfail'));
 const blks=[...d.querySelectorAll<HTMLElement>('.blk')];blks.forEach(b=>b.classList.toggle('sel',(o.view==='clean'||o.view==='proto')&&+(b.dataset.bid||0)===o.sel));
 if(o.view!=='annotate'&&o.view!=='measure'&&o.view!=='contrast'&&o.view!=='proto')return;
 const ov=d.createElement('div');ov.id='ov';ov.style.cssText=`position:absolute;left:0;top:0;width:100%;height:${ui.scrollHeight}px;pointer-events:none;z-index:50;font:700 10px/1 monospace`;ui.appendChild(ov);
 const ur=ui.getBoundingClientRect();const box=(r:DOMRect,css:string,txt='',tcss='')=>{const e=d.createElement('div');e.style.cssText=`position:absolute;left:${r.left-ur.left}px;top:${r.top-ur.top}px;width:${r.width}px;height:${r.height}px;${css}`;if(txt){const t=d.createElement('span');t.textContent=txt;t.style.cssText=`position:absolute;${tcss||'right:0;top:0'};background:#111;color:#fff;padding:2px 4px;white-space:nowrap`;e.appendChild(t)}ov.appendChild(e);return e};
 if(o.view==='annotate')blks.forEach((b,i)=>{const r=b.getBoundingClientRect();box(r,'outline:1.5px dashed #2448C8;outline-offset:-2px');const c=d.createElement('div');c.textContent=String(i+1);c.style.cssText=`position:absolute;left:${r.left-ur.left+6}px;top:${r.top-ur.top+6}px;width:24px;height:24px;border-radius:50%;background:#2448C8;color:#fff;display:grid;place-items:center;font:700 13px sans-serif;box-shadow:0 0 0 2px #fff`;ov.appendChild(c)});
 if(o.view==='proto')blks.forEach(b=>{const n=o.hot[+(b.dataset.bid||0)];if(n)box(b.getBoundingClientRect(),'outline:2px solid #2448C8;outline-offset:-2px;background:rgba(36,72,200,.10)','→ '+n)});
 if(o.view==='measure'){blks.forEach(b=>{const r=b.getBoundingClientRect(),cs=getComputedStyle(b);const pt=parseFloat(cs.paddingTop),pb=parseFloat(cs.paddingBottom),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight);
  box(r,'outline:1px solid #E45E43;outline-offset:-1px',`${Math.round(r.width)}×${Math.round(r.height)}`);
  if(pt)box(new DOMRect(r.left,r.top,r.width,pt),'background:rgba(40,170,110,.35)');if(pb)box(new DOMRect(r.left,r.bottom-pb,r.width,pb),'background:rgba(40,170,110,.35)');if(pl)box(new DOMRect(r.left,r.top+pt,pl,r.height-pt-pb),'background:rgba(40,170,110,.35)');if(pr)box(new DOMRect(r.right-pr,r.top+pt,pr,r.height-pt-pb),'background:rgba(40,170,110,.35)');});
  d.querySelectorAll<HTMLElement>('.blk button,.blk input,.blk select,.blk .pg,.blk .btn,.blk .tabbar a').forEach(e=>{if(e.closest('.sr'))return;const r=e.getBoundingClientRect();if(!r.width)return;const m=Math.min(r.width,r.height);box(r,`outline:1.5px solid ${m>=44?'#1B9E5A':m>=24?'#E0A100':'#D92D20'};outline-offset:-1px`)});}
 if(o.view==='contrast'){const items=contrastScan(d);const fails:CR['fails']=[];
  items.forEach(it=>{if(!it.fail)return;it.el.classList.add('cfail');fails.push({text:it.text,ratio:it.ratio,need:it.need,bid:it.bid});box(it.el.getBoundingClientRect(),'outline:2px dashed #D92D20;outline-offset:1px;background:rgba(217,45,32,.12)',it.ratio.toFixed(1)+':1')});
  o.onContrast({total:items.length,fails})}
}
const what=(el:Element)=>{const t=el.tagName.toLowerCase();const n=txt(el)||el.getAttribute('aria-label')||el.getAttribute('placeholder')||'';return (t==='a'?'Link':t==='input'||t==='select'||t==='textarea'?'Field':'Button')+(n?` “${n}”`:'')};
/** Automated accessibility and quality hints for the open screen. Not a compliance check: keyboard order, screen-reader wording, 200% zoom and motion still need a person. */
export function audit(d:Document):Finding[]{
 const ui=d.querySelector('.ui');const out:Finding[]=[];if(!ui)return out;const seen=new Set<string>();const add=(f:Finding,k:string)=>{if(seen.has(k))return;seen.add(k);out.push(f)};
 ui.querySelectorAll<HTMLElement>('*').forEach(el=>{if(el.closest('svg,.sr,#ov'))return;const has=[...el.childNodes].some(n=>n.nodeType===3&&(n.textContent||'').trim());if(!has)return;const fs=parseFloat(getComputedStyle(el).fontSize);if(fs&&fs<12)add({bid:bidOf(el),sev:'warn',t:`Text “${txt(el)}” is ${Math.round(fs*10)/10}px, which is hard to read.`,fix:'Use 12px or larger for text people need to read, and about 16px for body copy.'},'s'+bidOf(el)+fs)});
 ui.querySelectorAll<HTMLElement>('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=tab]').forEach(el=>{if(el.closest('.sr'))return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;if((el as HTMLInputElement).type==='checkbox'||(el as HTMLInputElement).type==='radio')return;const m=Math.min(r.width,r.height);if(m<24)add({bid:bidOf(el),sev:'issue',t:`${what(el)} is ${Math.round(r.width)}×${Math.round(r.height)}px, under the 24px minimum target in WCAG 2.2.`,fix:'Make it at least 24px tall and wide (44px is easier on touch screens) or add space around it.'},'t'+bidOf(el)+what(el))});
 ui.querySelectorAll('img').forEach(el=>{if(!el.hasAttribute('alt'))add({bid:bidOf(el),sev:'issue',t:'An image has no alt attribute.',fix:'Add alt text that says what the image shows, or an empty alt if it is only decoration.'},'a'+bidOf(el))});
 ui.querySelectorAll<HTMLElement>('button,[role=button]').forEach(el=>{if(el.closest('.sr'))return;if(!txt(el)&&!el.getAttribute('aria-label')&&!el.getAttribute('title')&&!el.querySelector('img[alt]:not([alt=""])'))add({bid:bidOf(el),sev:'issue',t:'A button has no accessible name, so a screen reader cannot announce it.',fix:'Give the control a visible label or an aria-label that says what it does.'},'b'+bidOf(el))});
 ui.querySelectorAll<HTMLInputElement>('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea').forEach(el=>{if(el.closest('.sr'))return;const id=el.id;const named=el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.closest('label')||(id&&d.querySelector(`label[for="${CSS.escape(id)}"]`));if(!named)add({bid:bidOf(el),sev:'issue',t:`${what(el)} has no label.`,fix:'Add a visible label above the field. A placeholder alone disappears when typing and is not a label.'},'l'+bidOf(el)+what(el))});
 ui.querySelectorAll<HTMLElement>('.blk').forEach(b=>{if(b.scrollWidth>b.clientWidth+1)add({bid:+(b.dataset.bid||0),sev:'warn',t:`Content overflows its block horizontally (${b.scrollWidth}px in ${b.clientWidth}px).`,fix:'Shorten the content, allow it to wrap, or give the block more room. Check Responsive view at narrow widths.'},'o'+b.dataset.bid)});
 contrastScan(d).filter(i=>i.fail).forEach(i=>add({bid:i.bid,sev:'issue',t:`Text “${i.text}” has ${i.ratio}:1 contrast; it needs ${i.need}:1.`,fix:'Darken the text or lighten its background until the ratio reaches the target.'},'c'+i.bid+i.text));
 return out}
/** Project-level checks that do not need the rendered DOM. */
export function projectChecks(frames:{id:number;name:string;blocks:Block[]}[],startId:number):Finding[]{
 const out:Finding[]=[];const ids=new Set(frames.map(f=>f.id));
 frames.forEach(f=>f.blocks.forEach(b=>{if(b.go&&!ids.has(b.go))out.push({bid:b.id,sev:'issue',t:`A link on “${f.name}” points to a screen that no longer exists.`,fix:'Select the block in Prototype mode and choose a new destination, or remove the link.'})}));
 const seen=new Set([startId]);let grow=true;while(grow){grow=false;frames.forEach(f=>{if(!seen.has(f.id))return;f.blocks.forEach(b=>{if(b.go&&ids.has(b.go)&&!seen.has(b.go)){seen.add(b.go);grow=true}})})}
 if(frames.length>1)frames.filter(f=>!seen.has(f.id)).forEach(f=>out.push({sev:'warn',t:`“${f.name}” cannot be reached from the start screen.`,fix:'Link a block from another screen to it, or make it the start screen.'}));
 const kinds=new Set(frames.flatMap(f=>f.blocks.map(b=>b.c)));if(frames.length&&!['empty','skel','alert'].some(c=>kinds.has(c)))out.push({sev:'info',t:'No empty, loading or error state exists anywhere in this project.',fix:'Add an Empty state, Skeleton loader or Alert component on a screen for the states people will actually meet.'});
 return out}
