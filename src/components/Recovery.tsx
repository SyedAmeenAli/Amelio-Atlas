import {Component,ReactNode} from 'react';
// What you see when something breaks: a calm page in the Atlas style, never an empty screen or a technical message.
export function Recovery({title,body,again,label='Try again',home=true}:{title:string;body:string;again:()=>void;label?:string;home?:boolean}){
 return <div className="wrap n9"><section className="rs" role="alert" aria-labelledby="rs-t"><p className="n9-eye">Something went wrong</p><h1 id="rs-t" className="n9-h1">{title}</h1><p className="n9-lead">{body}</p>
  <div className="rs-act"><button className="n9-btn pri" onClick={again}>{label}</button>{home&&<><a className="n9-btn" href="#/projects">My Projects</a><a className="n9-btn" href="#/">Home</a></>}</div></section></div>}
const isLoad=(e:unknown)=>/dynamically imported|module script|Importing a module|Loading chunk/i.test(String((e as Error|null)?.message||''));
/** Wraps one page (or the whole app). A crash stays inside it; moving to another page clears it. */
export class Boundary extends Component<{children:ReactNode;whole?:boolean},{err:unknown;bad:boolean}>{
 state={err:null as unknown,bad:false};
 static getDerivedStateFromError(err:unknown){return{err,bad:true}}
 render(){const{err,bad}=this.state;if(!bad)return this.props.children;
  if(isLoad(err))return <Recovery title="This page could not be loaded." body="The connection dropped, or the Atlas was updated while this tab was open. Your saved work is not affected. Reloading usually fixes it." again={()=>location.reload()} label="Reload"/>;
  return <Recovery title="This page stopped working." body="Your saved projects are still in this browser. Try the page again. If it keeps happening, open My Projects and make a backup." again={()=>this.props.whole?location.reload():this.setState({err:null,bad:false})}/>}}
