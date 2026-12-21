import atlas from '../data/atlas.json';
export type Page={pdfPage:number;printedFolio:string;folioSource:string;section:string;partName:string;kind:string;title:string;slug:string;words:number;excerpt:string};
export type Resource={id:string;name:string;url:string;type:string;category:string;description:string;study:string;status:string;checked:string;source:string;pdfPage:number|null};
export type FontRec={slug:string;name:string;cls:string;variable:boolean;weights:string[];files:string[];license:string;version:string};
export type Task={task:string;folio:string;part:string;pdfPage:number};
export const A=atlas as unknown as {tasks:Task[];glossary:{group:string;terms:{term:string;def_:string}[]}[];resources:Resource[];fonts:FontRec[];firstPage:Record<string,number>};
export const PDF_URL='./source/AMELIO_Design_Encyclopedia.pdf';
export const TOTAL=405;
export const SEC_COLOR:Record<string,string>={
 'Front matter':'#57534F','Part I':'#2448C8','Part II':'#17493D','Part III':'#6D5FD6','Part IV':'#E0457B','Part V':'#3F63E8','Part VI':'#2D5BFF','Part VII':'#9CC214','Part VIII':'#F0566E','Part IX':'#D63EA3','Part X':'#1FA9DF','Part XI':'#1F9D63','Part XII':'#E8504B',
 'Appendix A':'#7C3AED','Appendix B':'#7C3AED','Appendix C':'#7C3AED','Appendix D':'#7C3AED','Appendix E':'#E45E43','Appendix F':'#7C3AED','Appendices':'#7C3AED','End matter':'#57534F'};
export const col=(s:string)=>SEC_COLOR[s]||'#57534F';
let _p:Promise<Page[]>|null=null,_t:Promise<Record<number,string>>|null=null;
export const loadPages=()=>_p??(_p=fetch('./data/pages.json').then(r=>r.json()));
export const loadText=()=>_t??(_t=fetch('./data/text.json').then(r=>r.json()).then((a:{p:number;t:string}[])=>Object.fromEntries(a.map(x=>[x.p,x.t]))));
export const pad=(n:number)=>String(n).padStart(3,'0');
export const thumb=(n:number)=>`./thumbs/${pad(n)}.webp`;
export const pageImg=(n:number)=>`./pages/${pad(n)}.webp`;
export const pdfAt=(n:number)=>`${PDF_URL}#page=${n}`;
// store
const K='atlas.v1';
type Store={bookmarks:number[];resBookmarks:string[];recent:number[];notes:Record<number,string>;palettes:{name:string;colors:string[]}[];pairs:{h:string;b:string}[]};
const def:Store={bookmarks:[],resBookmarks:[],recent:[],notes:{},palettes:[],pairs:[]};
export const getStore=():Store=>{try{return {...def,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{return def}};
export const setStore=(p:Partial<Store>)=>{const s={...getStore(),...p};localStorage.setItem(K,JSON.stringify(s));window.dispatchEvent(new Event('atlas-store'));return s};
