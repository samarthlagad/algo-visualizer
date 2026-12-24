# Design system notes

These notes describe how the interface is built so it can be extended without drifting, and can be reused in the project report.

## Direction

A developer-tool interface: dark by default, flat surfaces separated by thin borders, small tight type, and colour reserved for meaning. Corners are 4 to 6 px. There are no gradients, glows or decorative icons. Every icon marks a navigation item or a control.

## Tokens (`src/index.css`)

All colours are CSS variables declared once in `@theme` (dark) and overridden in `:root[data-theme="light"]`. Components use the Tailwind utilities generated from them (`bg-surface`, `text-muted`, `border-line`), never raw hex values, so both themes work everywhere.

| Group | Tokens | Use |
|---|---|---|
| Surfaces | `paper`, `sidebar`, `sunken`, `surface`, `raised` | workspace, navigation, wells (inputs and code), panels, controls and headers |
| Lines | `line`, `line-strong` | dividers, control borders |
| Text | `ink`, `muted`, `faint` | primary, secondary, hints and line numbers |
| Brand | `brand`, `brand-ink` | the single accent: primary button, active navigation, focus |
| State | `compare`, `swap`, `good`, `pivot`, `range`, `idle` | the meaning of colour in every visualization |

### What each state colour means

| Colour | Meaning |
|---|---|
| Amber (`compare`) | being looked at or compared |
| Coral (`swap`) | changed, written, removed |
| Teal (`good`) | sorted, found, inserted |
| Blue (`range`) | active range, waiting on the call stack |
| Violet (`pivot`) | pivot, successor, memo hit |
| Slate (`idle`) | untouched |

### Contrast

`src/styles/tokens.test.js` parses the CSS and checks WCAG contrast for both themes: every text colour (including the hint colour) reaches 4.5:1 on every surface, every state colour is readable as text on panels, and labels drawn on state-coloured fills reach 4.5:1. A colour change that breaks readability fails the test suite.

The hint colour (`faint`) and the light-theme state colours were deliberately set darker than a purely aesthetic palette would use, because the first draft of those values failed this check.

## Layout

- `App.jsx`: a 15 rem navigation panel that scrolls on its own, a brand row, four labelled groups, keyboard-shortcut hints and the theme switch at the bottom. Below 1024 px it becomes a top bar with a slide-in drawer (closes on selection, backdrop click and Escape).
- Every page: `PageHeader` (title, description, complexity summary, main selector) then the page's panels.
- Sorting and searching: input panel, narration line, the chart beside the pseudocode, a status bar, then the sticky playback bar.

## Shared components

| Component | Role |
|---|---|
| `PageHeader` | title, description, `meta` summaries such as `avg O(n log n)`, controls |
| `ArrayInput` | custom array, validation, presets |
| `BarPlot` | the bar chart (grid lines, animated heights) used by sorting and searching |
| `CodePanel` | editor-style pseudocode with one sliding highlight bar; tokens come from `utils/highlight.js` |
| `StatusBar` | execution state, step position and counters on one line |
| `PlayerControls` | the debugger-style transport bar and keyboard shortcuts |
| `Narration` | the "what just happened" line, styled like a console message |
| `icons.jsx` | the small hand-drawn icon set (no icon dependency) |

## Motion

Short and purposeful, and all of it is switched off by `prefers-reduced-motion`.

- bar heights and colours ease over 150 ms, so a swap reads as two bars trading heights
- bars rise into place when a new array is created (the bars are re-created, which replays the animation; nothing replays during a run)
- the pseudocode highlight slides to the executing line
- navigation, buttons and sliders have 100 to 150 ms hover and selection transitions

## Known limits

- Bars change height in place when two values swap. They do not slide past each other, because elements have no identity across steps (duplicates, and merge sort copying values).
- The sorting page shows operation counts but no running time. Timing lives in the Performance lab, which measures the separate benchmark implementations.
