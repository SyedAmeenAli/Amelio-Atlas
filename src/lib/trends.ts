// Trends & Insights. Observed = stated in a listed source. Interpretation = AMELIO's reading. Prediction = none: no forecasts, rankings or percentages are published.
// Reviewed 2026-12-21. These are design movements and styles with a documented history, not popularity measurements.
export type Trend={id:string;title:string;cat:string;period:string;blurb:string;tint:string;observed:string[];interp:string[];try:[string,string][];sources:{t:string;u:string}[]};
export const REVIEWED='2026-12-21';
import {MORE} from './trends2';
const BASE:Trend[]=[
{id:'swiss',title:'The International Typographic Style',cat:'Typography',period:'Mid-20th century',tint:'#2448C8',blurb:'Grids, sans-serif type and flush-left text as a system.',
 observed:['It is described as a systemic approach to graphic design emphasising simplicity, clarity, readability and objectivity.','Hallmarks include asymmetric layouts, use of a grid, sans-serif typefaces such as Akzidenz-Grotesk and Helvetica, and flush left, ragged right text.','It is associated with a preference for photography over illustration, and is considered the basis of the Swiss style.'],
 interp:['Much of today’s “clean” interface and editorial layout still borrows its grid and hierarchy habits, whether or not designers name the source.','Its strictness is a useful training constraint; it is not the only way to be clear.'],
 try:[['/poster','Try a Swiss-family poster in Poster Studio'],['/learn/grid','Lesson: grids and margins']],
 sources:[{t:'International Typographic Style (Wikipedia)',u:'https://en.wikipedia.org/wiki/International_Typographic_Style'},{t:'Swiss Style (design) (Wikipedia)',u:'https://en.wikipedia.org/wiki/Swiss_Style_%28design%29'}]},
{id:'bauhaus',title:'Bauhaus',cat:'Movements',period:'1919–1933',tint:'#17493D',blurb:'A school that tied form to function and to mass production.',
 observed:['The Staatliches Bauhaus was a German art school operating from 1919 to 1933 that combined crafts and the fine arts.','It became famous for an approach to design that tried to unify individual artistic vision with the principles of mass production and an emphasis on function.'],
 interp:['Its teaching of basic form and colour is a root of how many design courses still start.','“Bauhaus style” is often used loosely online; the school itself was a teaching institution with changing directions.'],
 try:[['/learn/proportion','Lesson: colour proportions'],['/colour','Open the colour lab']],
 sources:[{t:'Bauhaus (Wikipedia)',u:'https://en.wikipedia.org/wiki/Bauhaus'}]},
{id:'brutalism',title:'Brutalism, and its web echo',cat:'Culture',period:'1950s onward',tint:'#57534F',blurb:'Raw materials left visible, in buildings and later in layouts.',
 observed:['Brutalist architecture emerged during the 1950s in the United Kingdom among post-war reconstruction projects.','Buildings are known for minimalist construction showing bare materials and structural elements over decoration, often exposed concrete or brick, angular shapes and a mostly monochrome palette.'],
 interp:['Some graphic and web design uses the same attitude (visible structure, harsh type, little polish). That link is our reading of a shared attitude, not a documented lineage.','The style is a choice about tone; it can hurt readability and accessibility if contrast and spacing are neglected.'],
 try:[['/poster','Try a brutalist poster family'],['/learn/contrast','Lesson: contrast and readable colour']],
 sources:[{t:'Brutalist architecture (Wikipedia)',u:'https://en.wikipedia.org/wiki/Brutalist_architecture'}]},
{id:'memphis',title:'The Memphis Group',cat:'Movements',period:'1980–1987',tint:'#B8305F',blurb:'Playful postmodern objects with loud pattern and colour.',
 observed:['The Memphis Group (Memphis Milano) was an Italian design and architecture group founded by Ettore Sottsass.','It was active from 1980 to 1987 and designed postmodern furniture, lighting, fabrics, carpets, ceramics, glass and metal objects.'],
 interp:['Bold geometric pattern and saturated colour in current graphics often get described as Memphis-inspired. Whether that is influence or coincidence is a judgement call.'],
 try:[['/colour','Build a high-contrast palette'],['/shape','Draw a bold shape in the shape lab']],
 sources:[{t:'Memphis Group (Wikipedia)',u:'https://en.wikipedia.org/wiki/Memphis_Group'},{t:'Postmodernism (Wikipedia)',u:'https://en.wikipedia.org/wiki/Postmodernism'}]},
{id:'interface',title:'Skeuomorphic, flat and Material interfaces',cat:'UI / UX',period:'2010s',tint:'#6D5FD6',blurb:'How interface style moved between imitation, minimalism and rules.',
 observed:['A skeuomorph keeps ornamental cues from the original object to make something new feel familiar; a software calendar imitating paper binding is an example given.','Flat design is described as a minimalist design language used in graphical user interfaces and in graphical materials such as posters.','Google announced Material Design on 25 June 2014 at Google I/O, with grid-based layouts, responsive animation, padding and depth effects such as lighting and shadows.'],
 interp:['The three read as a swing from imitation, to removal of decoration, to named rules for depth and motion. That framing is ours.','Flat styles can hide what is clickable; Material-style depth was one answer to that.'],
 try:[['/uibuilder','Build a screen in UI / UX Studio'],['/effects','Browse live interface effects']],
 sources:[{t:'Skeuomorph (Wikipedia)',u:'https://en.wikipedia.org/wiki/Skeuomorph'},{t:'Flat design (Wikipedia)',u:'https://en.wikipedia.org/wiki/Flat_design'},{t:'Material Design (Wikipedia)',u:'https://en.wikipedia.org/wiki/Material_Design'}]},
{id:'glass',title:'Glassmorphism',cat:'UI / UX',period:'Recent',tint:'#0F6E93',blurb:'Frosted, translucent panels over colour.',
 observed:['Glassmorphism is described as a design style using vibrant colours covered with glassy layers, semi-transparent panels, soft lighting, depth effects and background blur.','It has been described as a successor to, or evolution of, Neumorphism. This page does not date it or rank its popularity.'],
 interp:['Blur and translucency can look rich but lower text contrast; check contrast on the busiest part of the background.'],
 try:[['/effects?q=glass','Open the glass effects'],['/learn/contrast','Lesson: contrast']],
 sources:[{t:'Glassmorphism (Wikipedia)',u:'https://en.wikipedia.org/wiki/Glassmorphism'}]}];
export const TRENDS:Trend[]=[...BASE,...MORE];
