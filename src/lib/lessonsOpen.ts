import {setIntent,setOrigin} from './startIntent';
import type {Open} from './lessons3';
// Opens the studio a lesson promises, already on the blank canvas or the template, instead of on the studio's start page.
// Each studio stores projects in its own way, so the project is made first (with that studio's own functions) and then opened by its address.
const fresh=(k:string)=>{try{sessionStorage.setItem(k,JSON.stringify({fresh:true}))}catch{/* only a hint */}};
/** Makes what is needed and returns the address to open. Rejects if the browser cannot store the project. */
export async function resolveOpen(o:Open,from?:{to:string;label:string}):Promise<string>{
 const title=o.title||'Practice';setIntent(null);setOrigin(null);
 if(o.studio==='page')return o.to||'/create';
 if(o.studio==='moodboard'){const{createBoard,typeForTemplate}=await import('./moodboard');return '/moodboard/'+createBoard({title,template:o.template||'blank',type:typeForTemplate(o.template||'blank')}).id}
 if(o.template){const{byKey,createFromTemplate}=await import('./templateCatalog');const t=byKey(o.template);if(!t)throw new Error('missing template '+o.template);const to=await createFromTemplate(t);
  if(o.studio==='board'&&from)setOrigin(from);return to}
 switch(o.studio){
  case'poster':{const{makeDoc}=await import('./posterCatalog');const{createDoc}=await import('./posterProjects');const pre=o.preset||'a3';const id=await createDoc(title,pre.startsWith('ig')?'social':'poster',makeDoc(null,pre,'AMELIO ivory'));fresh('poster-open');return '/poster/'+id}
  case'logo':{const{createLogo}=await import('./logoTemplates');return '/logo/'+createLogo({title,brand:title.replace(/^Practice: /,''),w:1000,h:1000}).id}
  case'ui':{const u=await import('./uiProjects');const pay=u.blankPay(title,o.platform||'mobile');const id=u.newId();const now=Date.now();await u.savePay(id,pay);await u.putMeta({id,title,platform:pay.platform,created:now,updated:now,screens:1,links:0});fresh('ui-open');return '/uibuilder/'+id}
  case'image':{const{newId}=await import('./imageProjects');setIntent(o.sample?{kind:'sample',id:o.sample,title}:{kind:'blank',w:1200,h:1200,bg:'#FFFFFF',title});return '/image/'+newId()}
  case'shape':{const s=await import('./shapeProjects');const id=await s.createShape(title,{...s.blankDoc(),title});fresh('shape-open');return '/shape/'+id}
  case'board':{const{createBoard}=await import('./boardProjects');const id=await createBoard(title,{objs:[],conns:[]});if(from)setOrigin(from);return '/board/'+id}}}
/** The same promise for the rules and the written lessons, which only name a page such as '/poster'. */
export function openFor(path:string,label:string,lesson:string):Open{
 const title='Practice: '+lesson;const p=path.replace(/^#/,'').split('?')[0];
 const b={label,title,note:'Makes a new project on a blank canvas.'};
 switch(p){
  case'/poster':return{...b,studio:'poster',preset:/social/i.test(label)?'ig-45':'a3'};
  case'/logo':return{...b,studio:'logo'};case'/uibuilder':return{...b,studio:'ui',platform:'mobile'};case'/image':return{...b,studio:'image'};
  case'/shape':return{...b,studio:'shape'};case'/board':return{...b,studio:'board'}}
 return{studio:'page',to:p,label,note:'Opens the tool. Nothing is created.'}}
