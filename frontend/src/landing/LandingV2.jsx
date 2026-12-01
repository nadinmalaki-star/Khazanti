import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./fonts.css";
import s from "./landing.module.css";
import { useLang } from "./lib.js";
import { LandingCtx } from "./context.js";
import { SITE, isOn } from "./config/site.config.js";
import ar from "./content/ar.js";
import en from "./content/en.js";
import Header from "./sections/Header.jsx";
import { Footer } from "./sections/Closing.jsx";
import { REGISTRY } from "./registry.js";

const CONTENT = { ar, en };
// While the sections after the hero are still mounting, keep the page 1px taller than the viewport so the (classic)
// vertical scrollbar exists from the very first paint. Without it, the scrollbar appears when section 2 mounts, the page
// width shrinks by ~15px and the whole hero re-centres (a layout shift). Invisible, and removed once everything is mounted.
const STAGING_STYLE = { minHeight: "calc(100vh + 1px)" };

/**
 * KHZNTI Landing V2.
 * Integration contract (no auth logic inside): onLogin, onSignup, onPrivacy, onContact are provided by the host app;
 * canInstall/onInstall are optional and reserved. dir/lang live on the landing root, never on <html>.
 * motion="off" disables all animation (still captures, tests); prefers-reduced-motion is always honoured on its own.
 */
export default function LandingV2({ onLogin, onSignup, onPrivacy, onContact, canInstall = false, onInstall, defaultLang = "ar", motion = "auto" }) {
  const [lang, toggleLang] = useLang(defaultLang);
  const t = CONTENT[lang];
  const all = SITE.sections.filter((cfg) => isOn(cfg) && REGISTRY[cfg.id]);
  const total = all.length;

  // Hero-first: the first section (hero) is rendered and painted on its own; the remaining sections are mounted one per
  // task right after the first paint, so the first layout/paint covers the hero only and no single long task is created.
  // Nothing visual changes: same markup, same order, just not all in the first frame.
  const [shown, setShown] = useState(1);
  const [started, setStarted] = useState(false);
  const waiters = useRef([]);
  useEffect(() => {
    let timer;
    const begin = () => setStarted(true);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { timer = setTimeout(begin, 0); }));
    const fallback = setTimeout(begin, 1500); // background tab: rAF may not fire
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(fallback); };
  }, []);
  useEffect(() => {
    if (!started || shown >= total) return undefined;
    const id = setTimeout(() => setShown((n) => Math.min(n + 1, total)), 0);
    return () => clearTimeout(id);
  }, [started, shown, total]);
  // In-page navigation to a section that is not mounted yet: mount the rest (asynchronously, no flushSync), then resolve.
  const ensureFull = useCallback(() => {
    if (shown >= total) return Promise.resolve();
    return new Promise((resolve) => { waiters.current.push(resolve); setShown(total); });
  }, [shown, total]);
  useLayoutEffect(() => {
    if (shown >= total && waiters.current.length) {
      const pending = waiters.current;
      waiters.current = [];
      pending.forEach((resolve) => resolve());
    }
  }, [shown, total]);

  const ctx = useMemo(
    () => ({ t, lang, toggleLang, callbacks: { onLogin, onSignup, onPrivacy, onContact, onInstall }, canInstall, ensureFull }),
    [t, lang, toggleLang, onLogin, onSignup, onPrivacy, onContact, onInstall, canInstall, ensureFull],
  );
  const sections = all.slice(0, shown);
  return (
    <LandingCtx.Provider value={ctx}>
      <div className={s.root} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} data-khz-landing="" data-motion={motion === "off" ? "off" : undefined}>
        <Header />
        <main style={shown < total ? STAGING_STYLE : undefined}>
          {sections.map((cfg) => {
            const Section = REGISTRY[cfg.id];
            return <Section key={cfg.id} />;
          })}
        </main>
        {shown >= total && <Footer />}
      </div>
    </LandingCtx.Provider>
  );
}
