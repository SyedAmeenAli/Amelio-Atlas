p='src/lib/posterFamilies.ts';s=open(p,encoding='utf8').read()
a="];\nexport const FAMILY_GROUPS"
assert s.count(a)==1
new=r""",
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
  E('Circle',m+cw*2,m+rh*3.2,cw*4,cw*4,c.acc),R('Module bar',m,m+rh*3.2,cw,rh*.5,c.ink),
  T('Subtitle','A concert series',m,m+rh*4.2,cw*1.8,Math.min(30*u,cw*.28),IN,{fw:600,lh:1.15,fill:c.ink}),
  T('Facts','Thu 14 Nov\n19:30\nTown Hall',m+cw*4,H-m-rh*1.1,cw*2,24*u,IN,{fw:400,lh:1.35,fill:c.ink})]})
"""
s=s.replace(a,new+a)
s=s.replace("group:'Modernist'|'Expressive'","group:'Modernist'|'Expressive'")
open(p,'w',encoding='utf8').write(s)
