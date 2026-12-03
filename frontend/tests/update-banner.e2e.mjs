// End-to-end guard against a FALSE «نسخة جديدة من خزنتي جاهزة» (update ready) banner, with a REAL service worker.
//
//   cd frontend && node tests/update-banner.e2e.mjs
//
// Needs Playwright with a Chromium it can launch (it is not a dependency of this repo). If it is installed elsewhere:
//   PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs   (optional)
//   PW_CHANNEL=chrome                                              (optional: use an installed Chrome)
//
// How it works: it copies this app into a temp folder TWICE (release 1, and release 2 = the same app plus one harmless
// statement in main.jsx, so the bundler rewrites every hash exactly like a real deploy), builds both with the Landing V2
// flag ON (and release 1 with the flag OFF), serves them from a tiny static server that can "deploy" release 2 on demand,
// and drives Chromium with the service worker enabled. Nothing in the repo is modified and Supabase is never contacted
// (requests are aborted, or answered with a mock for the logged-in case).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BANNER = "نسخة جديدة من خزنتي جاهزة";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Playwright -------------------------------------------------------------------------------------------------
let chromium;
try {
  const spec = process.env.PLAYWRIGHT_MODULE;
  ({ chromium } = await import(spec ? (path.isAbsolute(spec) ? pathToFileURL(spec).href : spec) : "playwright"));
} catch {
  console.error("Playwright is not available. Install it (npm i -D playwright && npx playwright install chromium) or set PLAYWRIGHT_MODULE.");
  process.exit(2);
}

// ---- builds -----------------------------------------------------------------------------------------------------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "khz-banner-e2e-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true })); // never leave temp builds behind, even on a crash
const viteBin = path.join(root, "node_modules", "vite", "bin", "vite.js");
function stage(name, { release2 }) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  for (const f of ["src", "public", "index.html", "vite.config.js", "package.json"]) fs.cpSync(path.join(root, f), path.join(dir, f), { recursive: true });
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"), "junction");
  if (release2) fs.appendFileSync(path.join(dir, "src", "main.jsx"), '\nwindow.__khzRelease = "v2";\n');
  return dir;
}
function build(dir, out, flagOn) {
  execFileSync(process.execPath, [viteBin, "build", "--outDir", out, "--emptyOutDir"], {
    cwd: dir, stdio: "pipe", env: { ...process.env, VITE_LANDING_V2: flagOn ? "1" : "" },
  });
  return out;
}
console.log("building release 1 and release 2 (flag ON) and release 1 (flag OFF) ...");
const r1 = stage("r1", { release2: false });
const r2 = stage("r2", { release2: true });
const on1 = build(r1, path.join(tmp, "on1"), true);
const on2 = build(r2, path.join(tmp, "on2"), true);
const off1 = build(r1, path.join(tmp, "off1"), false);

// "production" dir = release 1 + release 2's assets side by side (a real deploy keeps older assets reachable)
const live = path.join(tmp, "live-on");
fs.cpSync(on1, live, { recursive: true });
fs.cpSync(path.join(on2, "assets"), path.join(live, "assets"), { recursive: true, force: false });
fs.copyFileSync(path.join(on2, "index.html"), path.join(live, "index.v2.html"));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon" };
function serve(dir) {
  const state = { swapped: false };
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split("?")[0]);
    const send = (code, body, type = "text/plain") => { res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-cache" }); res.end(body); };
    if (p === "/__swap") { state.swapped = true; return send(200, "swapped"); }
    if (p === "/__unswap") { state.swapped = false; return send(200, "unswapped"); }
    const file = p === "/" || p === "/index.html" ? path.join(dir, state.swapped ? "index.v2.html" : "index.html") : path.join(dir, p);
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(404, "not found");
    send(200, fs.readFileSync(file), TYPES[path.extname(file)] || "application/octet-stream");
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}
const on = await serve(live);
const off = await serve(off1);

// ---- helpers ----------------------------------------------------------------------------------------------------
let browser;
try {
  browser = await chromium.launch({ headless: true, ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) });
} catch (e) {
  fs.rmSync(tmp, { recursive: true, force: true });
  console.error(`Could not launch Chromium: ${e.message.split("\n")[0]}\nInstall one (npx playwright install chromium) or set PW_CHANNEL=chrome.`);
  on.server.close(); off.server.close();
  process.exit(2);
}
const failures = [];
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`);
  if (!ok) failures.push(name);
}
const REF = "nygfcqlvxogxytwwgbjt"; // the app's Supabase project ref (only used to build the storage key name)
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const user = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "mock-user@example.invalid", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const session = { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, role: "authenticated", exp: now + 36000, aud: "authenticated" })}.mock`, refresh_token: "mock", token_type: "bearer", expires_in: 36000, expires_at: now + 36000, user };

async function newPage({ loggedIn = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "allow" });
  const page = await ctx.newPage();
  await page.route(/supabase\.co/, (r) => {
    if (!loggedIn) return r.abort();
    const u = r.request().url();
    if (/\/auth\/v1\/user/.test(u)) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(user) });
    if (/\/auth\/v1\/token/.test(u)) return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(session) });
    return r.fulfill({ status: 200, contentType: "application/json", headers: { "content-range": "0-0/0" }, body: "[]" });
  });
  if (loggedIn) await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [`sb-${REF}-auth-token`, JSON.stringify(session)]);
  return { ctx, page };
}
const banner = (page) => page.evaluate((t) => document.body.innerText.includes(t), BANNER);
const info = (page) => page.evaluate(() => ({
  landing: !!document.querySelector("[data-khz-landing]"),
  earlyLinks: document.querySelectorAll("link[data-khz-early]").length,
  release: window.__khzRelease || "v1",
  text: document.body.innerText,
}));
async function waitFor(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(500); } return false; }
const SETTLE = 9000; // first visit: the service worker installs, claims the page and runs its update check

try {
  // 1) flag ON, first visit and reloads of the SAME version: no banner (the regression), early start still works
  {
    const { ctx, page } = await newPage();
    await page.goto(on.origin + "/", { waitUntil: "load" }); await sleep(SETTLE);
    const i = await info(page);
    check("flag ON · first visit: no false banner", !(await banner(page)));
    check("flag ON · early start still works (2 early preload links, landing shown)", i.earlyLinks === 2 && i.landing, `links=${i.earlyLinks}`);
    for (const n of [1, 2]) {
      await page.reload({ waitUntil: "load" }); await sleep(7000);
      check(`flag ON · reload of the same version (${n}): no false banner`, !(await banner(page)));
    }
    await ctx.close();
  }
  // 2) a GENUINE new release: banner appears, pressing it updates, and the banner is gone afterwards
  {
    const { ctx, page } = await newPage();
    await page.goto(on.origin + "/", { waitUntil: "load" }); await sleep(SETTLE);
    await page.evaluate(() => fetch("/__swap")); await sleep(300);          // release 2 goes live
    await page.reload({ waitUntil: "load" });                                // cached shell (v1) shows; v2 downloads in the background
    check("genuine new release: banner IS shown", await waitFor(() => banner(page), 25000));
    await page.getByRole("button", { name: "تحديث" }).first().click();
    await waitFor(async () => (await info(page)).release === "v2", 15000);
    check("after pressing «تحديث»: page runs release 2", (await info(page)).release === "v2");
    check("after the update: banner is gone", await waitFor(async () => !(await banner(page)), 12000));
    await page.reload({ waitUntil: "load" }); await sleep(7000);
    check("reload on release 2: no banner", !(await banner(page)) && (await info(page)).release === "v2");
    await ctx.close();
    await fetch(on.origin + "/__unswap");
  }
  // 3) offline, then back online
  {
    const { ctx, page } = await newPage();
    await page.goto(on.origin + "/", { waitUntil: "load" }); await sleep(SETTLE);
    await ctx.setOffline(true);
    await page.reload({ waitUntil: "load", timeout: 20000 }).catch(() => {}); await sleep(5000);
    const i = await info(page);
    check("offline reload: page still opens (cached shell), no banner", i.text.length > 100 && !(await banner(page)));
    await ctx.setOffline(false); await sleep(500);
    await page.reload({ waitUntil: "load" }); await sleep(8000);
    check("back online + reload: no false banner", !(await banner(page)));
    await ctx.close();
  }
  // 4) logged-in user (mock session): no landing, no early links, no banner, dashboard renders
  {
    const { ctx, page } = await newPage({ loggedIn: true });
    await page.goto(on.origin + "/", { waitUntil: "load" }); await sleep(SETTLE);
    const i = await info(page);
    check("logged-in: no landing, no early links", !i.landing && i.earlyLinks === 0);
    check("logged-in: app renders (not blank), no banner", i.text.length > 50 && !(await banner(page)));
    await page.reload({ waitUntil: "load" }); await sleep(7000);
    check("logged-in · reload: no banner", !(await banner(page)));
    await ctx.close();
  }
  // 5) flag OFF: behaviour unchanged (legacy welcome page), no early start, no banner
  {
    const { ctx, page } = await newPage();
    await page.goto(off.origin + "/", { waitUntil: "load" }); await sleep(SETTLE);
    let i = await info(page);
    check("flag OFF · first visit: legacy page, no early links, no banner", !i.landing && i.earlyLinks === 0 && !(await banner(page)));
    await page.reload({ waitUntil: "load" }); await sleep(7000);
    i = await info(page);
    check("flag OFF · reload: no banner", !i.landing && !(await banner(page)));
    await ctx.close();
  }
} finally {
  await browser.close();
  on.server.close(); off.server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(failures.length ? `\n${failures.length} FAILED: ${failures.join(" | ")}` : "\nALL PASSED");
process.exit(failures.length ? 1 : 0);
