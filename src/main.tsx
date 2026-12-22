import {createRoot} from 'react-dom/client';import './styles.css';import App from './App';import {toast} from './lib/feedback';
// Saving fails when this browser's storage is full. Say so, instead of losing the change without a word.
let warned=0;const full=(e:unknown)=>{if((e as {name?:string}|null)?.name!=='QuotaExceededError'||Date.now()-warned<4000)return;warned=Date.now();toast({msg:'This browser’s storage is full, so that change was not saved. Export what matters, then empty Trash or remove old projects.',kind:'error',ms:10000})};
window.addEventListener('error',e=>full(e.error));window.addEventListener('unhandledrejection',e=>full(e.reason));
createRoot(document.getElementById('root')!).render(<App/>);
