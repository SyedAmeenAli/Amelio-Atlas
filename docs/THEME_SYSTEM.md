# Theme system
- Modes: Light, Dark, Auto (follows the device). Control sits in the top bar on every page. Choice is stored in localStorage `atlas.theme` (older values `light` and `dark` still work).
- No wrong-theme flash: a small inline script in `index.html` sets `data-theme` before the app loads.
- Colours come from CSS variables (`--bg`, `--fg`, `--card`, `--bd`...) switched by `[data-theme=dark]`; no component is duplicated for dark mode.
- Transition: where the browser supports the View Transitions API, a circular reveal grows from the button you pressed (650 ms). Otherwise a 300 ms colour fade. With reduced motion on, the switch is immediate.
- Auto mode listens for the device changing between light and dark.
- Artwork inside tools (posters, photographs, logo canvases) keeps its own colours; only the app chrome changes.
- Tested: switch Light, Dark, Auto; reload keeps the choice; the view-transition API exists in the test browser. Not tested: reduced-motion behaviour (the test browser cannot set it), Firefox and Safari, a real first-load flash check on slow devices.
