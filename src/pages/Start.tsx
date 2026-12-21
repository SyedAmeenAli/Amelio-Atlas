const AREAS:[string,string,string,string][]=[
['Discover','Look at real work for ideas','Browse an endless gallery, save pieces to boards, and see where each came from and what you may do with it.','#/discover'],
['Learn','Understand the rule behind a design choice','The 405-page book, a task finder (“I need to…”), a glossary, client measurement sheets and free resources.','#/tasks'],
['Create','Make something yourself','Logo, image, poster, app screen, website, shape, colour, type and effects tools. Each starts from an example or a blank page.','#/logo'],
['Projects','Keep and present your work','Boards, saved items, and Client mode: a clean presentation view with the editing tools hidden.','#/saved']];
const TERMS:[string,string][]=[
['Rule','A design principle with a reason, such as “keep line length to about 45–75 characters”. Rules have exceptions.'],
['Template','A blank starting layout with the structure but not the content.'],
['Filled example','A template with realistic words and images so you can see the result.'],
['Effect','A visual or motion treatment, such as a button hover or a page transition.'],
['Component','A reusable piece of an interface, such as a button, that you design once and use many times.'],
['Screen state','One condition of a screen: empty, loading, error, success and so on.'],
['User flow','The path a person takes through screens to finish a job.'],
['Sitemap','The list of pages in a website and how they connect.'],
['Client mode','A presentation-only view of your work. It hides editing controls and notes.']];
export const TOOLS:[string,string,string,string,string][]=[
['Logo lab','#/logo','Make a mark from shapes and a pen; combine, align, test small and in black and white.','SVG, PNG, project file','Poster, Website'],
['Image studio','#/image','Adjust, crop, paint, erase to real transparency and add text.','PNG with transparency, project file','Poster'],
['Poster & social','#/poster','Lay out posters, social posts and multi-slide carousels from layouts.','PNG per page','Client mode'],
['Whiteboard','#/board','Sticky notes, shapes and connectors on an infinite canvas for brainstorms, flows and sitemaps.','PNG, SVG, JSON, project file','Website, UI'],
['UI / UX builder','#/uibuilder','Edit real app screens, check states, contrast and annotations.','HTML, PNG, project file','Client mode'],
['Website builder','#/website','Plan pages and sections and see a live preview.','ZIP of HTML pages, project file','Client mode'],
['Shape lab','#/shape','Draw on a grid and turn it into a 3D form.','GLB, SVG, PNG','Logo'],
['Colour lab','#/colour','Build a palette and check text contrast.','Colour values','Every design tool'],
['Typography','#/typography','Compare 124 open-licence fonts and try pairings with your text.','Font links and licences','Poster, Website'],
['Effects lab','#/effects','Try 114 live buttons, transitions and text effects; tune timing.','Presets','UI, Website'],
['Illusion lab','#/illusions','Experiment with optical illusions and patterns.','Images','Poster'],
['Client mode','#/client','Present finished work without editor clutter.','PDF-style deck','—'],
['Discover gallery','#/discover','Endless reference browsing with sources and licences.','Boards','Every tool'],
['Task finder','#/tasks','Say what you need to do and get the book pages that help.','Page list','Create tools']];
import {startTour} from '../components/Tour';
export default function Start(){return <div className="wrap">
 <div className="kicker">Start here</div><h1 className="h-page">What is AMELIO Atlas?</h1>
 <p className="lead">A place to learn a design rule, find real examples, try it yourself and show the result. It has four areas.</p>
 <div className="grid g3" style={{gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',margin:'14px 0 26px'}}>{AREAS.map(([t,s,d,h])=><a key={t} className="card" href={h} style={{textDecoration:'none'}}><h3>{t}</h3><b style={{fontSize:14}}>{s}</b><p>{d}</p></a>)}</div>
 <p><button className="chip" onClick={startTour}>Take the 1-minute tour</button></p>
 <h2 style={{fontSize:30}}>Not sure where to begin?</h2>
 <ul style={{lineHeight:1.8}}><li>Need an idea: <a href="#/discover">open the gallery</a>.</li><li>Need to know how: <a href="#/tasks">use the task finder</a>.</li><li>Want to make something: pick a tool below. Each one opens with examples.</li><li>Looking for a word: press <b>Ctrl K</b> and type it.</li></ul>
 <h2 style={{fontSize:30,marginTop:26}}>The tools</h2>
 <div className="tablewrap"><table className="tbl"><thead><tr><th>Tool</th><th>What it does</th><th>What you get out</th><th>Works with</th></tr></thead><tbody>{TOOLS.map(([n,h,w,o,c])=><tr key={n}><td><a href={h}><b>{n}</b></a></td><td>{w}</td><td>{o}</td><td>{c}</td></tr>)}</tbody></table></div>
 <h2 style={{fontSize:30,marginTop:26}}>Words you will meet</h2>
 <dl className="card" style={{display:'grid',gridTemplateColumns:'max-content 1fr',gap:'8px 18px'}}>{TERMS.map(([t,d])=><><dt key={t} style={{fontWeight:700}}>{t}</dt><dd key={t+'d'} style={{margin:0}}>{d}</dd></>)}</dl>
 <h2 style={{fontSize:30,marginTop:26}}>Saving, reopening, exporting</h2>
 <ol style={{lineHeight:1.8}}><li>Each tool saves a project in this browser. It does not upload anything.</li><li>To reopen it, go to the tool and choose <b>Open saved project</b> on its start screen.</li><li>Export from the Export panel in each tool. Exports are files you keep.</li><li>Clearing your browser data removes saved projects. Export anything you care about.</li></ol>
</div>}
