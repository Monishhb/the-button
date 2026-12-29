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
