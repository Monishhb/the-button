# The Button

A tiny website dedicated to pressing one button.

**Press. See. Repeat.**

## Run locally

No build step is required to use the site. Serve this directory with any static web server, for example:

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

Opening `index.html` directly also works for pressing, customization, themes, and settings. The service worker is skipped on `file://`. A local server is needed for installable offline caching.

## Deploy

The project is plain static HTML, CSS, and JavaScript. Publish the project directory to GitHub Pages, Vercel, Netlify, or any static host. Keep `sw.js`, `manifest.webmanifest`, and `icons/` next to `index.html`.

## What's inside

- Glass UI over a physical, tactile button
- Customize tabs: Shape, Color, Text, Motion, Sound, and Presets, with a live preview
- Built-in presets plus up to 12 saved looks, Surprise me, Undo/Redo, and per-tab reset
- Press effects: none, ripple, glow, particles, shockwave
- Statistics: total, today, session, press burst, rolling fastest 10, Rapid best, daily streak, last 7 days
- Achievements with progress bars and unlock toasts
- Modes: Classic, Rapid, Zen, Chaos
- Session goal and Focus mode
- Backgrounds: solid, gradient, glow, aurora, minimal, plus optional custom background colors
- Sound profiles via Web Audio: mechanical, soft, arcade, click, muted. Default is muted
- Volume, pitch, and haptic strength
- Keyboard: Space or Enter press the button
- Themes: system / light / dark
- Reduced-motion support and iOS safe-area handling
- Export and import of local data as JSON
- Manifest and a small service worker for offline reloads after the first visit

Sound stays muted until you choose a profile. Haptics run only when the browser supports vibration.

## Shareable configurations

**Copy link** builds a URL with color, label, size, radius, and depth, including defaults. Other appearance fields are added when they are not default. The address bar does not change while you customize.

Opening a shared link shows a preview with **Apply** and **Keep mine**. Nothing is saved until Apply. Editing in Customize counts as Apply. If the shared look already matches the saved look, no banner is shown.

Missing fields use app defaults. Named colors, 3-digit hex, 6-digit hex, and a leading `#` are accepted. Query values win over legacy hash links (`#c=7C3AED&t=PUSH`). An optional **Include scene** toggle also shares theme, background, effect, and mode.

This is entirely client-side. Stats and achievements stay in `localStorage`.

## Tests

```sh
npm install
npx playwright install chromium
npm test
```

Playwright starts its own static server. The suite covers sharing, preview, old links, Night Owl, reset scope, Curious, day rollover, presets, undo/redo, export/import, layout, and offline reload.

## Files

- `index.html` contains the page and panel markup.
- `style.css` contains the glass design system, layout, themes, and button styling.
- `script.js` contains input, persistence, statistics, achievements, modes, sound, sharing, and accessibility.
- `sw.js` caches the app shell for offline reloads.
- `manifest.webmanifest` and `icons/` support installability.
- `tests/` and `playwright.config.js` are the automated checks.
