// Landing V2 — early start (HOST-ONLY: lives next to App.jsx on purpose, NOT inside the portable src/landing/ folder).
// Flag-ON builds only; called once from App.jsx at module scope.
//
// For a visitor who is CONFIDENTLY logged out, start fetching the landing chunk and the hero image while the main
// bundle is still being evaluated, instead of after the first render. It is only a hint: App.jsx still decides what
// to render (isLoggedIn / password recovery), nothing here changes behaviour, and a logged-in user is never shown the
// landing. When the state is uncertain in ANY way we do nothing (the safe default = today's behaviour).
//
// INVARIANT (do not break): nothing here may touch the DOM, and loadLanding() may not be called, until the whole module
// graph has finished evaluating. main.jsx snapshots the page's /assets/ files (script[src], link[href]) while it
// evaluates, and the service worker compares that snapshot with the assets declared in the cached index.html to decide
// "is there a new version?". Our preload <link>s, and the modulepreload/stylesheet <link>s Vite adds when the landing
// chunk is imported, would make the two lists differ on EVERY visit and show a false «نسخة جديدة من خزنتي جاهزة» banner.
// That is why the work is deferred to a microtask: it still runs before the first render and before the next network
// task, so the early start keeps its timing, but main.jsx has already taken its snapshot.
// Guarded by frontend/tests/landingEarlyStart.test.mjs (unit) and frontend/tests/update-banner.e2e.mjs (real service worker).

// Same files the hero <picture> uses (Hero.jsx): mobile <=767px -> crop-business-top, otherwise screen-business-home.
const HERO_MOBILE = new URL("./landing/assets/crop-business-top.webp", import.meta.url).href;
const HERO_DESKTOP = new URL("./landing/assets/screen-business-home.webp", import.meta.url).href;
const MOBILE_MQ = "(max-width:767px)";
const DESKTOP_MQ = "(min-width:768px)";

// Auth-callback parameters (email confirmation, password reset, OAuth): a session is about to be created.
const AUTH_CALLBACK = /(^|[#?&])(access_token|refresh_token|provider_token|token_hash|code|error|error_code|type)=/i;

/** true ONLY when we are sure there is no session and none is being created. Any doubt -> false. */
export function isConfidentlyLoggedOut() {
  try {
    const ls = window.localStorage; // can throw when storage is blocked -> uncertain
    for (let i = 0; i < ls.length; i += 1) {
      const key = ls.key(i);
      // Any Supabase artefact (session token, PKCE verifier, ...) means "maybe logged in": do not guess.
      if (key && key.startsWith("sb-")) return false;
    }
    const { hash, search } = window.location;
    if (AUTH_CALLBACK.test(hash) || AUTH_CALLBACK.test(search)) return false;
    // Notification deep links (/?open=...) are for returning users.
    if (new URLSearchParams(search).has("open")) return false;
    return true;
  } catch {
    return false;
  }
}

let landingPromise = null;
/**
 * The ONE import of the landing chunk, shared by the early start and by React.lazy in App.jsx. Sharing the same promise
 * matters: if the chunk (or its CSS) fails to load, React.lazy sees that very failure and LandingErrorBoundary falls back
 * to the current welcome page, exactly as without the early start. (A second, separate import() would skip a CSS <link>
 * that already failed and render the landing unstyled.)
 */
export function loadLanding() {
  if (!landingPromise) landingPromise = import("./landing/index.js");
  return landingPromise;
}

let started = false;
/** Idempotent: runs at most once per page (module scope, never during render), even if the module is re-evaluated. */
export function startLandingEarly() {
  if (started || typeof window === "undefined" || !isConfidentlyLoggedOut()) return;
  started = true;
  queueMicrotask(run); // NOT synchronously: see the INVARIANT above
}

function run() {
  try {
    loadLanding().catch(() => {}); // the failure is handled where it is awaited (React.lazy -> LandingErrorBoundary)
    [[HERO_MOBILE, MOBILE_MQ], [HERO_DESKTOP, DESKTOP_MQ]].forEach(([href, media]) => {
      if (document.querySelector(`link[data-khz-early][href="${href}"]`)) return; // already added (e.g. hot reload)
      const link = document.createElement("link");
      link.setAttribute("data-khz-early", "");
      link.rel = "preload";
      link.as = "image";
      link.href = href;
      link.media = media; // the browser only fetches the one that matches this viewport
      link.setAttribute("fetchpriority", "high");
      document.head.appendChild(link);
    });
  } catch {
    // a hint only
  }
}
