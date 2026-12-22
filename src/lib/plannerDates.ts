// Dates are plain days ("2026-12-25"), never moments in time, so a time zone or a clock change can not move them.
const P=(n:number)=>String(n).padStart(2,'0');
export const dayOf=(d:Date)=>`${d.getFullYear()}-${P(d.getMonth()+1)}-${P(d.getDate())}`;
export const today=()=>dayOf(new Date());
const parts=(s:string)=>s.split('-').map(Number) as [number,number,number];
/** The day as a local Date at midday, so an hour of clock change can not push it to the day before. */
export const toDate=(s:string)=>{const[y,m,d]=parts(s);return new Date(y,m-1,d,12)};
export const mkDay=(y:number,m:number,d:number):string=>{const x=new Date(y,m-1,d,12);return m>=1&&m<=12&&x.getMonth()===m-1&&x.getDate()===d&&y>=1970&&y<=9999?dayOf(x):''};
export const isDay=(s:unknown):s is string=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&mkDay(...parts(s))===s;
export const addDays=(s:string,n:number)=>{const[y,m,d]=parts(s);return dayOf(new Date(y,m-1,d+n,12))};
/** Same day of a later month, or its last day when that month is shorter (31 Jan + 1 = 28 Feb). */
export const addMonths=(s:string,n:number)=>{const[y,m,d]=parts(s);const last=new Date(y,m+n,0,12).getDate();return dayOf(new Date(y,m-1+n,Math.min(d,last),12))};
export const diffDays=(a:string,b:string)=>{const[y,m,d]=parts(a),[u,v,w]=parts(b);return Math.round((Date.UTC(u,v-1,w)-Date.UTC(y,m-1,d))/864e5)};
/** 0 = Monday ... 6 = Sunday. */
export const weekday=(s:string)=>(toDate(s).getDay()+6)%7;
export const weekStart=(s:string,sunday=false)=>addDays(s,-(sunday?(weekday(s)+1)%7:weekday(s)));
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const monthName=(s:string)=>{const[y,m]=parts(s);return MONTHS[m-1]+' '+y};
/** "Fri 25 Dec", with the year when it is not this year. */
export const showDay=(s:string,now=today())=>{const[y,m,d]=parts(s);return`${DAYS[weekday(s)].slice(0,3)} ${d} ${MONTHS[m-1].slice(0,3)}${y===parts(now)[0]?'':' '+y}`};
export const longDay=(s:string)=>{const[y,m,d]=parts(s);return`${DAYS[weekday(s)]} ${d} ${MONTHS[m-1]} ${y}`};
export const nearDay=(s:string,now=today())=>{const n=diffDays(now,s);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':showDay(s,now)};
/** The weeks (rows of seven days) that a month view shows. */
export function monthGrid(s:string,sunday=false):string[][]{const[y,m]=parts(s);const first=mkDay(y,m,1);const last=dayOf(new Date(y,m,0,12));const rows:string[][]=[];for(let d=weekStart(first,sunday);d<=last;d=addDays(d,7))rows.push(Array.from({length:7},(_,i)=>addDays(d,i)));return rows}
// ---- time estimates, in minutes
export const showEst=(m:number)=>{const h=Math.floor(m/60),r=m%60;return h?(r?`${h}h ${r}m`:`${h}h`):`${r}m`};
/** "2h", "1h 30m", "90m", "1.5 hours". A bare number means hours. Returns null when it is something else. */
export function readEst(s:string):number|null{const t=s.trim().toLowerCase();if(!t)return null;let m=t.match(/^(\d+(?:[.,]\d+)?)\s*(?:h|hrs?|hours?)?$/);let v=0;if(m)v=Number(m[1].replace(',','.'))*60;else if((m=t.match(/^(\d+)\s*(?:m|mins?|minutes?)$/)))v=+m[1];else if((m=t.match(/^(\d+)\s*(?:h|hrs?|hours?)\s*(\d{1,2})\s*(?:m|mins?|minutes?)?$/)))v=+m[1]*60+ +m[2];else return null;v=Math.round(v);return v>0&&v<=60*1000?v:null}
// ---- the quick add line. Everything it understood comes back as a chip the user can see and switch off; an unclear date is a question, never a guess.
export type Chip={key:string;kind:'due'|'start'|'range'|'prio'|'tag'|'est';label:string;src:string};
export type Ask={key:string;src:string;options:{day:string;label:string}[]};
export type Quick={title:string;due?:string;start?:string;prio:0|1|2|3;tags:string[];est?:number;chips:Chip[];ask?:Ask};
const MO='jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const WD='mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs?(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?';
const DX=`today|tonight|tomorrow|tmrw?|next week|next month|end of (?:the )?month|eom|end of (?:the )?week|eow|in \\d{1,3} (?:days?|weeks?|months?)|(?:(?:this|next) )?(?:${WD})|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}\\.\\d{1,2}\\.\\d{4}|\\d{1,2}(?:st|nd|rd|th)? (?:of )?(?:${MO})(?:,? \\d{4})?|(?:${MO}) \\d{1,2}(?:st|nd|rd|th)?(?:,? \\d{4})?|\\d{1,2}/\\d{1,2}(?:/\\d{4}|/\\d{2})?`;
const B='(?<![\\p{L}\\p{N}_/.#-])',E='(?![\\p{L}\\p{N}_/]|[.-]\\p{L})';
const mon=(s:string)=>MONTHS.findIndex(m=>m.slice(0,3).toLowerCase()===s.slice(0,3).toLowerCase())+1;
/** Without a year, a day that has already passed means next year. */
const near=(m:number,d:number,now:string)=>{const y=+now.slice(0,4);const a=mkDay(y,m,d);if(a&&a>=now)return a;for(let i=1;i<9;i++){const b=mkDay(y+i,m,d);if(b)return b}return''};
/** Reads one date expression. Two answers mean it is unclear (3/4 can be 3 April or 4 March). */
export function readDay(raw:string,now:string):string[]{
 const s=raw.toLowerCase().replace(/\s+/g,' ').trim();const one=(d:string)=>d?[d]:[];
 if(s==='today'||s==='tonight')return[now];if(/^(tomorrow|tmrw?)$/.test(s))return[addDays(now,1)];if(s==='next week')return[addDays(weekStart(now),7)];if(s==='next month')return[addMonths(now.slice(0,8)+'01',1)];
 if(/^(end of (the )?month|eom)$/.test(s))return[addDays(addMonths(now.slice(0,8)+'01',1),-1)];if(/^(end of (the )?week|eow)$/.test(s)){const f=addDays(weekStart(now),4);return[f<now?addDays(f,7):f]}
 let m=s.match(/^in (\d+) (day|week|month)s?$/);if(m)return[m[2]==='day'?addDays(now,+m[1]):m[2]==='week'?addDays(now,7*+m[1]):addMonths(now,+m[1])];
 m=s.match(new RegExp(`^(?:(this|next) )?(${WD})$`));if(m){const w=DAYS.findIndex(d=>d.slice(0,3).toLowerCase()===m![2].slice(0,3));const g=(w-weekday(now)+7)%7;return[m[1]==='next'?addDays(weekStart(now),7+w):addDays(now,m[1]==='this'?g:g||7)]}
 if(isDay(s as unknown))return[s];m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(m)return one(mkDay(+m[3],+m[2],+m[1]));
 m=s.match(new RegExp(`^(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(${MO})(?:,? (\\d{4}))?$`));if(m)return one(m[3]?mkDay(+m[3],mon(m[2]),+m[1]):near(mon(m[2]),+m[1],now));
 m=s.match(new RegExp(`^(${MO}) (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?$`));if(m)return one(m[3]?mkDay(+m[3],mon(m[1]),+m[2]):near(mon(m[1]),+m[2],now));
 m=s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);if(m){const y=m[3]?+(m[3].length===2?'20'+m[3]:m[3]):0;const f=(d:number,k:number)=>y?mkDay(y,k,d):k>=1&&k<=12&&d>=1&&d<=31?near(k,d,now):'';return[...new Set([f(+m[1],+m[2]),f(+m[2],+m[1])].filter(Boolean))]}
 return[]}
/** `off` holds chip keys the user switched off (their words stay in the title). `picks` holds answers to unclear dates. */
export function parseQuick(text:string,now=today(),off:string[]=[],picks:Record<string,string>={}):Quick{
 let s=' '+text.replace(/\s+/g,' ')+' ';const q:Quick={title:'',prio:0,tags:[],chips:[]};
 const cut=(m:RegExpMatchArray)=>{s=(s.slice(0,m.index!)+' '+s.slice(m.index!+m[0].length)).replace(/\s+/g,' ')};
 /** Finds the first match that was not switched off, and takes it out of the title when `read` accepts it. */
 const rule=(re:string,kind:Chip['kind'],read:(m:RegExpMatchArray)=>string|null)=>{for(const m of s.matchAll(new RegExp(re,'giu'))){const src=m[0].trim();const key=kind+':'+src.toLowerCase();if(off.includes(key))continue;const label=read(m);if(label){q.chips.push({key,kind,label,src});cut(m);return true}}return false};
 rule(`(?<=\\s)!(urgent|high|hi|h|medium|med|m|low|l|3|2|1)(?=\\s)`,'prio',m=>{const k=m[1].toLowerCase();q.prio=/^(u|h|3)/.test(k)?3:/^(m|2)/.test(k)?2:1;return['','Low','Medium','High'][q.prio]+' priority'});
 while(rule(`(?<=\\s)#(?=[\\p{N}_-]*\\p{L})([\\p{L}\\p{N}_-]+)`,'tag',m=>{const t=m[1];if(!q.tags.some(x=>x.toLowerCase()===t.toLowerCase()))q.tags.push(t);return'#'+t}));
 rule(`(?<=\\s)(\\d+(?:\\.\\d+)?\\s?(?:h|hrs?|hours?)(?:\\s?\\d{1,2}\\s?(?:m|mins?|minutes?)?)?|\\d+\\s?(?:m|mins?|minutes))(?=\\s)`,'est',m=>{const e=readEst(m[1]);if(!e)return null;q.est=e;return'Takes '+showEst(e)});
 const L=(d:string)=>showDay(d,now);
 const unclear=(src:string,ds:string[])=>{const key='ask:'+src.toLowerCase();if(picks[key]&&ds.includes(picks[key]))return picks[key];if(!q.ask&&!off.includes(key))q.ask={key,src,options:ds.map(d=>({day:d,label:L(d)}))};return''};
 const read=(x:string,from=now)=>{const d=readDay(x,from);return d.length===1?d[0]:d.length?unclear(x.trim(),d):''};
 const isWd=(x:string)=>new RegExp(`^(?:${WD})$`,'i').test(x.trim());
 const range=rule(`${B}(?:from |starts? )?(${DX})\\s?(?:-|–|to|until|till)\\s?(?:due )?(${DX})${E}`,'range',m=>{const a=read(m[1]);if(!a)return null;const b=isWd(m[2])?readDay(m[2],a)[0]:read(m[2]);if(!b||b<a)return null;q.start=a;q.due=b;return`${L(a)} to ${L(b)}`})
  ||rule(`${B}(\\d{1,2})\\s?(?:-|–|to)\\s?(\\d{1,2}) (${MO})${E}`,'range',m=>{const b=near(mon(m[3]),+m[2],now);const a=b&&mkDay(+b.slice(0,4),mon(m[3]),+m[1]);if(!a||b<a)return null;q.start=a;q.due=b;return`${L(a)} to ${L(b)}`});
 if(!range){
  rule(`${B}(?:start(?:s|ing)?|from) (?:on )?(${DX})${E}`,'start',m=>{const d=read(m[1]);if(!d)return null;q.start=d;return'Starts '+L(d)});
  rule(`${B}((?:due|by|on|before|until) )?(${DX})${E}`,'due',m=>{
   // "sun" and "sat" are also ordinary words, so on their own they only count at the end of the line
   if(!m[1]&&/^(sun|sat)$/i.test(m[2])&&s.slice(m.index!+m[0].length).trim())return null;
   const d=read(m[2]);if(!d)return null;q.due=d;return'Due '+L(d)})}
 q.title=s.replace(/\s+/g,' ').replace(/\s+([,.;:])(?=\s|$)/g,'$1').trim();return q}
