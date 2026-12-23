import {createRoot} from 'react-dom/client';import './styles.css';import App from './App';import {toast} from './lib/feedback';
import {Boundary,Recovery} from './components/Recovery';import {traceStore} from './lib/trace';import {mbStore} from './lib/moodboard';import {hydrateCols} from './lib/collections';
// Saving fails when this browser's storage is full. Say so, instead of losing the change without a word.
let warned=0;const full=(e:unknown)=>{if((e as {name?:string}|null)?.name!=='QuotaExceededError'||Date.now()-warned<4000)return;warned=Date.now();toast({msg:'This browser’s storage is full, so that change was not saved.',kind:'error',ms:12000,action:{label:'Free up space',run:()=>{location.hash='#/projects'}}})};
window.addEventListener('error',e=>full(e.error));window.addEventListener('unhandledrejection',e=>full(e.reason));
// index.html watches the first load. From here on, pages look after themselves (lib/load.ts).
const w=window as Window&{__up?:boolean;__down?:boolean};w.__up=true;try{if(!w.__down)sessionStorage.removeItem('atlas.boot')}catch{/* */}
if(!w.__down){
const root=createRoot(document.getElementById('root')!);
// Projects are read before the first page is drawn. If they cannot be read, say so and change nothing.
const inTime=<T,>(p:Promise<T>)=>Promise.race([p,new Promise<T>((_,no)=>setTimeout(()=>no(new Error('Storage did not answer.')),8000))]);
inTime(Promise.all([traceStore.hydrate(),mbStore.hydrate(),hydrateCols()])).then(
 ()=>root.render(<Boundary whole><App/></Boundary>),
 ()=>root.render(<main><Recovery home={false} title="Your projects could not be opened." body="This browser did not let the Atlas read its storage. Nothing was changed or removed. Close other Atlas tabs, then try again. If it stays like this, restart the browser." again={()=>location.reload()}/></main>));}
