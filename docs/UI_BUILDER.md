# UI / UX builder

Route: `/uibuilder`. Source: `src/lib/uiKit.ts` (components, CSS, themes), `src/lib/uiTemplates.ts` (screens), `src/pages/UIBuilder.tsx`.

## How it works
Each component is a function that returns well-formed XHTML. One string is used three ways: previewed in a sandboxed iframe (so media queries respond to the chosen device width), exported as a standalone HTML file, and drawn to PNG/PDF through an SVG foreignObject. State classes (`is-hover`, `is-focus`, `is-error` and so on) are real CSS, so forced states match the live ones.

## Components (35)
Navigation: nav bar, sidebar, bottom tab bar, breadcrumbs, pagination, tabs. Sections: hero, footer. Content: heading, paragraph, card, product grid, profile header. Data: list, data table, KPI cards, chart (bar, line). Controls: button, icon button, segmented control. Forms: text input, search, select, checkbox, radio group, toggle, upload, form. Feedback: modal, alert, toast, progress, stepper, empty state, skeleton.

## Review views
Clean, Annotated (what / why / accessibility notes per block), Measure (block size, padding, control sizes against 44 / 24 px), Contrast (WCAG AA text check), Responsive (phone, tablet, desktop side by side), plus Empty vs Populated data.

## Tests run
All 11 screens opened in every view and exported to PNG with no errors. HTML, CSS, tokens, PNG (1440 wide) and PDF exports of the Landing screen were opened in Python (balanced tags, embedded fonts, valid image and PDF). The contrast view found two real failures in the first build (muted text on the accent band) and the heading check found two h1 elements on the Landing screen; both are fixed.
