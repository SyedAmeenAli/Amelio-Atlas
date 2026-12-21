// Poster families: original layouts inspired by recognised design traditions. No existing poster, logo or artwork is copied.
import {Page,mk,mkPage,O} from './posterTemplates';
export type Fam={id:string;name:string;group:'Modernist'|'Expressive'|'Editorial'|'Culture'|'Commercial'|'Craft';
 purpose:string;audience:string;hierarchy:string;grid:string;pairing:string;palette:string;image:string;composition:string;print:string;mistakes:string;alternatives:string;
 pal:{bg:string;ink:string;acc:string;alt:string};build:(W:number,H:number,c:Fam['pal']&{u:number;m:number})=>O[]};
type C=Fam['pal']&{u:number;m:number};
const T=(name:string,t:string,x:number,y:number,w:number,fs:number,font:string,o:Partial<O>={})=>mk('text',{name,t,x,y,w,fs,font,fw:700,lh:1,...o});
const R=(name:string,x:number,y:number,w:number,h:number,fill:string,o:Partial<O>={})=>mk('rect',{name,x,y,w,h,fill,...o});
const E=(name:string,x:number,y:number,w:number,h:number,fill:string,o:Partial<O>={})=>mk('ellipse',{name,x,y,w,h,fill,...o});
const I=(name:string,x:number,y:number,w:number,h:number,o:Partial<O>={})=>mk('image',{name,x,y,w,h,...o});
const G='space-grotesk',D='dm-serif-display',B='plus-jakarta-sans',M='ibm-plex-mono',BR='bricolage-grotesque',AN='anton',PF='playfair-display',IN='inter',UN='unbounded',BO='bodoni-moda',SY='syne',OS='oswald',AB='abril-fatface',BE='bebas-neue',SM='space-mono';
const P=(bg:string,ink:string,acc:string,alt:string)=>({bg,ink,acc,alt});
const mkF=(id:string,name:string,group:Fam['group'],pal:Fam['pal'],i:Pick<Fam,'purpose'|'audience'|'hierarchy'|'grid'|'pairing'|'palette'|'image'|'composition'|'print'|'mistakes'|'alternatives'>,build:Fam['build']):Fam=>({id,name,group,pal,...i,build});
export const FAMILIES:Fam[]=[
mkF('swiss','Swiss modernist','Modernist',P('#F4F1EA','#111111','#D52B1E','#CFCAC0'),
 {purpose:'Say one thing clearly using type, a grid and one accent.',audience:'Culture, education, institutions; readers who value order.',hierarchy:'Large headline, small caption block, tiny meta line.',grid:'12 columns, 7% margins, text hangs on column lines, flush left, ragged right.',pairing:'One neo-grotesque (Space Grotesk or Inter) in two weights.',palette:'Off-white, near-black, one red. No gradients.',image:'Documentary photography, cropped hard, black and white works well.',composition:'Asymmetric: weight sits left, white space right, one rule anchors the page.',print:'Print offset or digital; keep 5 mm bleed if the red touches an edge.',mistakes:'Centring everything; adding a second accent; letting captions float off the grid.',alternatives:'Editorial (more serif) or Typographic (type as image).'},
 (W,H,c)=>{const{u,m}=c;const col=(W-2*m)/12;return[
  R('Accent bar',m,m,col*2,14*u,c.acc),
  T('Headline','Form\nfollows\nthe grid.',m,H*.2,col*10,Math.min(190*u,col*10/4.6),G,{fw:700,lh:.95,ls:-4*u,fill:c.ink}),
  T('Caption','A poster about ordering information so that it can be read at a glance.',m+col*6,H*.68,col*5,28*u,IN,{fw:400,lh:1.3,fill:c.ink}),
  R('Rule',m,H*.66,W-2*m,3*u,c.ink),
  T('Meta','No. 01 — Spring 2027',m,H-m-26*u,col*6,22*u,M,{fw:500,fill:c.ink})]}),
mkF('bauhaus','Bauhaus-inspired','Modernist',P('#EFE6D2','#16213A','#D9381E','#F2B600'),
 {purpose:'Build a poster from primary shapes and bold type that feels constructed.',audience:'Schools, workshops, design events, product launches with a maker tone.',hierarchy:'Shape composition first, then a short heavy headline, then details.',grid:'Square module, diagonals allowed, shapes snap to module lines.',pairing:'Geometric sans (Josefin-like, Montserrat) in heavy and light.',palette:'Red, yellow, blue-black on warm paper; three colours at most.',image:'Few photographs; use circles, squares, triangles as the picture.',composition:'Balanced asymmetry; a circle and a bar create tension.',print:'Flat colours suit screen print and risograph; keep overprint simple.',mistakes:'Too many shapes; decorating instead of constructing; using the style for unrelated content.',alternatives:'Geometric (more abstract) or Constructivist (more diagonal energy).'},
 (W,H,c)=>{const{u,m}=c;const s=W-2*m;return[
  E('Circle',m,m,s*.55,s*.55,c.acc),R('Block',m+s*.42,m+s*.28,s*.58,s*.3,c.alt),R('Bar',m,m+s*.64,s,22*u,c.ink),
  T('Headline','BUILD\nSEE\nMAKE',m,m+s*.7,s*.7,Math.min(150*u,s*.7/2.6),'montserrat',{fw:900,lh:.95,fill:c.ink}),
  T('Detail','Open workshop\nSat 14 June · 10:00',m+s*.7,H-m-80*u,s*.3,24*u,B,{fw:600,lh:1.25,fill:c.ink})]}),
mkF('constructivist','Constructivist','Expressive',P('#EDE3D0','#151515','#D1261B','#151515'),
 {purpose:'Create urgency with diagonals, heavy bars and a call to act.',audience:'Campaigns, talks, calls to action, political or social subjects (use with care).',hierarchy:'Diagonal headline, bar, one supporting line.',grid:'Free; align to a 30° or 45° axis rather than to columns.',pairing:'Condensed heavy sans (Anton, Bebas Neue) plus a plain sans.',palette:'Red, black, cream. Nothing else.',image:'Cut-out figures or objects in flat tone; high contrast.',composition:'Strong diagonal, type rotated on the axis, bars cut across the page.',print:'Works in two colours; good for screen print.',mistakes:'Rotating body text; copying historic posters; low contrast on red.',alternatives:'Bauhaus (calmer) or Brutalist (flatter).'},
 (W,H,c)=>{const{u,m}=c;return[
  R('Red wedge',-W*.1,H*.42,W*1.3,H*.22,c.acc,{rot:-14}),
  T('Headline','ACT\nNOW',m,H*.1,W*.8,Math.min(260*u,W*.8/2.1),AN,{fw:400,lh:.9,fill:c.ink}),
  T('Band text','JOIN THE MEETING',m,H*.52,W*.8,56*u,BE,{fw:400,ls:6*u,rot:-14,fill:'#EDE3D0'}),
  R('Black bar',m,H-m-120*u,W-2*m,20*u,c.ink),
  T('Detail','Friday 7 pm · Hall 3',m,H-m-76*u,W-2*m,30*u,OS,{fw:600,fill:c.ink})]}),
mkF('brutalist','Brutalist','Expressive',P('#E9E9E4','#000000','#FFE600','#000000'),
 {purpose:'Raw, direct, unpolished on purpose: type as a slab, no decoration.',audience:'Music, independent culture, streetwear, galleries with an edge.',hierarchy:'Everything is loud; order comes from size and position, not softness.',grid:'Heavy boxes with thick borders; text fills boxes edge to edge.',pairing:'Monospace plus one heavy grotesque; default-looking is acceptable.',palette:'Black, grey, one acid colour (yellow, green).',image:'Harsh, high-contrast, low-fi; crops that look blunt.',composition:'Stacked boxes, thick borders, oversized words touching edges.',print:'Good on newsprint; check legibility of mono at small sizes.',mistakes:'Unreadable body text; random chaos without alignment; poor contrast on yellow.',alternatives:'Swiss (cleaner) or Typographic.'},
 (W,H,c)=>{const{u,m}=c;return[
  R('Box 1',m,m,W-2*m,H*.34,c.acc,{stroke:'#000',sw:8*u}),
  T('Headline','NO\nSOFT\nEDGES',m+20*u,m+10*u,W-2*m-40*u,Math.min(150*u,(W-2*m)/5.2),UN,{fw:900,lh:.92,fill:c.ink}),
  R('Box 2',m,H*.46,W-2*m,H*.3,'#E9E9E4',{stroke:'#000',sw:8*u}),
  T('Body','Concrete, steel, type.\nOpen studios all weekend.\nEntry free.',m+24*u,H*.46+24*u,W-2*m-48*u,40*u,SM,{fw:700,lh:1.35,fill:c.ink}),
  R('Footer',m,H-m-70*u,W-2*m,70*u,c.ink),T('Footer text','12–13 OCT · LEVEL 2',m+20*u,H-m-52*u,W-2*m-40*u,34*u,SM,{fw:700,fill:c.acc})]}),
mkF('editorial','Editorial','Editorial',P('#F5F0E6','#1B1A17','#9C3B22','#D8CFBD'),
 {purpose:'A magazine-cover feel: a serif headline, a deck and a lead image.',audience:'Publications, interviews, long-form events, book launches.',hierarchy:'Masthead, headline, deck, byline.',grid:'Two or three columns; large image on top, text below; generous leading.',pairing:'Display serif (Playfair, DM Serif) plus a clean sans for details.',palette:'Paper, ink, one earthy accent.',image:'A single strong portrait or still life with room to crop.',composition:'Image dominates the upper two thirds, type sits beneath with a thin rule.',print:'Matte paper; keep the image at 300 dpi.',mistakes:'Too many fonts; headline competing with the image; tight leading.',alternatives:'Luxury minimal (quieter) or Photo-led (image only).'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  T('Masthead','THE JOURNAL',m,m,iw,28*u,M,{fw:500,ls:6*u,fill:c.ink}),R('Top rule',m,m+44*u,iw,2*u,c.ink),
  I('Lead image',m,m+70*u,iw,H*.5,{fill:c.alt}),
  T('Headline','The quiet\nwork of\nmaking things.',m,m+90*u+H*.5,iw,Math.min(96*u,iw/8),PF,{fw:700,lh:1.02,fill:c.ink}),
  T('Deck','A conversation with three workshops about patience, repair and craft.',m,H-m-76*u,iw*.7,26*u,B,{fw:400,lh:1.3,fill:c.ink})]}),
mkF('luxury','Luxury minimal','Editorial',P('#F2EDE4','#201C17','#A88B4F','#DCD3C2'),
 {purpose:'Signal quality through restraint: space, a fine serif and one small detail.',audience:'Jewellery, fragrance, hotels, high-end retail.',hierarchy:'Name small and spaced, one line of copy, a tiny date or place.',grid:'Centred axis; margins at least 10%; vast empty space.',pairing:'High-contrast serif (Bodoni Moda) with tracked small caps.',palette:'Ivory, charcoal, a muted metallic tone used sparingly.',image:'Single object on a plain ground, soft light, centred.',composition:'Centred, symmetrical, a thin rule or dot as the only ornament.',print:'Consider uncoated stock or foil on the accent colour.',mistakes:'Filling the space; heavy weights; too many accents.',alternatives:'Editorial or Typographic.'},
 (W,H,c)=>{const{u}=c;return[
  T('Brand','MAISON ELLE',W*.1,H*.12,W*.8,26*u,B,{fw:500,ls:10*u,al:'center',fill:c.ink}),
  E('Object',W*.3,H*.3,W*.4,W*.4,c.alt),
  R('Fine rule',W/2-1*u,H*.7,2*u,H*.08,c.acc),
  T('Line','Autumn · Winter',W*.1,H*.82,W*.8,Math.min(70*u,W*.8/9),BO,{fw:400,al:'center',lh:1.1,fill:c.ink}),
  T('Detail','Paris — Mumbai',W*.1,H*.9,W*.8,22*u,B,{fw:400,ls:6*u,al:'center',fill:c.acc})]}),
mkF('typographic','Typographic','Expressive',P('#101010','#F3EEE5','#FF5B2E','#2A2A2A'),
 {purpose:'Let the words be the picture.',audience:'Talks, manifestos, music, anything with a strong phrase.',hierarchy:'One giant word or phrase, a tiny supporting line.',grid:'Set by the type: lines break to fill the width; tight leading.',pairing:'One expressive display face; a mono for details.',palette:'Two colours plus black or white.',image:'None; texture or scale replaces it.',composition:'Words fill the page edge to edge; one word in the accent colour.',print:'Check that the largest letters sit inside the margin if not bleeding.',mistakes:'Weak phrase; wrong line breaks; uneven rag.',alternatives:'Brutalist or Swiss.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;const fs=Math.min(250*u,iw/4.2);return[
  T('Word 1','MORE',m,m,iw,fs,AN,{fw:400,lh:.86,fill:c.ink}),T('Word 2','THAN',m,m+fs*.86,iw,fs,AN,{fw:400,lh:.86,fill:c.ink}),
  T('Word 3','WORDS',m,m+fs*1.72,iw,fs,AN,{fw:400,lh:.86,fill:c.acc}),
  T('Detail','Typography talk · Thursday 6 pm',m,H-m-30*u,iw,24*u,SM,{fw:400,fill:c.ink})]}),
mkF('event','Music / event','Culture',P('#16102E','#F7F1E3','#FF4F8B','#7B5CFF'),
 {purpose:'Announce who, when and where, with enough energy to stop a passer-by.',audience:'Gigs, festivals, club nights, launches.',hierarchy:'Name, date, venue, line-up, tickets.',grid:'Centre axis or left stack; a clear block of practical details at the base.',pairing:'Display face for the name, condensed sans for the line-up.',palette:'Dark ground with two bright accents.',image:'Performer, abstract shape or texture; never cover the name.',composition:'Big name on top, shape behind, details in a strip.',print:'Keep date and venue 10 mm in from the edge; check contrast at a distance.',mistakes:'Date too small; line-up crammed; low contrast on gradients.',alternatives:'Cinema/culture or Maximal collage.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  E('Sun',W*.18,H*.16,W*.64,W*.64,c.acc),E('Ring',W*.1,H*.28,W*.5,W*.5,'none',{stroke:c.alt,sw:10*u}),
  T('Name','NIGHT\nSHIFT',m,H*.1,iw,Math.min(220*u,iw/3.4),UN,{fw:900,lh:.9,fill:c.ink}),
  T('Line-up','LUNA · OKA · THE FIELDS · MIRA',m,H*.74,iw,30*u,OS,{fw:600,ls:3*u,fill:c.ink}),
  R('Info strip',0,H-130*u,W,130*u,c.alt),
  T('When and where','SAT 21 JUN · 9 PM · WAREHOUSE 4',m,H-98*u,iw,32*u,OS,{fw:700,ls:2*u,fill:c.ink}),T('Tickets','Tickets at the door or online',m,H-56*u,iw,22*u,B,{fw:400,fill:c.ink})]}),
mkF('cinema','Cinema / culture','Culture',P('#0E0E10','#F1EADC','#E3B23C','#2B2B31'),
 {purpose:'Present a screening or programme with mood and a clear title.',audience:'Film clubs, festivals, theatres, talks.',hierarchy:'Title, tagline, credits block, date.',grid:'Centre axis; a credit block in small condensed caps at the base.',pairing:'Wide serif or condensed caps for title; narrow sans for credits.',palette:'Near-black, warm white, one gold or red.',image:'A still, silhouette or paper-cut shape; strong contrast.',composition:'Title in the lower third, image above, credits last.',print:'Keep credits above 7 pt; dark prints need a rich black.',mistakes:'Unreadable credits; title lost in the image; too many logos.',alternatives:'Event or Exhibition.'},
 (W,H,c)=>{const{u,m}=c;return[
  I('Still',m,m,W-2*m,H*.52,{fill:c.alt}),
  T('Title','THE LONG\nEVENING',m,H*.62,W-2*m,Math.min(120*u,(W-2*m)/6),BO,{fw:700,lh:.98,al:'center',fill:c.ink}),
  T('Tagline','A film about waiting for the light',m,H*.82,W-2*m,26*u,B,{fw:400,al:'center',fill:c.acc}),
  T('Credits','DIRECTED BY A. RAO · MUSIC BY S. KAPOOR · FRIDAY 8 PM · FREE ENTRY',m,H-m-40*u,W-2*m,15*u,OS,{fw:500,ls:3*u,al:'center',fill:c.ink})]}),
mkF('exhibition','Exhibition','Culture',P('#F6F6F2','#141414','#2B59FF','#E4E4DD'),
 {purpose:'Name the show, the artist, dates and place with museum clarity.',audience:'Galleries, museums, art fairs.',hierarchy:'Show title, artist, dates, venue.',grid:'Column on the left for info, a large work or shape on the right.',pairing:'Neutral grotesque with one weight change.',palette:'White, black, one electric colour for the title.',image:'One work, large, with a small caption.',composition:'Image to the right, info stack on the left, generous margin.',print:'Ensure the artwork credit and dates are legible at 2 metres.',mistakes:'Competing with the artwork; tiny dates; too many sponsors.',alternatives:'Swiss modernist or Editorial.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  R('Work',m+iw*.38,m,iw*.62,H*.62,c.alt),E('Shape',m+iw*.5,m+H*.1,iw*.38,iw*.38,c.acc),
  T('Show title','Surface\nTension',m,H*.67,iw,Math.min(110*u,iw/7),IN,{fw:800,lh:.95,ls:-3*u,fill:c.acc}),
  T('Artist','Meera Joshi',m,m,iw*.34,30*u,IN,{fw:600,fill:c.ink}),
  T('Dates','14 Sep – 2 Nov 2027\nCity Gallery, Hall B\nTue–Sun, 11–6',m,H-m-110*u,iw*.5,24*u,IN,{fw:400,lh:1.35,fill:c.ink})]}),
mkF('risograph','Risograph','Craft',P('#F6F0E2','#2D3A8C','#FF6F61','#F2C94C'),
 {purpose:'Two or three flat, slightly misregistered inks on paper for a handmade look.',audience:'Zines, community events, independent shops, workshops.',hierarchy:'Big shape and title, small details.',grid:'Loose; overlapping layers on a simple 2×3 module.',pairing:'Friendly grotesque (Bricolage) with a mono for details.',palette:'Two or three spot inks (blue, coral, yellow) on cream; overlaps create new colours.',image:'Halftone photographs or simple flat shapes.',composition:'Overlapping circles and blocks with offset by a few pixels.',print:'Use multiply-style overlaps; keep inks to 2–3 layers.',mistakes:'Gradients; too many colours; shapes without any overlap.',alternatives:'Vintage or Geometric.'},
 (W,H,c)=>{const{u,m}=c;return[
  E('Ink 1',W*.08,H*.1,W*.56,W*.56,c.acc,{op:.9}),E('Ink 2',W*.34,H*.22,W*.56,W*.56,c.alt,{op:.85}),R('Ink 3',W*.12,H*.52,W*.5,W*.3,c.ink,{op:.85}),
  T('Title','Print\nclub',m,H*.6,W-2*m,Math.min(200*u,(W-2*m)/3),BR,{fw:800,lh:.9,fill:c.ink}),
  T('Detail','Sunday workshop · bring a friend',m,H-m-30*u,W-2*m,24*u,M,{fw:500,fill:c.ink})]}),
mkF('vintage','Vintage','Craft',P('#EBDDBF','#3A2A1C','#B5452B','#2F5D50'),
 {purpose:'Evoke a period feel: warm paper, a framed centre, ornate type.',audience:'Cafés, markets, heritage brands, anniversaries.',hierarchy:'Banner title, central illustration or monogram, small print.',grid:'Centred, framed with a border; tiers of text separated by rules.',pairing:'Slab or display serif with a narrow sans.',palette:'Aged paper, brown ink, brick red, deep green.',image:'Engraving or simple badge; avoid photographs unless toned.',composition:'Double border, centred badge, text arranged in arcs or tiers.',print:'Use a warm uncoated stock; avoid pure white.',mistakes:'Fake distressing that harms legibility; too many ornaments.',alternatives:'Risograph or Hospitality.'},
 (W,H,c)=>{const{u,m}=c;return[
  R('Outer frame',m*.6,m*.6,W-m*1.2,H-m*1.2,'none',{stroke:c.ink,sw:6*u}),R('Inner frame',m*.6+16*u,m*.6+16*u,W-m*1.2-32*u,H-m*1.2-32*u,'none',{stroke:c.ink,sw:2*u}),
  T('Banner','OLD TOWN',m,H*.12,W-2*m,Math.min(120*u,(W-2*m)/6),AB,{fw:400,al:'center',fill:c.acc}),
  E('Badge',W*.25,H*.3,W*.5,W*.5,c.alt),E('Badge ring',W*.28,H*.3+W*.03,W*.44,W*.44,'none',{stroke:'#EBDDBF',sw:4*u}),
  T('Subtitle','COFFEE · ROASTERS',m,H*.74,W-2*m,40*u,OS,{fw:600,ls:8*u,al:'center',fill:c.ink}),
  T('Small print','Since 1952 · Fresh every morning',m,H*.84,W-2*m,24*u,D,{fw:400,al:'center',fill:c.ink})]}),
mkF('geometric','Geometric','Modernist',P('#F1EEE6','#1A1A1A','#E85D2A','#1F6F78'),
 {purpose:'A pattern of simple shapes that carries the message visually.',audience:'Product, brand and abstract subjects with no obvious image.',hierarchy:'Pattern, headline, small label.',grid:'Strict square module; shapes fill cells.',pairing:'A geometric sans (Montserrat, Poppins).',palette:'Three to four flat colours.',image:'Shapes in place of photographs.',composition:'A 4×4 module of quarter circles and squares, with a text cell.',print:'Registration is critical on the hard edges; add a 3 mm bleed.',mistakes:'Random arrangement; no resting space; clashing colours.',alternatives:'Bauhaus or Risograph.'},
 (W,H,c)=>{const{u,m}=c;const s=(W-2*m)/4;const objs:O[]=[];const cols=[c.acc,c.alt,c.ink,c.acc];
  for(let r=0;r<3;r++)for(let k=0;k<4;k++){const i=r*4+k;const f=cols[(i+r)%4];objs.push(i%3===0?E(`Circle ${i+1}`,m+k*s,m+r*s,s,s,f):i%3===1?R(`Square ${i+1}`,m+k*s,m+r*s,s,s,f):E(`Dot ${i+1}`,m+k*s+s*.2,m+r*s+s*.2,s*.6,s*.6,f))}
  objs.push(T('Headline','Pattern\nlanguage',m,m+3*s+30*u,W-2*m,Math.min(110*u,(W-2*m)/6),'poppins',{fw:800,lh:.95,fill:c.ink}),T('Label','Spring collection · 2027',m,H-m-26*u,W-2*m,22*u,M,{fw:500,fill:c.ink}));return objs}),
mkF('hospitality','Hospitality','Commercial',P('#F6EFE3','#2A1F17','#C2542D','#4F7A5A'),
 {purpose:'Invite people to eat, stay or visit with warmth and a clear offer.',audience:'Restaurants, cafés, hotels, tasting events.',hierarchy:'Name, offer, details, booking prompt.',grid:'Centred or left column; image band at the top.',pairing:'Soft serif (Fraunces, DM Serif) with a rounded sans.',palette:'Warm neutrals and one food-friendly accent.',image:'Food or room photography, natural light, close crops.',composition:'Image band, name and offer, booking line.',print:'Window posters: check legibility from the pavement.',mistakes:'Stock food photos; tiny booking details; too much text.',alternatives:'Vintage or Editorial.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  I('Food photo',0,0,W,H*.46,{fill:c.alt}),
  T('Name','Saffron\nTable',m,H*.5,iw,Math.min(120*u,iw/5),D,{fw:400,lh:.98,fill:c.ink}),
  T('Offer','Six-course tasting menu, Thursday to Saturday',m,H*.72,iw*.8,34*u,B,{fw:500,lh:1.25,fill:c.ink}),
  R('Button',m,H-m-76*u,iw*.5,64*u,c.acc,{r:32*u}),T('Button text','Book a table',m+24*u,H-m-58*u,iw*.5-48*u,28*u,B,{fw:700,al:'center',fill:'#fff'})]}),
mkF('product','Product launch','Commercial',P('#EEF1F4','#0F172A','#2448C8','#CBD5E1'),
 {purpose:'Announce a product with one benefit, one image and one date.',audience:'Software, devices, consumer products.',hierarchy:'Product name, benefit line, date and call to action.',grid:'Centre axis, product large, text beneath; lots of air.',pairing:'Clean sans in two weights.',palette:'Neutral ground, one brand colour.',image:'Product on a plain or softly lit ground; or a screen mock-up.',composition:'Product centred, headline below, date as a pill.',print:'Digital first; export at 2× for social.',mistakes:'Several benefits at once; busy backgrounds; tiny date.',alternatives:'Corporate or Photo-led.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  R('Pedestal',W*.2,H*.18,W*.6,H*.4,c.alt,{r:30*u}),E('Product',W*.3,H*.22,W*.4,W*.4,c.acc),
  T('Name','Lumo One',m,H*.62,iw,Math.min(130*u,iw/5),IN,{fw:800,ls:-3*u,al:'center',fill:c.ink}),
  T('Benefit','A lamp that follows the day.',m,H*.76,iw,34*u,IN,{fw:400,al:'center',fill:c.ink}),
  R('Date pill',W/2-170*u,H*.85,340*u,60*u,c.ink,{r:30*u}),T('Date','Launching 3 March',W/2-170*u,H*.85+16*u,340*u,26*u,IN,{fw:600,al:'center',fill:'#fff'})]}),
mkF('corporate','Corporate','Commercial',P('#FFFFFF','#14213D','#0F7B6C','#E8EEF3'),
 {purpose:'Communicate a message or announcement with credibility.',audience:'Internal communications, conferences, annual reports.',hierarchy:'Heading, supporting line, key figures, logo area.',grid:'Two-column grid with a logo strip at the base.',pairing:'Humanist sans.',palette:'White, navy, a calm teal; tints for panels.',image:'People at work, natural; or simple data shapes.',composition:'Heading top left, image block right, figures in a row.',print:'Keep logo clear space; check brand rules for colours.',mistakes:'Stock-photo handshake clichés; dense bullet lists.',alternatives:'Infographic or Swiss.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  R('Colour band',0,0,W,18*u,c.acc),
  T('Heading','Annual\nreview 2027',m,m+30*u,iw*.7,Math.min(110*u,iw*.7/5),'work-sans',{fw:800,lh:1,fill:c.ink}),
  I('Image',m,H*.4,iw,H*.26,{fill:c.alt}),
  T('Figure 1','12k\nmembers',m,H*.72,iw*.35,Math.min(54*u,iw*.3/4.5),'work-sans',{fw:800,lh:1,fill:c.acc}),
  T('Figure 2','48\ncities',m+iw*.42,H*.72,iw*.35,Math.min(54*u,iw*.3/4.5),'work-sans',{fw:800,lh:1,fill:c.acc}),
  T('Logo area','Your logo here',m,H-m-30*u,iw,22*u,IN,{fw:500,fill:c.ink})]}),
mkF('infographic','Infographic','Commercial',P('#FAF7F0','#1E2A32','#E4572E','#3C91E6'),
 {purpose:'Turn a few numbers into a picture that can be understood in ten seconds.',audience:'Reports, explainers, social posts, classrooms.',hierarchy:'Title, big number, comparison bars, source.',grid:'Simple rows; labels left, bars right; source at the foot.',pairing:'Sans for labels, tabular figures for numbers.',palette:'One highlight colour and neutrals; colour carries meaning.',image:'Charts are the image; keep ink low.',composition:'One hero number, then three bars compared to a baseline.',print:'Always cite the source; check colour-blind safety.',mistakes:'3D charts; truncated axes; too many colours.',alternatives:'Corporate or Swiss.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;const rows=[['Walk',.82,c.acc],['Cycle',.55,c.alt],['Bus',.38,c.alt],['Car',.21,c.alt]] as [string,number,string][];return[
  T('Title','How we got to work',m,m,iw,Math.min(80*u,iw/9),'work-sans',{fw:800,fill:c.ink}),
  T('Hero number','82%',m,H*.16,iw,Math.min(260*u,iw/2.2),'work-sans',{fw:800,lh:.9,fill:c.acc}),
  T('Hero label','of people lived within a 20 minute walk',m,H*.16+Math.min(260*u,iw/2.2)+10*u,iw*.7,30*u,B,{fw:500,fill:c.ink}),
  ...rows.flatMap(([l,v,f],i)=>[T('Label '+l,l,m,H*.6+i*70*u,140*u,26*u,B,{fw:600,fill:c.ink}),R('Bar '+l,m+150*u,H*.6+i*70*u,(iw-150*u)*v,40*u,f)]),
  T('Source','Source: city survey, 2026 (sample data)',m,H-m-22*u,iw,18*u,M,{fw:400,fill:c.ink})]}),
mkF('indian','Indian heritage-inspired','Culture',P('#F4E7CF','#2B1B17','#B3261E','#E8A317'),
 {purpose:'Draw on geometric and textile traditions (rangoli-like grids, block-print rhythms) without copying any specific work.',audience:'Festivals, craft fairs, cultural programmes, hospitality.',hierarchy:'Border motif, title, details.',grid:'Centre axis with a repeating border; symmetrical motifs.',pairing:'A warm serif for the title; a humanist sans for details. Devanagari or other scripts need a matching font.',palette:'Turmeric, vermilion, indigo, cream.',image:'Original geometric motifs built from circles, diamonds and dots; credit any traditional source you study.',composition:'Framed border of repeated diamonds, central medallion, title in tiers.',print:'Check that script text is set with a font that supports it and test shaping.',mistakes:'Using sacred symbols decoratively; copying a specific textile; mixing unrelated regions.',alternatives:'Geometric or Vintage.'},
 (W,H,c)=>{const{u,m}=c;const n=9;const s=(W-2*m)/n;const objs:O[]=[R('Frame',m*.6,m*.6,W-m*1.2,H-m*1.2,'none',{stroke:c.ink,sw:4*u})];
  for(let i=0;i<n;i++){objs.push(R('Diamond top '+(i+1),m+i*s+s*.25,m+6*u,s*.5,s*.5,i%2?c.acc:c.alt,{rot:45}),R('Diamond base '+(i+1),m+i*s+s*.25,H-m-s*.5-6*u,s*.5,s*.5,i%2?c.alt:c.acc,{rot:45}))}
  objs.push(E('Medallion',W*.25,H*.24,W*.5,W*.5,c.acc),E('Medallion ring',W*.29,H*.24+W*.04,W*.42,W*.42,'none',{stroke:c.bg,sw:6*u}),E('Medallion core',W*.4,H*.24+W*.15,W*.2,W*.2,c.alt),
   T('Title','Rang\nMela',m,H*.66,W-2*m,Math.min(130*u,(W-2*m)/5),D,{fw:400,lh:.95,al:'center',fill:c.ink}),T('Details','Craft fair · 4–6 November · Old Mill',m,H*.88-20*u,W-2*m,26*u,B,{fw:500,al:'center',fill:c.ink}));return objs}),
mkF('photo','Photo-led','Editorial',P('#111111','#FFFFFF','#FFD23F','#333333'),
 {purpose:'Let one photograph carry the poster; type is a quiet frame.',audience:'Photography shows, travel, brands with strong imagery.',hierarchy:'Image, short title, small credit and details.',grid:'Full-bleed image with text in a calm area.',pairing:'One sans, medium and light.',palette:'Taken from the photograph; add white or black type.',image:'High-resolution, with a clear area of low detail for text.',composition:'Image full bleed; title bottom left; thin rule above details.',print:'Use 300 dpi at final size and a 3–5 mm bleed.',mistakes:'Text over the busiest part; low-resolution image; weak contrast.',alternatives:'Editorial or Product launch.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  I('Photo',0,0,W,H,{fill:c.alt}),R('Shade',0,H*.55,W,H*.45,'#000000',{op:.45}),
  T('Title','Light on\nthe river',m,H*.64,iw,Math.min(120*u,iw/6),IN,{fw:800,lh:.95,ls:-3*u,fill:c.ink}),
  R('Rule',m,H-m-70*u,iw,2*u,c.acc),T('Details','Photographs by R. Sen · Open 10–6 · Free',m,H-m-48*u,iw,22*u,IN,{fw:400,fill:c.ink})]}),
mkF('collage','Maximal collage','Expressive',P('#FFF1D6','#1A1A1A','#FF4F8B','#2DB7A3'),
 {purpose:'Layer cut-out shapes, textures and type for a loud, playful poster.',audience:'Youth culture, festivals, fashion, zines.',hierarchy:'Main title wins by size; everything else supports it.',grid:'No grid, but align a few key edges; keep a clear title area.',pairing:'Two display faces at most, plus a mono.',palette:'Four to five saturated colours with black.',image:'Cut-outs with white borders, torn paper, stickers (use your own or licensed).',composition:'Overlapping layers, one big title, rotated stickers.',print:'Check overlap order and keep key text on top.',mistakes:'No focal point; text unreadable over patterns; unlicensed imagery.',alternatives:'Event or Risograph.'},
 (W,H,c)=>{const{u,m}=c;return[
  R('Paper 1',m,H*.1,W*.6,H*.4,c.acc,{rot:-6}),E('Dot',W*.55,H*.3,W*.35,W*.35,c.alt,{rot:0}),R('Paper 2',W*.4,H*.5,W*.5,H*.3,'#FFFFFF',{rot:5,stroke:c.ink,sw:4*u}),
  T('Title','MAKE\nNOISE',m,H*.14,W-2*m,Math.min(220*u,(W-2*m)/3),SY,{fw:800,lh:.88,rot:-4,fill:c.ink}),
  T('Sticker','FREE\nENTRY',W*.62,H*.54,W*.25,Math.min(54*u,W*.25/3),AB,{fw:400,lh:.95,rot:5,al:'center',fill:c.acc}),
  T('Detail','Block party · 5 pm · Main square',m,H-m-30*u,W-2*m,26*u,SM,{fw:700,fill:c.ink})]})
,
mkF('fashion','Fashion','Commercial',P('#EFE9E1','#111111','#C8102E','#D9D0C4'),
 {purpose:'Present a collection with attitude: huge crop, tiny tracked type, one hot accent.',audience:'Labels, lookbooks, campaigns, pop-ups.',hierarchy:'Brand name, season, one line, stockist details.',grid:'Asymmetric two-column; image bleeds off one edge; text hugs the other.',pairing:'High-contrast serif (Bodoni Moda) with tracked small grotesque.',palette:'Neutral ground, black, one saturated accent used once.',image:'Full-length or cropped body, strong light, space beside the figure.',composition:'Tall image block on the right, vertical brand name on the left, accent bar at the foot.',print:'Use a matte stock; keep the image at 300 dpi and extend it into the bleed.',mistakes:'Text over the face; several accents; busy backgrounds.',alternatives:'Luxury minimal or Editorial.'},
 (W,H,c)=>{const{u,m}=c;return[
  I('Model photo',W*.36,0,W*.64,H*.82,{fill:c.alt}),R('Accent bar',W*.36,H*.82,W*.64,22*u,c.acc),
  T('Brand','MAISON\nVALE',m,m,W*.3,Math.min(64*u,W*.3/3.6),BO,{fw:700,lh:.98,fill:c.ink}),
  T('Season','AUTUMN\nWINTER\n2027',m,H*.5,W*.28,22*u,B,{fw:600,ls:5*u,lh:1.6,fill:c.ink}),
  T('Stockists','Mumbai · Paris · Tokyo',m,H-m-26*u,W-2*m,22*u,B,{fw:500,ls:3*u,fill:c.ink})]}),
mkF('architecture','Architecture','Culture',P('#ECEAE4','#1C1C1A','#E0572A','#B8B4AA'),
 {purpose:'Show a building or practice through drawing-like geometry and measured type.',audience:'Practices, lectures, exhibitions, competitions.',hierarchy:'Project name, a line-drawn plan or elevation, a data table of facts.',grid:'Fine hairline grid with dimension-like ticks; text in a narrow table.',pairing:'A neutral grotesque plus a monospace for figures.',palette:'Paper grey, ink, one orange-red marker colour.',image:'Plans, sections and axonometrics drawn as lines; or a single model photograph.',composition:'Plan drawing dominates, a small data column and a title beneath.',print:'Hairlines need at least 0.25 pt; check they survive printing.',mistakes:'Decorative lines that mean nothing; tiny unreadable data; too many drawings.',alternatives:'Swiss modernist or Exhibition.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;const objs:O[]=[T('Project','Library\nat the river',m,m,iw,Math.min(100*u,iw/7),G,{fw:700,lh:.98,fill:c.ink})];
  const x0=m,y0=H*.3,pw=iw,ph=H*.38;objs.push(R('Plan outline',x0,y0,pw,ph,'none',{stroke:c.ink,sw:3*u}),R('Plan room 1',x0+pw*.05,y0+ph*.08,pw*.4,ph*.55,'none',{stroke:c.ink,sw:2*u}),R('Plan room 2',x0+pw*.5,y0+ph*.08,pw*.45,ph*.3,'none',{stroke:c.ink,sw:2*u}),R('Plan room 3',x0+pw*.5,y0+ph*.45,pw*.2,ph*.47,c.acc,{op:.9}),R('Plan wall',x0+pw*.05,y0+ph*.7,pw*.4,2*u,c.ink));
  for(let i=0;i<=10;i++)objs.push(R('Tick '+i,x0+pw*i/10,y0+ph+12*u,1.5*u,(i%5?10:20)*u,c.ink));
  objs.push(T('Data','Area 4,200 m²\nStructure timber + concrete\nCompletion 2026',m,H*.78,iw*.6,22*u,M,{fw:500,lh:1.5,fill:c.ink}),T('Label','PLAN · 1:200',m,y0-30*u,iw,18*u,M,{fw:500,fill:c.acc}));return objs}),
mkF('illustrated','Illustrated','Craft',P('#FBF1DC','#23305A','#F26B4F','#46B5A4'),
 {purpose:'Use simple hand-made-looking shapes as the picture, with friendly type.',audience:'Children’s events, cafés, community programmes, educational posters.',hierarchy:'Illustration, title, short line, details.',grid:'Loose: illustration centred in the upper two thirds; text below on a left edge.',pairing:'Rounded display face (Bricolage, Syne) with a soft sans.',palette:'Four flat colours with one dark navy for text and outlines.',image:'Your own drawings or shapes; flat colour, thick outlines. Use licensed or original artwork only.',composition:'A single scene built from circles, arcs and blocks with an outline.',print:'Flat colours reproduce well on any stock.',mistakes:'Gradients and shadows that fight the flat style; tiny text over art.',alternatives:'Risograph or Maximal collage.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;return[
  E('Sun',W*.58,H*.08,W*.26,W*.26,c.acc,{stroke:c.ink,sw:5*u}),R('Hill',-10*u,H*.42,W+20*u,H*.18,c.alt,{r:H*.09,stroke:c.ink,sw:5*u}),
  R('House',W*.18,H*.3,W*.24,W*.2,'#FFFFFF',{stroke:c.ink,sw:5*u}),R('Roof',W*.15,H*.25,W*.3,W*.08,c.acc,{stroke:c.ink,sw:5*u}),E('Tree',W*.6,H*.3,W*.2,W*.2,c.alt,{stroke:c.ink,sw:5*u}),
  T('Title','Garden\nday',m,H*.64,iw,Math.min(150*u,iw/4),BR,{fw:800,lh:.92,fill:c.ink}),
  T('Detail','Saturday 10 am · Bring a plant to swap',m,H-m-30*u,iw,26*u,B,{fw:600,fill:c.ink})]}),
mkF('motion','Motion poster (still frame)','Expressive',P('#0B0B0F','#F4F1EA','#3DF2B0','#6B5CFF'),
 {purpose:'Design the key frame of a poster that would move: repeated forms imply speed.',audience:'Digital screens, social, festivals, launch teasers.',hierarchy:'Main word, motion trail, small details; one clear end state.',grid:'Horizontal motion axis; trails repeat at fixed steps.',pairing:'Wide extended sans for the word; mono for timing details.',palette:'Dark ground, one neon colour, one cool colour.',image:'Repeated or offset copies of a shape or word suggest movement.',composition:'A word with three echo copies stepping left, a ball and trail crossing it.',print:'This tool makes still frames only; animate in a video tool, and keep the end frame readable if it is exported as a still.',mistakes:'No resting frame; motion that hides the message; low contrast trails.',alternatives:'Typographic or Event.'},
 (W,H,c)=>{const{u,m}=c;const iw=W-2*m;const fs=Math.min(190*u,iw/4.2);return[
  T('Echo 3','SPEED',m-60*u,H*.3,iw,fs,UN,{fw:900,fill:c.alt,op:.25}),T('Echo 2','SPEED',m-40*u,H*.3,iw,fs,UN,{fw:900,fill:c.alt,op:.45}),T('Echo 1','SPEED',m-20*u,H*.3,iw,fs,UN,{fw:900,fill:c.alt,op:.7}),
  T('Word','SPEED',m,H*.3,iw,fs,UN,{fw:900,fill:c.ink}),
  E('Ball',W*.68,H*.58,W*.16,W*.16,c.acc),E('Trail 1',W*.56,H*.61,W*.1,W*.1,c.acc,{op:.6}),E('Trail 2',W*.46,H*.635,W*.06,W*.06,c.acc,{op:.35}),
  T('Timing','00:03 · LAUNCH TEASER',m,H-m-30*u,iw,24*u,SM,{fw:700,fill:c.acc})]}),
mkF('international','International Typographic Style','Modernist',P('#FFFFFF','#0A0A0A','#0A5BD3','#E6E6E6'),
 {purpose:'Objective, grid-driven communication: flush-left sans type, strong scale contrast, photographs or abstract forms.',audience:'Institutions, museums, concerts, conferences, anyone who needs clarity.',hierarchy:'Large title, medium subtitle, small set of facts; three clear sizes.',grid:'Modular grid (here 6 columns by 8 rows); everything aligns to module edges; asymmetry is deliberate.',pairing:'One neo-grotesque family; use size and weight only.',palette:'White, black and one primary colour.',image:'Objective photographs or simple abstract forms aligned to the grid.',composition:'Title spans four columns at the top; a large circle sits on the grid; facts in the lower right.',print:'Works in one or two colours for economical printing.',mistakes:'Centred text; decorative flourishes; breaking the grid without reason.',alternatives:'Swiss modernist (very close; this entry leans on modules and rows) or Geometric.'},
 (W,H,c)=>{const{u,m}=c;const cw=(W-2*m)/6,rh=(H-2*m)/8;return[
  T('Title','Music\nof the\nspheres',m,m,cw*5,Math.min(150*u,cw*5/4.6),IN,{fw:800,lh:.92,ls:-4*u,fill:c.ink}),
  E('Circle',m+cw*2.6,m+rh*3,cw*3.4,cw*3.4,c.acc),R('Module bar',m,m+rh*3.2,cw,rh*.5,c.ink),
  T('Subtitle','A concert series',m,m+rh*4.2,cw*1.8,Math.min(30*u,cw*.28),IN,{fw:600,lh:1.15,fill:c.ink}),
  T('Facts','Thu 14 Nov\n19:30\nTown Hall',m+cw*4,H-m-rh*1.1,cw*2,24*u,IN,{fw:400,lh:1.35,fill:c.ink})]})
];
export const FAMILY_GROUPS=['Modernist','Expressive','Editorial','Culture','Commercial','Craft'] as const;
export function buildFamily(f:Fam,W:number,H:number,filled:boolean):Page[]{
 const u=Math.min(W,H)/1080;const m=Math.round(W*.07);const objs=f.build(W,H,{...f.pal,u,m});
 if(filled)return[mkPage({c1:f.pal.bg},objs)];
 const blank=objs.map(o=>o.k==='text'?{...o,t:`[${o.name}]`,fill:'#6B665C',up:false}:o.k==='image'?{...o,fill:'#D8D2C6'}:o.k==='rect'||o.k==='ellipse'?{...o,fill:o.fill==='none'?'none':'#D8D2C6',stroke:o.stroke==='none'?'none':'#9A948A',op:.9}:o);
 return[mkPage({c1:'#F6F3EC'},blank)]}
