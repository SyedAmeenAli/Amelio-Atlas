f='C:/amelio_atlas/src/pages/ClientMode.tsx'
s=open(f,encoding='utf8').read()
a=s.index(" // build screenshots");b=s.index(" useEffect(()=>{slideCssFull")
new=''' // build screenshots and measurements for chosen items one at a time, cached
 const busyRef=useRef(false);const[tick,setTick]=useState(0);
 useEffect(()=>{if(busyRef.current)return;
  const need=deck.entries.find(e=>{const p=packs[e.key];return !p||!p.shots.filled||(e.compare&&!p.shots.blank)||(deck.appendix&&e.tech&&!p.meas)});
  if(!need){setBusy('');return}
  const src=byKey(need.key);if(!src)return;busyRef.current=true;setBusy('Preparing '+need.title+'…');
  (async()=>{try{const p:Pack={src,shots:{...(packs[need.key]?.shots||{})},meas:packs[need.key]?.meas};if(!p.shots.filled)p.shots.filled=await shot(src,'filled');if(need.compare&&!p.shots.blank)p.shots.blank=await shot(src,'blank');if(deck.appendix&&need.tech&&!p.meas)p.meas=await measure(src);setPacks(o=>({...o,[need.key]:p}))}catch(err:any){setMsg('Could not prepare '+need.title+': '+err.message);setPacks(o=>({...o,[need.key]:{src,shots:{filled:{url:'',w:1,h:1}}}}))}
   busyRef.current=false;setTick(t=>t+1)})()},[deck.entries.map(e=>e.key+e.compare+e.tech).join(),deck.appendix,packs,tick]);
'''
s=s[:a]+new+s[b:]
open(f,'w',encoding='utf8').write(s)
