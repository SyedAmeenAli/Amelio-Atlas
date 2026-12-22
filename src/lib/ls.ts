// Small preferences only (localStorage holds about 5 MB in total). Never throws: a full browser must not take a page down.
/** Stores a value and returns whether it worked. */
export function keep(k:string,v:unknown):boolean{try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));return true}catch{return false}}
export const read=(k:string):string|null=>{try{return localStorage.getItem(k)}catch{return null}};
/** A short fingerprint, used to notice that an old copy changed. */
export const sig=(s:string)=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return s.length+':'+h.toString(36)};
