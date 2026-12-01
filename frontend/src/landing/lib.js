import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import s from "./landing.module.css";

/** Map space-separated design class names to CSS-Module class names: c("btn btn-primary"). */
export function c(...names) {
  return names
    .flatMap((n) => (n ? String(n).split(/\s+/) : []))
    .filter(Boolean)
    .map((n) => s[n] || "")
    .filter(Boolean)
    .join(" ");
}

// Landing-only language: the visitor's own choice (one namespaced key) or the host's defaultLang.
// The landing never reads or writes URL parameters and never touches the app's own language (the app is Arabic-only).
export const LANG_KEY = "khznti.landing.lang";
export function initialLang(defaultLang = "ar") {
  try {
    const saved = globalThis.localStorage?.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch { /* storage may be blocked */ }
  return defaultLang;
}
export function useLang(defaultLang) {
  const [lang, setLang] = useState(() => initialLang(defaultLang));
  const toggle = useCallback(() => {
    setLang((l) => {
      const next = l === "ar" ? "en" : "ar";
      try { globalThis.localStorage?.setItem(LANG_KEY, next); } catch { /* ignore */ }
      return next;
    });
  }, []);
  return [lang, toggle];
}

/** prefers-reduced-motion, live. */
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
      m?.addEventListener?.("change", cb);
      return () => m?.removeEventListener?.("change", cb);
    },
    () => !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
    () => false,
  );
}

/** Sets data-inview on the element once it enters the viewport (fallback for browsers without scroll-driven CSS). */
export function useInViewAttr(rootMargin = "0px 0px -20% 0px") {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { el?.setAttribute("data-inview", ""); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute("data-inview", ""); io.disconnect(); } }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return ref;
}

/** Fixed header becomes solid after the hero. */
export function useScrolledPast(px = 40) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => setPast(globalThis.scrollY > px);
    on();
    globalThis.addEventListener?.("scroll", on, { passive: true });
    return () => globalThis.removeEventListener?.("scroll", on);
  }, [px]);
  return past;
}

/**
 * Index of the step whose centre is nearest the viewport centre, recomputed on every scroll frame (rAF-throttled).
 * Used by both pinned scenes (liquidity, business overview). Unlike a narrow IntersectionObserver band, it can't be
 * skipped by a fast wheel/flick scroll, and it is correct scrolling backwards or right after a tab switch.
 */
export function useActiveStep(stepsRef) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best = 0, dist = Infinity;
      stepsRef.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      setActive(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [stepsRef]);
  return active;
}
