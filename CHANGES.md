# Changes

Plain record of the full update. Each phase lists what changed, what was verified, and what was skipped.

The project report was written against `d9cd09f`. Current `main` also includes `project-report.md` from `153b076`. Where the report, the prompt, and the code disagreed, the code was treated as source of truth and noted below.

## Phase 1: Sharing

### What changed

- Copy link always includes `color`, `label`, `size`, `radius`, and `depth`, even at Neon defaults.
- Customizing no longer rewrites the address bar. The share URL is built only when Copy link is used.
- A shared query or legacy hash opens as a preview. A non-blocking Apply / Keep mine banner appears when the shared look differs from the saved look.
- Nothing from a share URL is written to `localStorage` until Apply. Editing in Customize counts as Apply.
- Apply or Keep mine removes query params and the hash. If the shared look already matches the saved look, no banner is shown and the params are cleared.
- Missing share fields use app defaults, not the visitor's stored values.
- Query values win over hash values. Legacy hash links still work.
- Label query values are no longer passed through `decodeURIComponent` a second time after `URLSearchParams`.
- If the clipboard API is missing or rejects, the link is shown in a selectable field.

### Code vs report / prompt

- The report said hash could override query. The live code did apply query first and then hash, so hash won. This phase changes that so query wins, matching the prompt.
- The report said `decodeURIComponent` ran again after `URLSearchParams`. That matched the code and is now fixed.

### Verified

- `node --check script.js`
- Playwright script covering: address bar stays put while customizing; Copy link includes color, label, size, radius, and depth; preview does not write storage; Keep mine restores the saved look and clears the URL; Apply saves and clears the URL; missing fields use app defaults; query wins over hash; legacy hash preview; `100%` label is not double-decoded; matching look shows no banner; Customize edit counts as Apply.
- Existing `test-results/mobile-check.js` against `http://localhost:4173/`: 7 viewports, press 0→1, no page errors, no horizontal scroll.

### Skipped

Nothing in this phase. Clipboard fallback was implemented; the automated check used the clipboard path because Chromium granted clipboard access.

## Phase 2: Data and achievements

### What changed

- Night Owl unlocks only after a counted press when the local hour is 0–3. Visiting the page in that window is not enough.
- Opened panel ids persist in a new `openedPanels` key so Curious survives reloads. Achievement copy now says Achievements counts too.
- Reset removes only this app’s keys, including the legacy `soundEnabled` key. It no longer calls `localStorage.clear()`.
- Rolling fastest-10 stays in `stats.fastest10`. Rapid challenge times write `stats.rapidBest`. Stats labels both, and “Best streak” is now “Best press burst” with the 2-second gap rule explained.
- Achievement names and descriptions render from the `ACHIEVEMENTS` array. The HTML list is an empty host.

### Code vs report / prompt

- Existing saved `stats.fastest10` values were left in place. Older Rapid times that had already been written into that field cannot be separated after the fact.

### Verified

- `node --check script.js`
- Playwright: achievement copy comes from JS and Curious mentions Achievements; Night Owl stays locked on load (including a mocked 02:15 clock) and unlocks on a mocked 02:15 press; opened panels persist across reload; Stats labels; reset leaves an unrelated `localStorage` key and removes app keys.
- Existing `test-results/mobile-check.js`: 7 viewports passed press, error, and horizontal-scroll checks.

### Skipped

- A live Rapid challenge was not played end-to-end in this phase; Rapid now writes `rapidBest` in code, and the Stats label is present.

## Phase 3: Layout, bugs, accessibility

### What changed

- Short landscape now hides the hero and shrinks the button so the counter and mode chip stay fully on screen at 844×390.
- Desktop heights up to 820px compress the stage so the main screen fits at 1280×800 without scrolling.
- CSS `:root --button-depth` is 10px, matching the JS default.
- The theme toggle label shows the preference: System, Light, or Dark.
- Particle cleanup removes only the particles that spawn created.
- Inter was removed from the UI font stack.
- A noscript note explains that the toy needs JavaScript.
- Open panels set `inert` on the header, menu, nav, stage, share banner, and backdrop.
- `aria-pressed` was removed from the press button.
- Opening the header menu moves focus to the first item, Tab is trapped, and Escape returns focus to the toggle.
- Closing Achievements returns to Stats and restores focus to View achievements.
- The visible counter is `aria-live="off"`. A polite live region announces the total after 800ms of quiet.
- The key hint says Space or Enter.

### Verified

- `node --check script.js`
- Playwright layout: counter and mode chip fully inside 844×390; 1280×800 document height fits the viewport. Existing mobile-check recorded landscape mode chip bottom 367 and desktop stage height 800.
- Playwright a11y: default depth 10px, no Inter, no `aria-pressed`, counter live off, hint text, theme label System, noscript present, inert on/off, Achievements focus return, header menu focus.
- Existing `test-results/mobile-check.js` passed on 7 viewports.

### Skipped

- Screen-reader announcement timing was not listened to with an actual AT; the live-region attributes and throttle were checked in the DOM.

## Phase 4: Smoothness

### What changed

- Press-down transform is immediate (`0ms`). Release uses a spring curve and a 1px overshoot.
- Press animation now transitions transform, not box-shadow.
- Counter uses tabular digits, a reserved width, and a short roll on isolated presses. Rapid bursts skip the roll so taps stay cheap. After the roll, the counter text settles to the real total.
- Live particles are capped at 24.
- Aurora animation pauses while the tab is hidden.
- Devices with 4 or fewer CPU cores, or 4 GB or less memory, drop stacked backdrop-filter blur.
- Panels fade and slide over 320ms. Bottom sheets close on a downward swipe of more than 72px when scrolled to the top.
- Theme changes add a 320ms crossfade class.

### Verified

- Playwright CPU throttle 4×, 390×844, 40 synthetic taps, ~1.2s sample:
  - Before (phase 3 code): 40/40 counted, avg frame 21.91ms, p95 33.4ms, 16 frames over 20ms.
  - After: 40/40 counted, avg frame 20.34ms, p95 33.4ms, 12 frames over 20ms.
- Isolated press rolled, then settled to `1`. `visibilitychange` added `tab-hidden`.
- Swipe down closed the Customize sheet at 390×844.
- Phase 1 share checks, phase 3 layout/a11y checks, and `test-results/mobile-check.js` still passed.

### Skipped

- This VM did not hold 60fps under 4× CPU throttle either before or after (p95 stayed 33.4ms). No physical mid-range phone was available.
- Weak-device blur cutting was implemented from `hardwareConcurrency` / `deviceMemory`; it was not profiled on a separate low-end device.

## Phase 5: Customization

### What changed

- Customize is split into Shape, Color, Text, Motion, Sound, and Presets tabs, with a live preview that stays visible on mobile.
- Shape adds width/height ratio and ring thickness. Color adds gradient, ring, glow, and optional custom background colors. Text adds label color, size, weight, system fonts, and emoji labels. Motion adds travel, spring, intensity, particle color and count. Sound adds volume, pitch, preview, and haptic strength.
- The original six presets remain. Visitors can save, rename, and delete up to 12 of their own.
- Surprise me, Undo/Redo, and per-tab reset were added.
- New non-default visual fields are included in share links. An optional Include scene toggle also shares theme, background, effect, and mode. Old five-field links still open as a preview.
- First-load defaults keep ratio 1, ring 0, solid fill, and auto label ink so a first-time visitor still sees the previous Neon look.

### Verified

- Playwright: default look unchanged; six tabs; ratio applies; undo/redo; custom preset save; Surprise me; share link includes `ratio`; old five-field link still previews; mobile Customize preview is on screen.
- Phase 1 share checks, phase 3 layout/a11y checks, and `test-results/mobile-check.js` passed after opening the Text tab for the label field.

### Skipped

- Sound pitch and volume were wired into Web Audio, but they were not measured with an audio analyzer.
- Rename uses `window.prompt`; that dialog was not exercised in the automated check.

## Phase 6: New features

### What changed

- Stats now keep a daily streak and a last-7-days history inside the existing `stats` JSON.
- Locked achievements show progress bars.
- A session goal defaults to 50 presses and celebrates once when reached.
- Focus mode hides chrome and leaves the button, counter, and an Exit focus button.
- Settings can export and import stats, achievements, settings, and presets as JSON, with a confirm before overwrite.

### Verified

- Playwright: first press starts daily streak at 1; mocked yesterday data rolls today to 0 and continues the streak to 2; week chart has 7 bars; 9 achievement progress bars; session goal toast; focus mode hide/exit; export download and import restore; 1280×800 still fits.
- Phase 1, 3, and 5 checks plus `test-results/mobile-check.js` passed.

### Skipped

- Import confirmation was auto-accepted in Playwright; a cancelled import was not separately tested.

## Phase 7: Offline, docs, tests

### What changed

- Added `manifest.webmanifest`, PNG icons, and a versioned `sw.js` using relative paths. The worker skips registration on `file://`. New workers call `skipWaiting` and `clients.claim`, and fetches prefer the network so returning visitors get updates.
- README now matches sharing preview, muted default sound, stats labels, tests, and offline behavior.
- Added `package.json`, `package-lock.json`, Playwright tests that start their own server, and a GitHub Actions workflow.
- Added `.gitignore` and untracked `.DS_Store`, `test-results/.DS_Store`, and `test-results/debug-390.png`.
- On small screens, Focus mode is opened from Settings so the main layout stays intact. Desktop still has a Focus mode button under the hint.

### Verified

- `npx playwright test`: 11 passed. Covered sharing, preview, Keep mine, old hash links, Night Owl, reset scope, Curious, day rollover, presets, undo/redo, export/import, layout at 844×390 and 1280×800, and offline reload.
- Screenshots checked at 375×667, 390×844, 430×932, 844×390, and 1280×800 in light and dark. Counter and mode chip were fully visible at 844×390. 1280×800 fit the viewport. 375×667 fit after moving the mobile Focus entry into Settings.
- `file://` press incremented the count with no page errors.

### Skipped

- GitHub Actions was added but not run on GitHub from this environment.
- Install-to-home-screen was not tested on a phone.
- 390×844 still reports a document height of 854px, the same small overflow recorded before this update.
