def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
a="| 4 | Effects lab | Partially implemented (not re-checked) | 114 demos, filters, details, compare, presets | New taxonomy items (nav/footers/loaders/3D orb/materials), code view, implementation/performance filters |"
assert s.count(a)==1
s=s.replace(a,"| 4 | Effects lab | Prototype (expanded 19 Dec 2026) | 165 demos (114 original + 51 new), filters, details, compare, presets | More taxonomy (shared-element page, more transitions/materials), WebGL 3D, audio-reactive mic path untested, Venom button (no verified reference), responsive variants of nav/footers, lesson cross-links |")
s+="""
### Phase 4 effects (19 Dec 2026)
51 new original demos in `src/pages/effectsP4.tsx`, added to the 114 that were kept untouched: Cards 6 (card-expands-into-detail with shared-box continuity, hover image, 3D tilt, 3D repulsion field with falloff and spring return, drag-to-dismiss, stacked cards); Navigation 8 (floating pill, tabs with travelling underline, magnifying dock, expanding sidebar, push-over drawer, mega menu, collapsing large title, bottom search); Footers 4 (reveal, oversized wordmark, hairline, staircase); Loaders 6 (skeleton + shimmer, logo stroke-draw, progress typography, curtain, waveform, hairline); Hairlines 6 (draw, split, reveal, moving rule, directional underline, separator); Materials 9 (animated gradient with palette/angle/cycle controls, frosted glass, optical lens glass, gooey liquid, film grain, halftone, duotone, chromatic dispersion, iridescent foil); 3D and generative 4 (original spectral orb with Idle/Hover/Demo signal/microphone, particle sphere repulsion, flow field, wave mesh; all Canvas 2D); Transitions +3 (theme circle reveal, zoom-through, cube turn); Text +5 (rolling letters, text mask, blur to sharp, kinetic wave, line-draw type).
The Effects page now builds its group chips from the data, uses a wider card grid, gives tall demos a bigger stage, and metadata rules know the new groups (Card, Navigation, Footer, Loading, Section/divider, Background/material, Canvas 2D, 3D / WebGL).
Tested in the embedded browser with scripted events: page renders 165 cards with no console errors; card expand opened to the full container and Esc closed it; delete-key dismiss; stack reorder; pill indicator moved; sidebar pin widened; drawer and mega menu opened; theme reveal swapped to Night; skeleton resolved to content; canvas demos paint and animate (checked by pixel hashes), repulsion reacted to a pointer and returned; orb modes switched; with Reduced motion on no CSS infinite animation remained and the flow field froze.
Not verified: the microphone path (needs a real permission prompt and sound, deliberately not triggered), real-device touch, real requestAnimationFrame cadence (the pane has none, loops use a timer fallback), other browsers, and frame-rate on phones.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Effects lab Phase 4: 3D and generative demos are Canvas 2D, not WebGL. The spectral orb microphone mode is untested; it only asks for permission when you press its button. No Venom button (no verified reference). Lens, dock, tilt and repulsion respond to pointer movement; on touch, repulsion works on drag, the others stay at rest. Hover-only demos are tagged as such. Navigation/footer demos have no separate responsive variants yet.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Design lessons (12, with live demos)'"
assert s.count(a)==1
s=s.replace(a,"  ['Effects lab (165 demos: cards, navigation, footers, loaders, hairlines, materials, Canvas 2D 3D)','Prototype','Orb microphone mode untested; Canvas 2D not WebGL; no responsive variants or Venom button'],\n"+a)
wr(p,s)
