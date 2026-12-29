# The Button — project report

This report is based on the repository as it exists on `main` (HEAD `d9cd09f`, “mobile redesign”). Claims come from `README.md`, `index.html`, `style.css`, `script.js`, and `test-results/` (including `test-results/mobile-check.js` and `test-results/shots/results.json`). Screenshots under `test-results/shots/` were used as visual evidence of layout, not as a substitute for the code.

The product is a small static site whose entire job is to make one button feel good to press, then let the visitor restyle it, switch play modes, and keep local stats. It is client-only: three source files, no build step, no server logic, and no network calls except the outbound GitHub link in About.

---

## 1. What this project is and who it is for

The Button is an offline-capable, single-page toy site. The README states the pitch as “A tiny, offline-first website dedicated to pressing one button,” with the tagline “Press. See. Repeat.” The page itself repeats that line in the header, and the About panel says “A website dedicated to pressing one button,” credited to “Built by Moni,” with a GitHub link to `https://github.com/Monishhb`.

It is for people who want a tactile, slightly playful web toy: press, watch the counter, customize the look, try Rapid/Zen/Chaos, and optionally share a button configuration by URL. There is no account, no backend, and no multiplayer. Stats and achievements stay in the visitor’s browser (`localStorage`). The About and Stats copy both say the experience is local.

The current tree is the V2 redesign described in the README: glass header and panels, a physical-looking circular button, customization, modes, backgrounds, Web Audio profiles, themes, and shareable query strings. Git history shows an initial version, UI refinements, a documentation-removal commit, a backup before the V2 redesign, and the mobile redesign.

Who it is not for: anyone expecting a framework app, a PWA install, analytics, or automated CI. The only “test” artifact is a Playwright screenshot script that is not wired into a package or workflow.

---

## 2. How it works end to end

### Page structure

`index.html` is a single document. `script.js` is loaded with `defer`. The body is layered as:

1. A decorative `.backdrop` (`aria-hidden="true"`) with arcs, glow, and two aurora blobs.
2. A fixed glass `.site-header` with brand lockup, a mobile theme button, a hamburger, and a desktop `.nav-desktop`.
3. A mobile `#header-menu` dropdown (Customize, Stats, Modes, Settings, About).
4. A fixed `.bottom-nav` for small screens (Home, Customize, Stats, Settings, About). Modes is omitted from this bar.
5. `<main class="stage">` containing the hero (“One Button. / Endless Curiosity.”), the press button, the live counter, the mode chip, a Space hint, and a footer.
6. A panel overlay, a toast stack, and six `<aside class="panel">` dialogs: Customize, Stats, Achievements, Modes, Settings, About.

The press control is a real `<button id="press-button">` with label `#button-label` (default `GLOW`). Two sibling `.button-fx` layers host press effects. The counter is an `<output id="press-count" aria-live="polite">`.

### UI and navigation

On viewports at least 640px wide, CSS hides the hamburger, header actions, and bottom nav, and shows the desktop tool row: theme, Customize, Stats, Modes, Settings, About. Below 640px, the header keeps brand plus theme and menu; the bottom bar is the primary nav; Modes is reached from the hamburger or the mode chip under the counter.

Opening a panel is done by any `[data-panel]` control. `openPanel()` in `script.js` hides other panels, shows the overlay, sets `body.panel-open` (which locks page scroll), records the panel in an in-memory `openedPanels` map, moves focus to the first focusable control, and animates the panel in. Desktop panels slide from the right (`width: min(430px, 100vw)`). Below 640px they become bottom sheets (`max-height: min(86dvh, 760px)`, rounded top, grab handle via `::before`). Escape, the close button, or clicking the overlay closes the panel and restores focus to the opener.

The mobile header menu is a simple show/hide dropdown. Outside click and Escape close it. It is not a modal and does not trap focus.

### Button interaction

Press handling is the core loop in `bindPressEvents()`, `beginPress()`, and `finishPress()`.

- If Pointer Events exist, the button listens for `pointerdown` / `pointerup` / `pointercancel` / `pointerleave`. Non-mouse pointers request pointer capture. Mouse leave while held cancels the press (no count).
- Otherwise it falls back to mouse and touch listeners.
- Keyboard Space/Enter on the focused button also press and release.
- A document-level key handler also presses when focus is not on another interactive control and no panel is open.
- A `click` fallback covers assistive tech that fires click without a prior pointer/key sequence. Successful pointer/key presses set `suppressClickUntil` for 450ms so the count does not double.

On press down: the button gets `.is-pressed` and translates down by `--button-depth`, the housing compresses, `aria-pressed` becomes true, the selected sound plays, and haptics fire if enabled. On a completed (non-cancelled) release: the counter increments, the chosen visual effect plays, Chaos may trigger, and Rapid mode advances. Cancelled presses (pointer cancel, mouse leave, window blur) animate release without counting.

The button is visually a circle (`aspect-ratio: 1`) whose CSS width is `max(150px, min(var(--button-size), calc(100vw - 64px), 46dvh, 400px))`. Size is therefore clamped by viewport even when the slider says 320–400. Label ink is chosen by contrast against the fill (`getContrastingInk`). Shade, highlight, and deep shadow are mixed from the chosen color in `renderButton()`.

### Customization

The Customize panel exposes:

- Color: native `<input type="color">` plus seven swatches (red, blue, purple, green, orange, cyan, black).
- Label: text input, `maxlength="20"`. Empty or whitespace restores the default `GLOW`. The field is shown empty when the label is the default, using `GLOW` as placeholder.
- Size: 150–400 px.
- Border radius: 0–200, plus Square / Rounded / Very rounded / Pill. The readout says “Pill” when radius is at least half the current size.
- Depth: 2–16 px (tactile travel).
- Presets: Classic, Arcade, Emergency, Bubble, Minimal, Neon. Each sets color, label, size, radius, and depth from the `PRESETS` table in `script.js`.
- Copy link, and Reset appearance (restores the Neon defaults, not Classic).

Any manual tweak sets `preset` to `"custom"`. Defaults in JS are Neon: cyan `#22D3EE`, label `GLOW`, size 320, radius 200, depth 10, preset `neon`. HTML initial values match that. CSS `:root` still declares `--button-depth: 6px`, which is the Classic preset depth, so the first paint before JS can differ slightly from the hydrated default.

### Modes

Four modes, stored as `mode`:

| Mode | Behavior in code |
| --- | --- |
| Classic | Normal press, count, selected effect and sound. |
| Rapid | First press starts a timer. The mode chip shows elapsed seconds (updated every 60ms). After 10 presses, elapsed time is shown; if under 3 seconds, Rapid Fire unlocks. After 1.8s the chip resets and the status says to go again. Leaving Rapid stops the timer. |
| Zen | CSS lengthens press/release (`--press-ms: 150ms`, `--release-ms: 460ms`). Sound is forced to the soft profile unless muted. Particles and shockwave are remapped to ripple. |
| Chaos | After a successful press, if motion is allowed, at least 1.6s since the last chaos event, and a 12% roll succeeds, one of four surprises runs: body flash, housing tilt, five particles, or a counter tick. Reduced motion disables Chaos entirely. |

The mode chip always opens the Modes panel. Status lines under the chip (`#mode-status`, `aria-live="polite"`) announce mode changes, Rapid progress, resets, and easter eggs, then clear after 2.8s.

### Themes

Theme preference is `system`, `light`, or `dark`, cycled by either `[data-theme-toggle]`. `renderTheme()` always writes the *resolved* theme onto `document.documentElement.dataset.theme` (`light` or `dark`) and updates `<meta name="theme-color">`. System preference is watched with `prefers-color-scheme`. CSS also has a `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { ... } }` block for the pre-JS paint. After JS runs, `data-theme` is always set, so that media block no longer applies.

Desktop shows the resolved theme name on the toggle (“Dark” / “Light”), not the preference (“System”). The accessible name does include the preference.

### Backgrounds

Settings → Background sets `body[data-background]` to `solid`, `gradient`, `glow`, `aurora`, or `minimal`. Default is `gradient`. Solid and minimal hide decorative backdrop layers. Glow shows `.backdrop-glow`. Aurora runs two slow blurred drifts (`aurora-drift-a/b`). Reduced motion and the in-app “Reduced” animation setting stop those drifts.

### Sound and haptics

Sound profiles: mechanical, soft, arcade, click, muted. Default is **muted**. Playback uses the Web Audio API (`AudioContext` / `webkitAudioContext`), created on first use and resumed if suspended. Each profile is synthesized (oscillators plus filtered noise); there are no audio files. Changing the select to a non-muted profile plays a preview. If Web Audio is missing, the sound control is hidden and sound stays muted. If playback throws, the app mutes and hides the control.

Haptics call `navigator.vibrate(10)` when enabled (default true) and supported. If `vibrate` is missing, the Settings row is hidden and haptics are forced off.

### Stats

On each counted press, `recordPress()`:

- Increments `pressCount` (also the on-page counter) and `session.count`.
- Rolls `stats.today` using a local `YYYY-MM-DD` key; a new calendar day zeros today.
- Treats presses within 2 seconds of the previous press as a streak; `stats.bestStreak` keeps the maximum.
- Keeps the last 10 press timestamps. If every consecutive gap is ≤ 2 seconds, the span of those 10 presses can become `stats.fastest10`.
- Persists `pressCount` and the `stats` JSON blob.

The Stats panel shows total, today, current session, best streak, and fastest 10 (formatted as seconds, or an em dash). Session count is memory-only and resets on reload. Rapid mode can also write `stats.fastest10` from the 10-press challenge timer, which is a different measurement from the rolling 10-press window (see issues).

### Achievements

Nine achievements are listed in HTML and in the `ACHIEVEMENTS` array: First Press; 100 / 1,000 / 10,000 / 100,000 presses; Button Addict (1,000 in one day); Rapid Fire (Rapid under 3s); Night Owl (press between midnight and 4 AM); Curious (open every panel). Unlocks persist as a JSON array of ids, re-render the list, pop the row, and show a toast.

`evaluateAchievements()` runs at startup and after presses and panel opens. Rapid Fire is unlocked only from the Rapid completion path.

Curious requires opening all six panel ids in the current page session. That progress is not stored; only the unlocked id is. Achievements are reached from Stats (“View achievements”), not from the main nav.

### Persistence

All durable state goes through guarded `localStorage` helpers. Failures (private mode, quota) are swallowed so pressing still works. Keys are listed in the architecture section. “Reset everything” asks for confirmation, then calls `localStorage.clear()`, restores in-memory defaults, and rewrites the URL.

### Shareable URL configs

While customizing, the query string is rewritten (debounced 150ms) to include only non-default appearance fields: `color`, `label`, `size`, `radius`, `depth`. Default Neon appearance produces a bare path with no query. Named colors (`cyan`, `red`, …) and hex (with or without `#`, 3- or 6-digit) are accepted on read. Copy link syncs the URL, then uses `navigator.clipboard.writeText` when available.

On load, query params are applied first, then a legacy hash of the form `#c=7C3AED&t=PUSH` (short keys `c`, `t`, `s`, `r`, `d` also work). If anything applied, appearance is saved to `localStorage` and the preset becomes `custom`. If the URL applied, `syncShareUrl()` then rewrites to the canonical query form and drops the hash. A `hashchange` listener re-applies config.

Sharing is appearance-only. Theme, mode, sound, effect, background, stats, and achievements are not in the URL.

### Keyboard

Space and Enter press the main button when no panel is open and focus is not inside an input, textarea, select, or another button/link. The focused press button handles the same keys itself. Key repeat is ignored. The on-page hint says “Space to press” and is `aria-hidden="true"`. CSS hides the hint on short portrait screens (`max-height: 740px`) and in short landscape. The README says the hint is shown on desktop; the code also shows it on taller phones (the 390×844 run in `results.json` recorded the hint as visible).

### Accessibility

Present in the markup and script:

- `lang="en"`, viewport with `viewport-fit=cover`, descriptive title and meta description.
- Buttons have accessible names; decorative SVGs are `aria-hidden`.
- Panels are `role="dialog"` `aria-modal="true"` with labelled titles, `aria-hidden` toggling, focus move-in, Tab trap, Escape to close, and focus restore.
- `:focus-visible` outlines.
- Live regions for the counter, mode status, and toasts.
- `prefers-reduced-motion` globally collapses animation/transition durations; the in-app motion setting adds `.animations-reduced` on `<html>`.
- Contrast-based label ink on the button.

Gaps are listed in section 4 (toggle semantics on a momentary button, incomplete modal background hiding, menu focus, live-region noise, Curious/Night Owl honesty, landscape clipping).

### Responsive and mobile behavior

Breakpoints in `style.css` include 640px (desktop chrome), 1025px (roomier header), 480px (tighter preset/stats grids), 380px and 359px (smaller type, optional hidden nav labels), short portrait, and short landscape.

Mobile portrait uses safe-area insets, hides the footer below 640px, and shrinks the button on short screens (375×667 in the test run used a 230px button). `results.json` from `test-results/mobile-check.js` recorded, for 390×844, 393×852, 402×874, 430×932, 375×667, 1280×800, and 844×390 landscape:

- No page errors.
- Press count 0 → 1.
- No horizontal scroll.
- Mobile menu opened, Modes panel opened, Escape closed it.
- Portrait overlap checks passed (nav did not cover button, counter, or mode chip).

The landscape screenshot `test-results/shots/landscape.png` and the metrics disagree with a “fits the viewport” reading: at 844×390 the mode chip’s recorded bottom is 417px, below the 390px viewport, and the chip is not visible in the screenshot. The check script only ran overlap tests for portrait widths under 640px, so this landscape clip was not flagged. Desktop 1280×800 metrics also show the stage taller than the viewport (927 vs 800), with the Space hint sitting on the bottom edge.

iOS safe areas are handled in header, nav, stage, and panel padding. `touch-action: manipulation` is set on controls; the press button uses `touch-action: none` and disables text selection / callout.

Easter eggs (not in the README): press counts 100, 666, and 1000; a 10-press “Overdrive” if those presses land within 1.4s (25s cooldown); secret labels such as `YOH`, `HELLO`, `OPEN`, `SECRET`, `PLAY`, `?`, `???`.

---

## 3. Architecture

### What each file owns

| File | Role |
| --- | --- |
| `index.html` | Semantic structure, all panel forms, achievement copy, default control values, SVG icons, meta tags, CSS/JS includes. |
| `style.css` | Design tokens, light/dark themes, glass chrome, button materials, effects, panels, toasts, responsive rules, reduced-motion overrides. About 2,600 lines. |
| `script.js` | One IIFE: state, storage, URL config, rendering, input, modes, stats, achievements, audio, a11y helpers. About 2,100 lines. No modules. |
| `README.md` | Run/deploy notes, V2 feature list, share URL notes, file list. |
| `test-results/mobile-check.js` | Playwright script: open `http://localhost:4173/`, screenshot viewports, press once, exercise menu/panels, toggle theme, write metrics. |
| `test-results/shots/results.json` | Last recorded metrics from that script. |
| `test-results/shots/*.png` and `debug-390.png` | Manual/visual captures from redesign checks. |
| `.DS_Store` files | macOS metadata, tracked in git. |

There is no `package.json`, lockfile, service worker, web app manifest, or CI config.

### Data flow

```
URL query / legacy hash
        │
        ▼
localStorage ──load──► in-memory `state`, `stats`, `achievements`
        ▲                      │
        │                      ▼
        │                 render*() ──► DOM + CSS variables
        │                      ▲
        └── save on change ────┤
                               │
                     user input (press, panels, keys)
                               │
                     session / rapid / openedPanels (memory only)
```

Startup (`initialize()`):

1. Hide haptics/sound UI if the platform cannot support them.
2. `applyConfigFromUrl()` may override appearance and persist it.
3. `renderAll()` paints theme, button, controls, count, motion, environment, modes, stats, achievements.
4. Bind theme, customize, settings, panels, press, share, keyboard, modes, menu.
5. `evaluateAchievements()`.
6. If Rapid is the saved mode, show the Rapid prompt.
7. If the URL applied, canonicalize the address bar.

A press: input → `beginPress` (visual + sound + haptic) → `finishPress` → `recordPress` (count, stats, storage, achievements, easter eggs) → effect / Chaos / Rapid.

Customization: control event → clamp/validate → `state` → `savePreference` → `renderButton` / `renderControls` → `scheduleShareSync`.

### localStorage keys

| Key | Contents |
| --- | --- |
| `pressCount` | Integer total presses. |
| `theme` | `system` \| `light` \| `dark`. |
| `buttonColor` | `#RRGGBB`. |
| `buttonText` | Label, max 20 chars. |
| `buttonSize` | 150–400. |
| `borderRadius` | 0–200. |
| `depth` | 2–16. |
| `sound` | One of the five profiles. |
| `soundEnabled` | Legacy boolean; if `sound` is missing, `"true"` maps to `mechanical`. |
| `hapticsEnabled` | `"true"` / `"false"`. |
| `animationsReduced` | `"true"` / `"false"`. |
| `effect` | `none` \| `ripple` \| `glow` \| `particles` \| `shockwave`. |
| `background` | One of the five backgrounds. |
| `preset` | A preset id or `custom`. |
| `mode` | `classic` \| `rapid` \| `zen` \| `chaos`. |
| `stats` | JSON: `{ date, today, bestStreak, fastest10 }`. |
| `achievements` | JSON array of unlocked ids. |

Not stored: session count, current streak, Rapid in-progress timer, which panels were opened this visit, audio context.

Reset uses `storage.clear()`, which deletes every key on the origin, not only the keys above.

### URL, query, and legacy hash

Read path (`applyConfigFromUrl`):

- Query keys: `color`, `label`, `size`, `radius`, `depth`.
- Hash pairs: those names or `c`, `t`, `s`, `r`, `d`.
- Color: named map, 6-digit hex, 3-digit hex, or `#` + 6-digit.
- Label: trimmed, sliced to 20; `decodeURIComponent` is applied again after `URLSearchParams` / hash split.
- Numbers: rounded and clamped to the same ranges as the sliders.
- Query is applied first; hash can override the same fields.

Write path (`buildShareSearch` + `syncShareUrl`):

- Omits any field equal to the Neon default.
- Color is written as 6 hex digits without `#`.
- Uses `history.replaceState` with `pathname + search`, which also clears the hash.
- `file://` or blocked history is caught; sharing then stays out of sync.

README example `?color=cyan&label=YOH&depth=8` matches the writer/reader. README says 6-digit hex; the reader also accepts 3-digit hex and a leading `#`.

---

## 4. What needs to be changed

Ranked by importance. Each item cites the files and the behavior.

### Must-fix

1. **Shared default URLs do not restore the sender’s button.**  
   `buildShareSearch()` in `script.js` omits defaults. Copying a link for the default Neon button yields a bare URL. A recipient who already has a custom button in `localStorage` keeps *their* button, because `applyConfigFromUrl()` only changes state when a param is present. The README says “opening that URL applies it” and “Anyone who opens it gets your button.” That is false for the default look, and also false for any field left at default while others are shared (those omitted fields keep the recipient’s stored values). Fix: either always encode the five appearance fields, or treat a share URL as a full snapshot (including an explicit “use defaults” marker).

2. **Opening a share link permanently overwrites the visitor’s saved appearance.**  
   `applyConfigFromUrl()` calls `saveAppearancePreferences()` whenever any param applies. A one-time look at a friend’s link replaces the visitor’s own button with no prompt and no “preview vs keep mine” choice. Combined with (1), sharing is both incomplete and sticky.

3. **Landscape layout clips the mode chip.**  
   At 844×390, `results.json` records the mode chip at `y: 377`, `bottom: 417` in a 390px-tall viewport. `test-results/shots/landscape.png` shows the counter at the bottom edge and no mode chip. CSS for `max-height: 430px` and landscape shrinks the button and hides the hint and footer, but the remaining stack still overflows. The mode chip is the main way to change modes on that layout if the header is cramped. `mobile-check.js` skipped overlap checks for this viewport because width ≥ 640.

4. **Night Owl unlocks without a press.**  
   The achievement text in `index.html` and `ACHIEVEMENTS` is “Press between midnight and 4 AM.” `evaluateAchievements()` unlocks `night_owl` when `hour < 4`, and it runs from `initialize()` on page load. Visiting between midnight and 4 AM is enough.

5. **Curious progress is session-only and easy to misunderstand.**  
   `openedPanels` is an in-memory object. Reloading before all six panels have been opened loses progress. Achievements are not in the primary nav; they open from Stats. A visitor can open every top-level panel and still miss Curious if they never open Achievements. Unlocking itself does persist.

6. **Reset everything wipes the entire origin store.**  
   `clearStorage()` calls `localStorage.clear()`. On a project site or any shared origin, that deletes unrelated keys. Reset should remove only this app’s keys.

7. **“Offline-first” is overstated.**  
   The README calls the site offline-first. There is no service worker, cache manifest, or app manifest. `file://` and a previously loaded HTTP cache may work; a fresh offline visit to a deployed URL will not. Either add a minimal cache worker or change the README.

8. **Rapid “fastest 10” and Stats “fastest 10” are different metrics sharing one field.**  
   `updateFastestWindow()` requires ten presses with each gap ≤ 2s and stores the span in `stats.fastest10`. `runRapidTick()` writes the Rapid challenge duration into the same field with no gap rule. The Stats label “Fastest 10 presses” can therefore show a Rapid time that would not qualify under the rolling-window rule, or the reverse.

9. **Modal panels do not hide the rest of the page from assistive tech.**  
   Panels set `aria-modal="true"` and trap Tab inside the panel, but `openPanel()` does not set `inert` or `aria-hidden` on the header, main, or nav. Screen-reader virtual cursor can still reach the button and chrome behind the dialog. The overlay is a click target with no accessible name.

10. **Desktop/short viewports overflow the first screen.**  
    `results.json` for 1280×800 records `.stage` height 927. The Space hint sits at the bottom edge; the footer is below the fold. The product reads as a single-screen toy, but the default desktop capture does not show the full composition without scrolling.

### Should-fix

11. **CSS and JS disagree on default depth.**  
    `style.css` `:root { --button-depth: 6px; }`. JS default and HTML slider value are 10. First paint can flash the shallower Classic depth before `renderButton()`.

12. **Theme toggle label hides “System”.**  
    `renderTheme()` puts the resolved theme on the desktop label. A user on System who currently sees Dark cannot tell System from an explicit Dark choice without reading the accessible name or title.

13. **`aria-pressed` on a momentary button.**  
    `#press-button` toggles `aria-pressed` for the down state. That pattern is for toggle buttons. A press-and-release control should keep a stable name and not announce itself as a toggle.

14. **Header menu is not keyboard-complete.**  
    Opening the menu does not move focus into it, does not trap Tab, and does not mark the rest of the page. Escape works only when no panel is open.

15. **Counter `aria-live="polite"` fires on every press.**  
    Rapid pressing will flood a screen reader. A live region on a high-frequency counter is usually the wrong default; a quieter summary or `aria-live="off"` with an optional announce control would fit better.

16. **Key hint documents only Space, and is hidden from AT.**  
    Enter also works (`isActivationKey`). The hint is `aria-hidden="true"`. README says desktop shows a subtle hint; CSS also shows it on tall phones and hides it on short ones.

17. **Label query decoding can double-decode.**  
    `applyParam` for `label` / `t` runs `decodeURIComponent` on a value `URLSearchParams` has already decoded. Labels containing `%` sequences can change or throw (the throw path falls back to the raw string).

18. **Hash can override query, then the hash is stripped.**  
    Load order is query then hash. A URL with both can apply the hash last, then `syncShareUrl()` rewrites to query-only. Surprising if someone concatenates both forms.

19. **Particle cleanup can wipe other effects.**  
    `spawnParticles()` removes *all* children of `.button-fx-out` after 750ms. Chaos particles, glow, and shockwave share that layer. Overlapping effects can disappear early. Ripple uses the inner layer, so it is safer.

20. **Sound defaults to muted, which the README does not say.**  
    First-time visitors get no press sound until they open Settings. That may be intentional (autoplay / surprise), but the V2 list presents sound profiles as a core feature without stating the default.

21. **Haptics, easter eggs, Rapid timer, reset, and share persistence are undocumented.**  
    README V2 bullets omit haptics, the confirmation reset, easter eggs, and the fact that URL configs are written into `localStorage`.

22. **`test-results` is committed, including `.DS_Store` and many near-duplicate screenshots.**  
    `git ls-files` tracks both `.DS_Store` files, `debug-390.png`, and a large `shots/` set. The README does not mention tests. `mobile-check.js` depends on Playwright and a server on port 4173, with no package manifest. The script prints JSON; it does not fail the process when press, menu, or overlap checks fail.

23. **Inter is named in CSS but never loaded.**  
    `--font-ui` starts with Inter, then system fonts. There is no `@font-face` or font stylesheet. The UI falls back to system UI fonts. Harmless, but the token is misleading.

24. **Light-theme form styles are incomplete without `data-theme`.**  
    Several rules key off `[data-theme="dark"]` only. After JS, theme is always `light` or `dark`, so this is mostly a pre-JS / no-JS concern. Opening `index.html` with JS disabled leaves controls and the button at CSS defaults (depth 6, no hydrated color variables).

25. **Best streak is not a calendar streak.**  
    The Stats label “Best streak” is the longest run of presses with ≤ 2s gaps, not consecutive days. Easy to misread.

26. **Focus restore after nested panels.**  
    Opening Achievements from Stats stores the Stats button as `lastFocusedElement`. Closing Achievements focuses that button while Stats is hidden. Focus can land on a non-visible control.

27. **Two “Primary” navigations exist in the DOM.**  
    Desktop nav and bottom nav both use `aria-label="Primary"`. CSS hides one, but both remain in the accessibility tree unless `display: none` removes them (it does when hidden). Acceptable when the hide works; still duplicated labels.

### Maintainability and performance

28. **All behavior lives in one 2,100-line IIFE** with duplicated SVG in HTML, magic numbers (2s streak, 3s Rapid Fire, 1.4s Overdrive, 450ms click suppress), and achievement copy repeated in HTML and JS. A future change to an achievement requires two edits.

29. **`backdrop-filter` is used on header, nav, panels, chips, toasts, and the overlay.** Fine for this toy; stacked blurs are the main runtime cost on low-end phones. Aurora uses large blurred layers and infinite animation (disabled under reduced motion).

30. **Rapid timer updates the chip every 60ms** via `setInterval`. Cheap, but it is a busy timer for a text label.

31. **No automated unit tests** for URL parse/serialize, storage migration (`soundEnabled`), achievement conditions, day rollover, or Rapid timing. The Playwright script is a layout probe, not a regression suite.

### README vs code mismatches (summary)

| README claim | Code / evidence |
| --- | --- |
| Offline-first | No service worker or cache; static files only. |
| Opening a copied URL applies the configuration | Defaults are omitted; recipient storage fills the gaps. URL apply also saves over local appearance. |
| Named colors and 6-digit hex | Also 3-digit hex and `#` prefix. |
| Legacy hash still works | Yes; hash is then rewritten away. |
| Desktop shows a keyboard hint | Hint also appears on tall mobile; hidden on short viewports. |
| Keyboard: Space/Enter | True in JS; hint text only mentions Space. |
| Statistics in localStorage | Session count is not persisted. Fastest 10 has two writers. |
| Achievements with unlock toasts | Night Owl can unlock on load; Curious progress is not saved. |
| Files list | Omits `test-results/`, which is in the repo. |
| Sound profiles listed | Default profile is muted. |
| Depth in share example | Works; CSS default depth still 6 vs app default 10. |

---

## 5. New features that fit this product

### Must-fix before new features

These are product-correctness items from section 4, restated as work:

- Make share links a full appearance snapshot, and stop silently overwriting saved appearance (preview banner: Apply / Keep mine). Touches `script.js` URL helpers, Customize copy, README.
- Keep the mode chip and counter on screen in short landscape. Touches `style.css` landscape rules; extend `mobile-check.js` to assert chip visibility.
- Gate Night Owl on an actual press in that hour window. Touches `evaluateAchievements` / `recordPress`.
- Persist Curious panel-open progress, or drop Achievements from the “every panel” set and say so. Touches storage + achievement copy.
- Replace `localStorage.clear()` with deletion of known keys.
- Align README with actual offline, share, sound-default, and test-folder behavior.
- Separate Rapid best time from rolling fastest-10, or label them as two stats.

### Nice-to-have

1. **Installable offline shell (manifest + small service worker).**  
   Why: the README already promises offline-first, and the app is three static files. Touches new `manifest.webmanifest`, a cache worker, `index.html` links, README deploy notes.

2. **Share the full toy, not only the mesh of the button.**  
   Optional query flags for theme, background, effect, and mode would make a Chaos/aurora/arcade link actually recreate the sender’s session look. Touches URL read/write, Settings, README. Keep stats out of the URL.

3. **Sound on by default after first gesture, or a first-run “enable sound?” chip.**  
   Why: muted-by-default hides the Web Audio work. A one-time prompt respects autoplay rules. Touches Settings defaults, `playPressSound`, maybe a toast.

4. **Volume slider.**  
   Why: mechanical/arcade peaks are fixed (`0.14`, `0.05`, …). A single gain node would make the toy usable in quiet rooms. Touches audio helpers and Settings.

5. **Daily streak and a tiny history.**  
   Why: “today” already rolls over; a consecutive-day streak and last-7-days counts would give Stats a reason to reopen. Touches `stats` JSON, Stats panel, storage migration.

6. **Export / import local data.**  
   Why: everything is device-local; clearing site data loses 100,000-press progress. A JSON download/upload fits the no-backend rule. Touches Settings, storage keys.

7. **More honest achievement UX.**  
   Locked rows at 0.42 opacity hide the goal. Show progress (“412 / 1,000”) and persist Curious. Touches Achievements HTML/CSS and `renderAchievements`.

8. **Hold-to-repeat or a “session goal”.**  
   Why: Rapid is the only timed challenge. A gentle goal (for example 50 presses) fits Zen/Classic without turning the site into a game client. Touches mode chip, status line, maybe a fifth mode.

9. **Custom preset save.**  
   Why: users can already invent a look; they cannot name and keep more than the live state. Touches Customize, `localStorage`, share URL (preset name optional).

10. **Visible focus and reduced-motion parity for Chaos/easter eggs.**  
    Chaos already bails out when motion is reduced; 666 still toggles `is-ominous`. Document that, and ensure keyboard users see the same status text (they do via `#mode-status`).

11. **Real regression tests.**  
    Extract URL and stats helpers (or test via Playwright): share round-trip, hash migration, day rollover, Night Owl, reset key scope, landscape chip visibility. Add a `package.json` and a CI job. Touches `test-results/`, new tests, README.

12. **Load Inter or drop it from the stack.**  
    Small visual consistency win. Touches `index.html` / `style.css`.

13. **PWA theme color already exists; add icons beyond the inline SVG favicon** if installability is pursued.

Features that would *not* fit without changing the product: accounts, global leaderboards, ads, or a backend. The About and Stats copy promise a local toy.

---

## 6. Recommended next-step order

1. Fix share semantics (full snapshot + do not clobber saved appearance without consent) and update the README share paragraph.
2. Fix Night Owl, reset key scope, and the dual meaning of fastest-10.
3. Fix short-landscape overflow so the mode chip stays visible; add that assertion to the layout check.
4. Tighten dialog/menu accessibility (`inert` background, menu focus, momentary button semantics, quieter counter live region).
5. Align CSS first-paint tokens with JS defaults; persist or redefine Curious.
6. Decide offline: implement a cache worker or rewrite the README claim.
7. Add a minimal automated suite (share round-trip, storage, achievements, landscape) and stop tracking `.DS_Store` / redundant screenshots.
8. Only then add nice-to-haves: sound onboarding, volume, export/import, richer Stats, optional full-look share params.

The core press loop, customization, themes, and mobile chrome already work in the recorded viewport checks. The highest-value work is making sharing, achievements, reset, landscape layout, and the README match what the code actually does.
