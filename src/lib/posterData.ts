// Canvas presets. Social sizes carry the official page they came from and an honest status.
// "reported": the figure was read from the official page by a web search on 2026-12-19; the page itself was not opened in a browser.
// "conflict": official pages disagree with each other; the note says which value was chosen.
// "standard": conventional paper size, not a platform spec.
export type Status='reported'|'conflict'|'standard'|'custom';
export type Preset={id:string;group:string;name:string;w:number;h:number;mm?:[number,number];status:Status;note:string;src?:string;safe?:{top:number;bottom:number;label:string}};
const MM=96/25.4;const mm=(a:number,b:number):[number,number]=>[a,b];
const paper=(id:string,name:string,w:number,h:number):Preset=>({id,group:'Print',name:`${name} (${w}×${h} mm)`,w:Math.round(w*MM),h:Math.round(h*MM),mm:mm(w,h),status:'standard',note:'Standard paper size. Canvas is drawn at 96 dpi; export picks the dpi. No bleed, crop marks or CMYK: exports are RGB.'});
const inch=(id:string,name:string,w:number,h:number):Preset=>({id,group:'Print',name:`${name} (${w}×${h} in)`,w:Math.round(w*96),h:Math.round(h*96),mm:mm(w*25.4,h*25.4),status:'standard',note:'Common US print size. Canvas is drawn at 96 dpi; export picks the dpi. No bleed, crop marks or CMYK: exports are RGB.'});
export const PRESETS:Preset[]=[
{id:'ig-45',group:'Instagram',name:'Feed portrait 4:5',w:1080,h:1350,status:'conflict',src:'https://help.instagram.com/1631821640426723',note:'Instagram Help: photos at least 1080 px wide keep full resolution; supported feed ratios run from 1.91:1 to 4:5. One Instagram page gives 3:4 as the tall limit, another 4:5, so 4:5 is used because both allow it.'},
{id:'ig-11',group:'Instagram',name:'Feed square 1:1',w:1080,h:1080,status:'reported',src:'https://help.instagram.com/1631821640426723',note:'Inside the supported 1.91:1 to 4:5 range, 1080 px wide.'},
{id:'ig-191',group:'Instagram',name:'Feed landscape 1.91:1',w:1080,h:566,status:'reported',src:'https://help.instagram.com/1631821640426723',note:'The widest supported ratio; 566 px is 1080 ÷ 1.91 rounded.'},
{id:'ig-story',group:'Instagram',name:'Story / Reel frame 9:16',w:1080,h:1920,status:'reported',src:'https://www.facebook.com/business/help/2222978001316177',safe:{top:.14,bottom:.20,label:'Meta guidance for carousel Stories ads: keep about 14% (250 px) at the top and 20% (340 px) at the bottom clear of text and logos. It is an ads guideline; applying it to organic Stories is an assumption.'},note:'Meta lists 1080×1920 as recommended and 600×1067 as the minimum for Stories ads. Reels accept 9:16 to 1.91:1 (Instagram Help, Reel size & aspect ratios).'},
{id:'fb-11',group:'Facebook',name:'Feed square 1:1',w:1080,h:1080,status:'reported',src:'https://www.facebook.com/business/ads-guide/update/image',note:'Meta ad guides: JPG or PNG up to 30 MB; 1080×1080 recommended as a floor. Meta also states a lower hard minimum of 600 px wide.'},
{id:'fb-45',group:'Facebook',name:'Feed portrait 4:5',w:1080,h:1350,status:'reported',src:'https://www.facebook.com/business/ads-guide/update/image',note:'Some Meta pages recommend 1440×1800 for 4:5; 1080×1350 meets the stated minimums. Raise the export scale to 1.333 for 1440×1800.'},
{id:'li-land',group:'LinkedIn',name:'Single image 1.91:1',w:1200,h:628,status:'conflict',src:'https://www.linkedin.com/help/lms/answer/a426534/single-image-ads-advertising-specifications?lang=en',note:'LinkedIn ad spec says 1200×628; other LinkedIn pages say 1200×627. Same 1.91:1 ratio. JPG/PNG/GIF up to 5 MB.'},
{id:'li-sq',group:'LinkedIn',name:'Single image 1:1',w:1200,h:1200,status:'reported',src:'https://www.linkedin.com/help/lms/answer/a426534/single-image-ads-advertising-specifications?lang=en',note:'Square option on the same LinkedIn page.'},
{id:'li-45',group:'LinkedIn',name:'Single image 4:5',w:720,h:900,status:'reported',src:'https://www.linkedin.com/help/lms/answer/a426534/single-image-ads-advertising-specifications?lang=en',note:'Vertical option on the same LinkedIn page.'},
{id:'x-11',group:'X',name:'Ad image 1:1',w:1080,h:1080,status:'reported',src:'https://help.x.com/en/business-and-advertising/creative-ad-specifications',note:'X Ads creative specs list several ratios. Older X pages gave 1200×1200; the current page was reported as 1080×1080.'},
{id:'x-169',group:'X',name:'Ad image 16:9',w:1920,h:1080,status:'reported',src:'https://help.x.com/en/business-and-advertising/creative-ad-specifications',note:'As reported from the current X Ads creative specs page.'},
{id:'x-45',group:'X',name:'Ad image 4:5',w:1440,h:1800,status:'reported',src:'https://help.x.com/en/business-and-advertising/creative-ad-specifications',note:'As reported from the current X Ads creative specs page.'},
{id:'pin',group:'Pinterest',name:'Standard Pin 2:3',w:1000,h:1500,status:'reported',src:'https://help.pinterest.com/en/article/review-pin-specs',note:'Pinterest recommends 2:3 at 1000×1500. Pins taller than 2:3 might be cut off in feeds. PNG or JPEG.'},
{id:'yt',group:'YouTube',name:'Video thumbnail 16:9',w:1280,h:720,status:'conflict',src:'https://support.google.com/youtube/answer/72431',note:'YouTube Help asks for 16:9, minimum width 640 px, JPG/GIF/PNG, and suggests 3840×2160. Google Ads specs give 1280×720 with a 2 MB cap (the mobile-upload limit), so 1280×720 is used here.'},
{id:'tt',group:'TikTok',name:'Vertical frame 9:16',w:1080,h:1920,status:'reported',src:'https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads',note:'This is a VIDEO ad spec: 9:16, minimum 540×960, 1080×1920 recommended. TikTok\'s safe zone changes with caption length and ad format, so none is drawn here. A static-image spec for TikTok was not verified.'},
{id:'web-hero',group:'Web',name:'Web hero banner (generic 16:5)',w:1920,h:600,status:'custom',note:'A generic wide banner. This is a common ratio, not an official platform specification. Check the size your site or ad network asks for.'},
{id:'web-wide',group:'Web',name:'Wide header (generic 3:1)',w:1500,h:500,status:'custom',note:'A generic 3:1 header. Not an official platform specification; change the size if your platform needs another.'},
paper('a6','A6',105,148),paper('a5','A5',148,210),paper('a4','A4',210,297),paper('a3','A3',297,420),paper('a2','A2',420,594),paper('a1','A1',594,841),
inch('letter','US Letter',8.5,11),inch('tabloid','Tabloid',11,17),inch('p1824','Poster 18×24',18,24),inch('p2436','Poster 24×36',24,36),
];
export const GROUPS=['Instagram','Facebook','LinkedIn','X','Pinterest','YouTube','TikTok','Web','Print'];
export const VERIFIED='2026-12-19';
export type FormatId='poster'|'social'|'carousel'|'story'|'flyer'|'banner'|'custom';
export const FORMATS:{id:FormatId;name:string;sub:string;def:string;presets:string[]}[]=[
{id:'poster',name:'Poster',sub:'Print ready (A3, A2, A1)',def:'a3',presets:['a3','a2','a1','a4','p1824','p2436']},
{id:'social',name:'Social Post',sub:'Instagram, Facebook, LinkedIn',def:'ig-45',presets:['ig-45','ig-11','ig-191','fb-45','fb-11','li-land','li-sq','li-45','x-11','x-45','x-169','pin']},
{id:'carousel',name:'Carousel',sub:'Multi-page stories and posts',def:'ig-45',presets:['ig-45','ig-11','li-45','li-sq','fb-45']},
{id:'story',name:'Story',sub:'Vertical (9:16)',def:'ig-story',presets:['ig-story','tt']},
{id:'flyer',name:'Flyer',sub:'Events, offers, announcements',def:'a5',presets:['a5','a4','a6','letter']},
{id:'banner',name:'Banner',sub:'Web and ad campaigns',def:'web-hero',presets:['web-hero','web-wide','li-land','x-169','yt']},
{id:'custom',name:'Custom Canvas',sub:'Any size in pixels',def:'custom',presets:[]}];
export const PALS:Record<string,{bg:string;ink:string;acc:string;alt:string}>={
'AMELIO ivory':{bg:'#F3EEE5',ink:'#191817',acc:'#B94E35',alt:'#E8DECF'},
'Swiss cobalt':{bg:'#E9F1F4',ink:'#182A4A',acc:'#2448C8',alt:'#B8D3E5'},
'Acid modernism':{bg:'#EDF3C3',ink:'#171816',acc:'#D8ED4E',alt:'#78C84B'},
'Digital lavender':{bg:'#EAE5F5',ink:'#202029',acc:'#6951AA',alt:'#C5B6E7'},
'Indian editorial':{bg:'#F3E9D9',ink:'#652B35',acc:'#C94732',alt:'#E7AE50'},
'Botanical':{bg:'#E8E3D5',ink:'#17493D',acc:'#C6A15A',alt:'#AFBAA0'},
'Mono archive':{bg:'#F7F4ED',ink:'#111111',acc:'#343434',alt:'#E1DDD5'},
'Sunset cinema':{bg:'#F2DAD5',ink:'#481B29',acc:'#D74B36',alt:'#DBBFA2'}};
