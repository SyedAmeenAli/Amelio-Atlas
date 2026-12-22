import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import Discover from '../src/pages/Discover';
const SKEY='atlas.discover.session';
const wiki={query:{pages:{1:{pageid:1,index:1,title:'File:Fresh.jpg',imageinfo:[{url:'https://x.test/fresh.jpg',thumburl:'https://x.test/fresh-480.jpg',descriptionurl:'https://x.test/fresh',width:4,height:3,extmetadata:{LicenseShortName:{value:'CC0'}}}]}}}};
const session=(over:object)=>JSON.stringify({cat:'arch',src:'wm',qIn:'arch',q:'arch',items:[],cur:{ov:1,wm:0,px:1,un:1,bk:0,tp:0,key:''},done:false,scroll:0,...over});
const kept={id:'wm:9',src:'wikimedia',cat:'arch',title:'Kept',creator:'A',license:'CC0',licenseUrl:'',source:'https://x.test/kept',thumb:'https://x.test/kept.jpg',ratio:1};
let root:Root,host:HTMLElement;const calls=vi.fn();
const open=async()=>{await act(async()=>{root.render(createElement(Discover))});await act(async()=>{await new Promise(r=>setTimeout(r,50))})};
beforeEach(()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
 class Obs{observe(){}unobserve(){}disconnect(){}}
 vi.stubGlobal('ResizeObserver',Obs);vi.stubGlobal('IntersectionObserver',Obs);
 vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener(){},removeEventListener(){}}));
 vi.stubGlobal('fetch',vi.fn(async(u:string)=>{calls(String(u));return{ok:true,status:200,json:async()=>wiki}}));
 Element.prototype.scrollTo=()=>{};
 localStorage.clear();sessionStorage.clear();calls.mockClear();localStorage.setItem('atlas.discover',JSON.stringify({layout:'grid'}));
 host=document.body.appendChild(document.createElement('div'));root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.unstubAllGlobals()});
const wikiCalls=()=>calls.mock.calls.filter(c=>c[0].includes('commons.wikimedia.org'));
describe('gallery session restore',()=>{
 it('loads again, with the same search, when the visit ended before anything arrived',async()=>{
  sessionStorage.setItem(SKEY,session({}));await open();
  expect(wikiCalls().length).toBeGreaterThan(0);expect(wikiCalls()[0][0]).toContain('arch');
  expect(host.innerHTML).toContain('fresh-480.jpg');expect(host.textContent).not.toContain('Nothing matched');
 });
 it('restores saved results without asking for them again',async()=>{
  sessionStorage.setItem(SKEY,session({items:[kept]}));await open();
  expect(wikiCalls()).toHaveLength(0);expect(host.innerHTML).toContain('kept.jpg');
 });
});
