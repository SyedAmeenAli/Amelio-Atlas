// Curated boards: hand-picked from the AMELIO Design Encyclopedia (own work, 405 pages). Page numbers were chosen by reading the page
// titles; they are PDF page numbers. Nothing here is third-party imagery.
export type CBoard={id:string;title:string;theme:string;blurb:string;pages:number[]};
export const CBOARDS:CBoard[]=[
 {id:'brand',title:'Brand identity',theme:'Branding',blurb:'From strategy and voice to logo construction and guidelines.',pages:[58,60,61,62,63,66,67,69,70,71,73,79,81]},
 {id:'type',title:'Type in practice',theme:'Typography',blurb:'Hierarchy, scale, measure and type for interfaces.',pages:[83,87,92,93,98,100,107,371]},
 {id:'colour',title:'Colour with intent',theme:'Colour',blurb:'Models, harmony, psychology and brand colour systems.',pages:[110,111,112,113,114,115,71,16,374]},
 {id:'poster',title:'Poster and print',theme:'Posters',blurb:'Poster catalogues, editorial layout and production limits.',pages:[132,119,121,263,304,322,323,324,325]},
 {id:'motion',title:'Motion and interaction',theme:'Motion',blurb:'Principles, performance and navigation motion.',pages:[189,197,200,207,208,211,212,27,391]},
 {id:'3d',title:'Depth and 3D',theme:'3D',blurb:'3D for designers: materials, scenes and the web.',pages:[270,272,276,281,283,284,395]},
 {id:'texture',title:'Grain, paper and material',theme:'Textures',blurb:'Noise, film grain, print and material textures.',pages:[247,248,272,92]},
 {id:'web',title:'Websites that work',theme:'Web design',blurb:'Reading real sites, SaaS, portfolio, fintech and property pages.',pages:[214,215,217,224,229,232,233,234]},
 {id:'hero',title:'Hero sections',theme:'Web design',blurb:'Hero sizes, colour recipes and composition variations.',pages:[15,16,218,219,378]}];
// Editorial layer (written for AMELIO, 2026-12-21). `cat` drives the category links; `lead` is the page shown largest; `cover` picks the collage layout.
// Connections point at real lessons (/learn/:id), trends (/trends/:id) and case studies (/cases/:id) that exist in this app.
export type BMeta={cat:string;lead:number;cover:'strip'|'lead'|'grid'|'single';intro:string;notice:string;rules:string[];trends:string[];cases:string[];tags:string[]};
export const BMETA:Record<string,BMeta>={
 brand:{cat:'Branding',lead:58,cover:'strip',tags:['identity','logo','guidelines'],rules:['proportion','hierarchy'],trends:['swiss'],cases:['subway-signs'],
  intro:'This board follows a brand from its thinking to its rulebook: strategy and voice first, then how a logo is constructed, then the guidelines that let other people use it correctly. Read it in order and the pages build from why an identity exists to how it stays consistent.',
  notice:'Notice how each page moves from a decision to the rule that protects it. A logo on its own is a drawing; the guideline around it is what makes it a system.'},
 type:{cat:'Typography',lead:83,cover:'lead',tags:['hierarchy','scale','measure'],rules:['typescale','linelength','hierarchy'],trends:['swiss'],cases:['penguin-rules'],
  intro:'Type is a set of decisions about size, spacing and line length, made so that reading feels easy. These pages cover hierarchy, scale, measure and type for interfaces, the practical end of typography rather than its history.',
  notice:'Compare how the pages treat size steps and line length. Small, consistent decisions repeated across a page do most of the work.'},
 colour:{cat:'Colour',lead:110,cover:'grid',tags:['harmony','models','brand colour'],rules:['proportion','contrast','colourblind'],trends:['memphis'],cases:[],
  intro:'Colour models, harmony, psychology and brand colour systems, gathered in one place. The pages move from how colour is described (models and values) to how it is chosen and then how a brand keeps it consistent.',
  notice:'Look at proportion: most strong palettes use one or two colours generously and the rest sparingly.'},
 poster:{cat:'Posters',lead:132,cover:'lead',tags:['print','catalogue','editorial'],rules:['hierarchy','grid'],trends:['swiss','bauhaus'],cases:[],
  intro:'Poster catalogues, editorial layout and the practical limits of print. The set is useful when you are choosing a poster direction and want to see how layout, type and production constraints interact.',
  notice:'Notice how format and print limits shape the layout before any style choice is made.'},
 motion:{cat:'Motion',lead:189,cover:'strip',tags:['principles','performance','navigation'],rules:['motion'],trends:['interface'],cases:[],
  intro:'Motion principles, performance and navigation motion. These pages treat animation as communication, explaining what moved, why, and how long it should take, with a note on keeping it cheap to render.',
  notice:'Watch for the repeated idea: motion should explain a change, not decorate it.'},
 '3d':{cat:'3D & Spatial',lead:270,cover:'single',tags:['materials','scenes','web 3D'],rules:[],trends:[],cases:[],
  intro:'3D for designers: materials, scenes and the web. A short, practical set that introduces how surfaces and light are described and how a scene reaches a browser.',
  notice:'The pages stay close to what a designer controls: material, light, camera.'},
 texture:{cat:'Materials',lead:247,cover:'grid',tags:['grain','paper','print'],rules:['contrast'],trends:['brutalism'],cases:[],
  intro:'Noise, film grain, print and material textures. A small board about surface: how grain and paper character change the feel of flat graphics.',
  notice:'Texture works best as a quiet layer under strong structure.'},
 web:{cat:'Web & UI',lead:214,cover:'strip',tags:['sites','landing pages','portfolio'],rules:['hierarchy','forms'],trends:['interface'],cases:['govuk'],
  intro:'Reading real sites, from SaaS to portfolio, fintech and property pages. The board is about studying a finished page: what is promised first, what is proved next, and what the visitor is asked to do.',
  notice:'Find the one action each page wants, then see how much of the page supports it.'},
 hero:{cat:'Web & UI',lead:218,cover:'single',tags:['hero','landing','composition'],rules:['hierarchy','proportion'],trends:[],cases:['govuk'],
  intro:'Hero sizes, colour recipes and composition variations. The first screen of a page, studied in detail: how big, what colour, and how the parts are arranged.',
  notice:'Small changes in scale and colour change what the first screen says.'}};
export const BCATS=['All boards','Branding','Typography','Colour','Posters','Motion','3D & Spatial','Materials','Web & UI'];
export const BREVIEWED='2026-12-21';
