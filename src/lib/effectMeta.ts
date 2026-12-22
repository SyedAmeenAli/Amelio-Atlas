// Editorial metadata for the effect demos. Tags are assigned by AMELIO from each demo's name, description and code using fixed rules, then read by people.
// They describe how the technique is normally used. They are not measured benchmarks or device test results.
export type Meta={device:string[];trigger:string[];material:string[];location:string[];impl:string[];level:'Beginner'|'Intermediate';perf:'Low'|'Medium';motion:string[]};
// Previews that keep changing without being touched. Measured by comparing frames (tools/report/fxmotion.mjs); with the page's
// Reduced motion switch on, the same audit found none moving. Re-run it after adding or changing a demo.
export const SELF_MOVING=['Tile grid','Variable-weight animation','Marquee','Breathing (always on)','Waveform loader','Hairline indeterminate loader','Moving rule','Animated gradient background','Frosted glass','Gooey liquid blobs','Film grain','Spectral orb','Particle sphere repulsion','Flow field','Wave mesh displacement','Text mask gradient','Kinetic wave'];
type In={id:string;group:string;name:string;desc:string;code:string;/** reel effects carry their own words, because their code is a whole snippet */tags?:string;moves?:boolean};
export const FACETS:[keyof Omit<Meta,'level'|'perf'>|'level'|'perf',string][]=[['device','Device or target'],['trigger','Trigger'],['material','Look or material'],['location','Where it is used'],['impl','Built with'],['level','Difficulty'],['perf','Performance cost'],['motion','Motion']];
const has=(t:string,...k:string[])=>k.some(x=>t.includes(x));
export function metaFor(d:In):Meta{
 const code=d.tags??d.code;const t=(d.name+' '+d.desc+' '+code).toLowerCase();const n=d.name.toLowerCase();
 const trigger:string[]=[];
 if(d.group==='Transitions')trigger.push('Route change');
 if(has(t,'hover',':hover','pointerenter','mouseenter'))trigger.push('Hover');
 if(has(t,'pointermove','cursor','follows the pointer','toward the cursor','pointer-follow'))trigger.push('Cursor movement');
 if(has(t,'click','tap','onclick',':active','press'))trigger.push('Click / tap');
 if(has(t,'hold'))trigger.push('Press / hold');
 if(has((d.name+' '+d.desc).toLowerCase(),'focus','keyboard'))trigger.push('Focus / keyboard');
 if(has(t,'drag'))trigger.push('Drag');
 if(has(t,'scroll')&&d.group!=='Transitions')trigger.push('Scroll');
 if(d.group==='Text'||has(t,'infinite','continuous','marquee','stagger'))trigger.push('Page load');
 if(!trigger.length)trigger.push(d.group==='Buttons'?'Hover':'Page load');
 const pointerOnly=trigger.every(x=>x==='Hover'||x==='Cursor movement'||x==='Focus / keyboard')&&!has(t,'tap','click','press');
 const device=d.group==='Transitions'?['Mobile phone','Tablet','Desktop website','Laptop','Responsive web','Web app']:pointerOnly?['Desktop website','Laptop','Large screen / kiosk','Responsive web']:['Mobile phone','Tablet','Desktop website','Laptop','Responsive web','Web app'];
 if(has(t,'3d','perspective','webgl')||d.group==='3D & generative')device.push('3D / WebGL');
 if(d.group==='Navigation'||d.group==='Footers')device.push('Mobile phone','Tablet');
 const material:string[]=[];
 if(has(t,'blur','backdrop'))material.push('Blur / depth');if(has(t,'gradient'))material.push('Gradient / mesh');if(has(t,'glow','bloom'))material.push('Glow / bloom');
 if(has(t,'shadow'))material.push('Shadow');if(has(t,'particle','burst','confetti','dots fly'))material.push('Particle / trail');if(has(t,'liquid','fluid','blob','goo'))material.push('Liquid / fluid');
 if(has(t,'elastic','squash','spring','overshoot','jelly','bounc'))material.push('Gel / jelly');if(has(t,'noise','grain'))material.push('Grain / noise');if(has(t,'halftone'))material.push('Halftone');
 if(has(t,'outline','stroke','border draw','underline'))material.push('Line art');if(has(t,'mask','clip','reveal','wipe','iris','curtain'))material.push('Mask / reveal');if(has(t,'glitch','scramble'))material.push('Glitch');
 if(has(t,'3d','perspective','tilt','flip','cube'))material.push('3D / depth');
 if(!material.length)material.push('Flat / graphic');
 const location:string[]=[];
 if(d.group==='Buttons')location.push('Button');if(d.group==='Transitions')location.push('Page transition');
 const GL:Record<string,string>={Cards:'Card',Navigation:'Navigation',Footers:'Footer',Loaders:'Loading',Skeletons:'Loading','Blobs & liquid':'Background / material',Hover:'Card',Hairlines:'Section / divider',Materials:'Background / material','3D & generative':'Background / hero',Inbox:'App message list',Charts:'Dashboard','Logo animation':'Brand intro',Direction:'Film / story'};
 if(GL[d.group])location.push(GL[d.group]);
 if(has(n,'load','spinner','progress'))location.push('Loading');if(has(n,'toggle','hold','confirm','counter'))location.push('Form feedback');
 if(d.group==='Text'||has(n,'marquee','stagger','scramble','split label'))location.push('Hero / headline');if(has(n,'card','tilt'))location.push('Card');
 if(has(n,'underline','arrow','rollover'))location.push('Navigation');
 if(!location.length)location.push('Button');
 const impl:string[]=[];const js=has(code.toLowerCase(),'animate(','requestanimationframe','raf','setinterval','pointermove','el.animate','state','createelement');
 if(has(t,'web animations','.animate(','el.animate'))impl.push('Web Animations API');
 if(has(t,'transition','@keyframes','::before','::after','transform','clip-path','background-position','stroke-dash'))impl.push('CSS');
 if(has(t,'svg','stroke-dash','<rect'))impl.push('SVG');if(js||d.group==='Text'&&has(t,'span'))impl.push('React component');
 if(has(t,'canvas 2d','canvas.','getcontext'))impl.push('Canvas 2D');
 if(!impl.length)impl.push('CSS');
 const level:Meta['level']=js||impl.includes('Web Animations API')&&impl.length>1?'Intermediate':'Beginner';
 const perf:Meta['perf']=has(t,'blur(','filter','tile grid','particle','burst','marquee','backdrop','canvas 2d','requestanimationframe')?'Medium':'Low';
 return{device:[...new Set(device)],trigger:[...new Set(trigger)],material:[...new Set(material)],location:[...new Set(location)],impl:[...new Set(impl)],level,perf,motion:[d.moves||SELF_MOVING.includes(d.name)?'Moves on its own':'Still until you act']}}
export function a11yNote(d:In,m:Meta){const o:string[]=[];
 o.push('Provide a calm alternative for people who set “reduce motion”: replace movement with an instant state change or a short fade, and keep the information the effect carries.');
 if(m.trigger.includes('Hover')||m.trigger.includes('Cursor movement'))o.push('Hover and cursor effects do not exist on touch screens. Anything they reveal must also appear on focus and on tap.');
 if(m.trigger.includes('Press / hold'))o.push('Press-and-hold is hard for some users. Offer a keyboard path (Space/Enter) and a confirm dialog alternative.');
 if(d.group==='Transitions')o.push('Move focus to the new page heading after the transition and announce the route change to screen readers.');
 if(has((d.name+d.desc).toLowerCase(),'marquee','infinite','continuous'))o.push('Continuous movement needs a pause control and should stop under reduced motion.');
 return o}
export function perfNote(m:Meta){return m.perf==='Medium'?'Medium cost: uses blur, filters, many animated elements or particles. Test on a mid-range phone and keep the effect small or short.':'Low cost: animates transform or opacity on a small area, which browsers can usually handle on the compositor without relayout.'}
