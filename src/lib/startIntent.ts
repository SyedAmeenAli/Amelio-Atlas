// Hands the choice made on a tool's start screen to the tool when it mounts.
export type Intent={kind:'blank'|'sample'|'recent'|'file';id?:string;pid?:string;file?:File;w?:number;h?:number;bg?:string;title?:string};
let cur:Intent|null=null;
export const setIntent=(i:Intent|null)=>{cur=i};
export const takeIntent=()=>{const i=cur;cur=null;return i};
export const peekIntent=()=>cur;
// Remembers that a tool was opened from another (for a "Back to ..." link).
let origin:{to:string;label:string}|null=null;
export const setOrigin=(o:{to:string;label:string}|null)=>{origin=o};
export const getOrigin=()=>origin;
