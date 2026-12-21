# Nine-page redesign: known limitations

- Tested with scripted events in one embedded Chromium browser (dark and light, desktop and 375 px wide). No real touch device, no Safari or Firefox, no screen reader run. Keyboard checks covered Esc, Tab wrap in drawers and dialogs, and focus return.
- The Templates count (102) is computed from the real studio lists and differs from the reference image (54). The brief's "reduced-motion compatibility" filter on Effects was not built: only a reduced-motion switch is.
- Effects control detection runs each demo off screen to see which controls it reads. Demos that react only to unusual events may show a control as unused when it is not.
- Project import (a single project file) is not offered: no studio defines a portable single-project format. Saved import carries metadata only.
- Image and Trace thumbnails show vector content only (reference images are not drawn in the Projects card). Image Studio projects without a stored thumbnail show a placeholder.
- Trash holds full snapshots in IndexedDB; a very large Trash can use noticeable browser storage. The page shows the site's measured usage.
- Client Mode: the HTML presentation keeps selectable text; PDF and PNG exports are flattened pictures. A deck that references a deleted UI / UX project shows "source not found" for that slide until it is removed.
- Global search (command palette) was not extended to Templates, Projects or Saved.
- The masthead overflows horizontally by about 18 px at a 1009 px viewport (existing, not changed).
- Two effects share a display name ("Outline to fill", "Cube turn").

> Update 2026-12-22: global search now covers Templates, Projects and Saved items (commit c13e626); earlier statements that it does not are out of date.
