// Unit test for src/landingEarlyStart.js. Run from frontend/:  node --test tests/landingEarlyStart.test.mjs
//
// What it guards: the early start must NOT touch the DOM synchronously. main.jsx snapshots the page's /assets/ files while
// the module graph is still evaluating, and the service worker compares that snapshot with the cached index.html to decide
// "new version available?". Any <link> added before the snapshot would raise a false update banner on every visit.
// (The real service-worker behaviour is covered by tests/update-banner.e2e.mjs.)
import test from "node:test";
import assert from "node:assert/strict";

let n = 0;

function install({ keys = [], hash = "", search = "", storageThrows = false } = {}) {
  const appended = [];
  const created = [];
  const prev = { window: globalThis.window, document: globalThis.document };
  globalThis.window = {
    localStorage: storageThrows
      ? new Proxy({}, { get() { throw new Error("storage blocked"); } })
      : { length: keys.length, key: (i) => keys[i] },
    location: { hash, search },
  };
  globalThis.document = {
    head: { appendChild: (el) => { appended.push(el); return el; } },
    createElement: () => {
      const el = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; } };
      created.push(el);
      return el;
    },
    querySelector: (sel) => appended.find((el) => sel.includes(el.href) && "data-khz-early" in el.attrs) ?? null,
  };
  return {
    appended,
    created,
    restore() { globalThis.window = prev.window; globalThis.document = prev.document; },
  };
}

// a fresh module instance per test (the module keeps its own "started" flag)
const fresh = () => import(`../src/landingEarlyStart.js?instance=${n += 1}`);
const drain = () => new Promise((resolve) => setImmediate(resolve));

test("does not touch the DOM synchronously (main.jsx's snapshot cannot see the early links)", async () => {
  const env = install();
  try {
    const { startLandingEarly } = await fresh();
    startLandingEarly();
    // this is the moment main.jsx takes its snapshot of script[src]/link[href]
    assert.equal(env.created.length, 0, "no element may be created before the module graph has finished evaluating");
    assert.equal(env.appended.length, 0, "no element may be appended before the module graph has finished evaluating");
  } finally { env.restore(); }
});

test("still starts early: the two hero preloads appear in the very next microtask (before any timer or network task)", async () => {
  const env = install();
  try {
    const { startLandingEarly } = await fresh();
    startLandingEarly();
    await Promise.resolve(); // one microtask checkpoint, NOT a timer
    assert.equal(env.appended.length, 2);
    const [mobile, desktop] = env.appended;
    assert.match(mobile.href, /crop-business-top\.webp$/);
    assert.equal(mobile.media, "(max-width:767px)");
    assert.match(desktop.href, /screen-business-home\.webp$/);
    assert.equal(desktop.media, "(min-width:768px)");
    for (const el of env.appended) {
      assert.equal(el.rel, "preload");
      assert.equal(el.as, "image");
      assert.equal(el.attrs.fetchpriority, "high");
      assert.ok("data-khz-early" in el.attrs);
    }
  } finally { env.restore(); }
});

test("is idempotent: a second call adds nothing", async () => {
  const env = install();
  try {
    const { startLandingEarly } = await fresh();
    startLandingEarly();
    startLandingEarly();
    await drain();
    assert.equal(env.appended.length, 2);
  } finally { env.restore(); }
});

const doubtful = {
  "a saved Supabase session key": { keys: ["khznti_account_type", "sb-abcdefgh-auth-token"] },
  "a stray Supabase artefact (PKCE verifier)": { keys: ["sb-abcdefgh-code-verifier"] },
  "an auth callback in the hash": { hash: "#access_token=x&refresh_token=y&type=recovery" },
  "an OAuth/PKCE return (?code=)": { search: "?code=abc123" },
  "a notification deep link (?open=)": { search: "?open=debts" },
  "blocked storage": { storageThrows: true },
};
for (const [name, opts] of Object.entries(doubtful)) {
  test(`does nothing when the state is uncertain: ${name}`, async () => {
    const env = install(opts);
    try {
      const { startLandingEarly } = await fresh();
      startLandingEarly();
      await drain();
      assert.equal(env.created.length, 0);
      assert.equal(env.appended.length, 0);
    } finally { env.restore(); }
  });
}

test("does nothing outside a browser (no window)", async () => {
  const prev = globalThis.window;
  delete globalThis.window;
  try {
    const { startLandingEarly } = await fresh();
    assert.doesNotThrow(() => startLandingEarly());
  } finally { if (prev) globalThis.window = prev; }
});
