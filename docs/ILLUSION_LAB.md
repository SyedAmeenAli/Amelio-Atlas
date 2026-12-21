# Optical-illusion lab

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
