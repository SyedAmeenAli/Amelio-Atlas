# UX simplification plan (status)
| Area | Done | Next |
|---|---|---|
| Navigation | Grouped Atlas / Learn / Discover / Create / Projects with icons and labels; Discover gallery added | Collapsible rail; mobile bottom bar; breadcrumbs |
| Search | Live grouped results, type filters, recent and popular, retry, effects/tools/references indexed | Palettes, patterns, boards and projects in the index; virtualised long lists |
| Discover | Infinite masonry/grid/list gallery, filters, boards, open-in-tool | Colour, style and industry filters; related lessons; open-licence API key |
| Theme | Light/Dark/Auto with reveal, no flash | Per-tool accent variants (not needed yet) |
| Logo lab | Pen, edit points, booleans, align and distribute, group | Start screen with concept directions; Simple/Advanced split; offset path, pencil, text to outlines |
| Image studio | Brush, eraser, restore, layer show/hide | Start screen; crop and resize tools; Simple/Advanced split; blend modes, selections |
| All other tools | unchanged | First-use start screens, Simple/Advanced modes, plain-language hints on every technical control |
Rule followed: no existing function removed; the 114 effects are untouched.

**Start screens (done):** Logo, Image, Poster & social, UI/UX, Website, Shape each open on a screen with one sentence, a main Start button, Upload (Image) or Open saved project when one exists, 3–8 examples, and a five-step How this works. A “← Start screen” button inside the tool returns to it after a confirmation. Not covered: Colour lab, Typography, Illusion lab, Client mode, Effects. Example tiles are coloured cards with initials, not real previews.

**Simple / Advanced (done, first version):** a Simple | Advanced switch sits on each start screen and at the top of each of the six tools. Simple is the default and hides panels marked as advanced; the switch says exactly what Simple hides. The choice is remembered per tool (`atlas.mode.<tool>`). Hidden: Logo (Align and group, Combine shapes, Layers, guides, clear space, variant checks), Image (Layers, Texture & print), Poster (Layers list), UI (Annotations, Contrast check, Outline), Website (Checks), Shape (text-to-grid, flip/rotate/invert). Limit: hiding is whole-panel; essential tools, the pen, the eraser and export stay visible; individual technical fields inside kept panels are not split yet. Colour, Typography, Effects, Illusion and Client mode have no modes.
