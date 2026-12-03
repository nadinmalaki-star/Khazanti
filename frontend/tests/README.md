# Landing V2 early start: regression tests

Both tests guard one thing: **opening the page, or reloading the same version, must never show the
«نسخة جديدة من خزنتي جاهزة» (update ready) banner, while a real new release still must.**

## Why this can break

* `src/main.jsx` takes a snapshot of the page's `/assets/…` files (`script[src], link[href]`) while it evaluates.
* `public/sw.js` compares that snapshot with the `/assets/…` files declared in the cached `index.html`
  (`index-*.js`, `index-*.css`). Any difference, on a freshly saved shell, raises the banner.
* `src/landingEarlyStart.js` (Landing V2, flag ON, logged-out visitors) adds two hero `<link rel="preload">` tags and
  imports the landing chunk, which makes Vite add its own `modulepreload` / stylesheet `<link>`s. If any of that happens
  **before** `main.jsx` takes its snapshot, the two lists differ on every visit: a false banner (and a real update becomes
  impossible to tell apart from it).
* Fix: `startLandingEarly()` defers all of that to a microtask. It runs after the module graph has finished evaluating
  (so after `main.jsx`'s snapshot) but before the first render and before any network task, so the early start keeps its
  timing. The invariant is documented at the top of `landingEarlyStart.js`.

## 1. Unit test (fast, no browser)

```
cd frontend
node --test tests/landingEarlyStart.test.mjs
```

Checks that nothing is created or appended synchronously, that the two media-guarded hero preloads appear in the very
next microtask, that it is idempotent, and that it does nothing whenever the logged-out state is uncertain (saved
session key, stray `sb-*` key, auth callback, `?code=`, `?open=`, blocked storage). Verified to FAIL on the pre-fix code.

## 2. End-to-end test (real service worker, real releases)

```
cd frontend
node tests/update-banner.e2e.mjs
```

Needs Playwright with a launchable Chromium (not a dependency of this repo):
`npm i -D playwright && npx playwright install chromium`, or point at an existing install with
`PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs` and/or `PW_CHANNEL=chrome`.

It builds this app into a temp folder as release 1 and release 2 (release 2 = the same app plus one harmless line in
`main.jsx`, so every hash changes the way a real deploy changes them), with the flag ON, plus release 1 with the flag OFF.
It never modifies the repo and never contacts Supabase (aborted, or mocked for the logged-in case). Cases:

| Case | Expected |
|---|---|
| flag ON, first visit; reload twice | no banner; the early start still works (2 preload links, landing shown) |
| a genuine new release goes live | banner IS shown; pressing «تحديث» runs release 2; the banner is gone; reload: still gone |
| offline reload, then back online + reload | page opens from the cached shell; no banner |
| logged-in (mock session) | no landing, no early links, app renders, no banner |
| flag OFF | legacy page, no early links, no banner |

Exit code is non-zero on any failure. Verified to FAIL (6 checks) on the pre-fix code. Takes about 3 minutes.

## When to run

Whenever `landingEarlyStart.js`, `main.jsx`, `public/sw.js`, or the way the landing chunk is imported changes, and
before turning `VITE_LANDING_V2=1` on in Production.
