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
