R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('src/pages/Status.tsx',lambda s:s.replace("['UI/UX builder, website builder','Not started','Only the hero calculator and the book’s template pages exist'],",
"['UI / UX builder (screens, components, review views, export)','Prototype','35 components, 11 screen templates, 8 device presets, light/dark theme, annotated / measure / contrast / responsive views, empty vs populated data. HTML, CSS, tokens, PNG and PDF exports checked as valid files. Blocks stack in a flow layout: no free drag, resize, align or distribute. Missing: date picker, drawer, popover, tooltip, mega menu, dropdown menu. Contrast check is approximate. Not tested on touch, other browsers or with a screen reader'],\n['Website builder','Not started','The UI builder can compose landing-page screens, but there is no multi-page site builder'],"))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.replace("| A–Z index, UI/UX builder, website builder, AI features | Not started | |",
"| UI / UX builder | Prototype | 35 components, 11 screens, review views, HTML/CSS/tokens/PNG/PDF export. See docs/UI_BUILDER.md |\n| A–Z index, website builder, AI features | Not started | |"))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("Done: poster/social studio (prototype). Next (in order): A–Z index page; UI/UX","Done: poster/social studio and UI/UX builder (prototypes). Next (in order): A–Z index page; website builder; UI/UX"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("Not built yet: A–Z index page, UI/UX builder, website builder, optical-illusion lab. Poster & social studio is a prototype at /poster.","Not built yet: A–Z index page, website builder, optical-illusion lab. Poster & social studio (/poster) and UI / UX builder (/uibuilder) are prototypes."))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## UI / UX builder
- Layout is a vertical stack of blocks, not a free canvas. There is no drag-to-move, resize handles, align or distribute; reorder with Move up/down. Responsive behaviour comes from CSS media queries, not per-breakpoint editing.
- Not built: date picker, drawer, popover, tooltip, mega menu, dropdown menu. Modal is a static visual, with no focus trap.
- Component states can be forced per block (hover, focus, error and so on); where a state does not apply it is not offered.
- Contrast view is approximate: text over images or gradients, SVG text and disabled controls are skipped; backgrounds above 50% opacity count as opaque.
- Safe-area values and device sizes are common starting points, not official specifications. Touch-target thresholds (44 px, 24 px) are recommendations and the WCAG 2.2 AA minimum respectively.
- PNG and PDF are made by drawing the HTML in an SVG foreignObject: very large pages are scaled down to canvas limits, and the PDF is a flattened image. The HTML export is the real deliverable. Its only script switches tabs and segmented controls.
- Sample copy, products and figures are placeholders. Image areas are labelled placeholders; no photos are included.
- Not tested on touch devices, Safari, Firefox or with a screen reader.
""")
open(R+'docs/UI_BUILDER.md','w',encoding='utf8').write("""# UI / UX builder

Route: `/uibuilder`. Source: `src/lib/uiKit.ts` (components, CSS, themes), `src/lib/uiTemplates.ts` (screens), `src/pages/UIBuilder.tsx`.

## How it works
Each component is a function that returns well-formed XHTML. One string is used three ways: previewed in a sandboxed iframe (so media queries respond to the chosen device width), exported as a standalone HTML file, and drawn to PNG/PDF through an SVG foreignObject. State classes (`is-hover`, `is-focus`, `is-error` and so on) are real CSS, so forced states match the live ones.

## Components (35)
Navigation: nav bar, sidebar, bottom tab bar, breadcrumbs, pagination, tabs. Sections: hero, footer. Content: heading, paragraph, card, product grid, profile header. Data: list, data table, KPI cards, chart (bar, line). Controls: button, icon button, segmented control. Forms: text input, search, select, checkbox, radio group, toggle, upload, form. Feedback: modal, alert, toast, progress, stepper, empty state, skeleton.

## Review views
Clean, Annotated (what / why / accessibility notes per block), Measure (block size, padding, control sizes against 44 / 24 px), Contrast (WCAG AA text check), Responsive (phone, tablet, desktop side by side), plus Empty vs Populated data.

## Tests run
All 11 screens opened in every view and exported to PNG with no errors. HTML, CSS, tokens, PNG (1440 wide) and PDF exports of the Landing screen were opened in Python (balanced tags, embedded fonts, valid image and PDF). The contrast view found two real failures in the first build (muted text on the accent band) and the heading check found two h1 elements on the Landing screen; both are fixed.
""")
print('ok')
