R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
ROW="['Optical-illusion lab','Prototype','13 original studies plus a motion aftereffect test, each with live controls, a reveal-the-principle overlay and a label (perceptual, geometric, physical or digital). Export to PNG, JPEG or SVG. Missing: forced-perspective scene, Escher-style spaces, lenticular, shadow and scale illusions, full-page book interludes. Effect strength not measured with viewers; not tested on touch or with a screen reader'],\n  "
rw('src/pages/Status.tsx',lambda s:s.replace("['Website builder (pages",ROW+"['Website builder (pages",1))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("poster/social studio, UI/UX builder and website builder (prototypes)","poster/social studio, UI/UX builder, website builder and optical-illusion lab (prototypes)").replace("; optical-illusion lab;",";"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("Not built yet: A–Z index page, optical-illusion lab. Poster","Not built yet: A–Z index page. Optical-illusion lab (/illusions), Poster").replace("and Website builder (/website) are prototypes","and Website builder (/website) are prototypes"))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Optical-illusion lab
- 13 studies. Not built from the spec: forced-perspective scene, Escher-like spaces, lenticular, shadow and scale illusions, negative-space illusions beyond the illusory triangle and Rubin vase.
- Effects are perceptual and vary between people, screens, brightness and viewing distance. Strengths were not tested with viewers; the principle notes describe accepted explanations and say where explanations are debated.
- Anamorphic type is a scale-transform simulation of the geometry, not a perspective render of a real floor or mirror.
- Motion aftereffect is the only study that shows continuous motion for long (8 to 30 s). It starts only on a click and has a caution. Kinetic squares and moiré motion start paused. Under reduced-motion settings the animated studies stay still; the aftereffect test remains available because the user starts it explicitly.
- Nothing flashes or strobes. Not tested with a screen reader beyond text labels on each figure.
""")
open(R+'docs/ILLUSION_LAB.md','w',encoding='utf8').write("""# Optical-illusion lab

Route: `/illusions`. Source: `src/lib/illusions.tsx` (studies, controls, principle text), `src/pages/IllusionLab.tsx`.

Each study has: live controls, Randomise and Reset, a reveal-the-principle overlay (drawn guides plus text), a label for what kind of effect it is, full-screen mode (Esc closes), and export (PNG 1600x1000, JPEG, SVG; the anamorphic study embeds its font).

| Study | Kind |
|---|---|
| Café wall | Perceptual |
| Moiré (lines or circles) | Physical interference, drawn digitally |
| Hermann grid | Perceptual |
| Mach bands | Perceptual |
| Same grey, two grounds | Perceptual |
| Müller-Lyer | Perceptual |
| Ebbinghaus circles | Perceptual |
| Ponzo (forced perspective) | Perceptual + geometry |
| Penrose triangle | Geometric construction |
| Rubin vase | Perceptual |
| Illusory triangle (Kanizsa style) | Perceptual |
| Anamorphic type | Digital simulation of a physical technique |
| Kinetic squares | Digital pattern |
| Motion aftereffect | Perceptual (with caution) |

All are original constructions, not copies of existing artwork. Safety: nothing flashes; animated studies start paused; reduced-motion settings keep them still; the motion aftereffect needs an explicit start and shows a caution.

Tests: all 14 studies rendered and revealed without errors; controls, randomise, reset, full screen and Esc; kinetic squares and the aftereffect timing and stop logic (checked with a timer, because the test browser pane did not deliver animation frames); PNG, JPEG and SVG exports opened and measured in Python.
""")
