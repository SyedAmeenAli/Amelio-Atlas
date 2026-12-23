import {Component,ReactNode,Suspense,useSyncExternalStore} from 'react';
import {isLoad,isWaiting,offerNew,onWaiting,tryNow} from '../lib/load';import {toast} from '../lib/feedback';
// What you see when something breaks: a calm page in the Atlas style, never an empty screen or a technical message.
export function Recovery({title,body,again,label='Try again',home=true}:{title:string;body:string;again:()=>void;label?:string;home?:boolean}){
 return <div className="wrap n9"><section className="rs" role="alert" aria-labelledby="rs-t"><p className="n9-eye">Something went wrong</p><h1 id="rs-t" className="n9-h1">{title}</h1><p className="n9-lead">{body}</p>
  <div className="rs-act"><button className="n9-btn pri" onClick={again}>{label}</button>{home&&<><a className="n9-btn" href="#/projects">My Projects</a><a className="n9-btn" href="#/">Home</a></>}</div></section></div>}
/** The shape of a page while its code loads. It waits a moment first, so quick pages never flash. If the connection is gone, it says so and carries on by itself. */
export function PageLoading(){const off=useSyncExternalStore(onWaiting,isWaiting);
 if(off)return <div className="wrap n9"><section className="rs" role="status"><p className="n9-eye">Reconnecting</p><h1 className="n9-h1">Waiting for the internet.</h1><p className="n9-lead">This page will open by itself as soon as the connection is back. Your saved work is not affected.</p><div className="rs-act"><button className="n9-btn pri" onClick={tryNow}>Try now</button><a className="n9-btn" href="#/">Home</a></div></section></div>;
 return <div className="wrap pgsk" role="status"><span className="sr-only">Loading…</span><i className="n9-skel a"/><i className="n9-skel b"/><i className="n9-skel c"/><div>{Array.from({length:6},(_,i)=><i key={i} className="n9-skel"/>)}</div></div>}
/** Wraps one page (or the whole app). A crash stays inside it; moving to another page clears it. */
export class Boundary extends Component<{children:ReactNode;whole?:boolean},{err:unknown;bad:boolean}>{
 state={err:null as unknown,bad:false};
 static getDerivedStateFromError(err:unknown){return{err,bad:true}}
 render(){const{err,bad}=this.state;if(!bad)return this.props.children;
  if(isLoad(err))return <Recovery title="This page could not be loaded." body="The connection dropped, or the Atlas was updated while this tab was open. Your saved work is not affected. Reloading usually fixes it." again={()=>location.reload()} label="Reload"/>;
  return <Recovery title="This page stopped working." body="Your saved projects are still in this browser. Try the page again. If it keeps happening, open My Projects and make a backup." again={()=>this.props.whole?location.reload():this.setState({err:null,bad:false})}/>}}
type PartP={children:ReactNode;wait?:ReactNode;onClose?:()=>void};
/** Wraps one part of a page, such as a window that opens on top. If it cannot be loaded, the page around it and the work in it stay as they are. */
export class Part extends Component<PartP,{bad:boolean;err:unknown}>{
 state={bad:false,err:null as unknown};
 static getDerivedStateFromError(err:unknown){return{bad:true,err}}
 componentDidCatch(err:unknown){if(!isLoad(err))return;void offerNew().then(n=>{if(!n&&this.props.onClose)toast({msg:'That could not be opened. Check the connection and try again.',kind:'error'});this.props.onClose?.()})}
 render(){const{bad,err}=this.state;if(bad&&!isLoad(err))throw err;if(bad)return this.props.onClose?null:<p className="n9-note" role="alert">This part could not be loaded. <button type="button" className="n9-btn" onClick={()=>this.setState({bad:false,err:null})}>Try again</button></p>;
  return <Suspense fallback={this.props.wait??null}>{this.props.children}</Suspense>}}
