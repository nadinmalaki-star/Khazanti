import { useRef } from "react";
import { c, useReducedMotion, useScrolledPast } from "../lib.js";
import { BrandMark, Cta, Globe } from "../components/common.jsx";
import { useLanding } from "../context.js";

export default function Header() {
  const { t, toggleLang, ensureFull } = useLanding();
  const solid = useScrolledPast(40);
  const actsRef = useRef(null);
  const reduced = useReducedMotion();
  // In-page navigation: scroll to the section WITHOUT touching the URL (no #hash is ever added), so the host app's
  // URL (auth callbacks, ?open= deep links) is never changed. Keyboard/AT behaviour is kept: Enter activates the link,
  // focus moves to the target section, and reduced-motion users get an instant jump. Modified clicks (new tab) and a
  // missing target fall back to the native anchor.
  const goTo = (id) => (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const root = e.currentTarget.closest("[data-khz-landing]");
    const target = root?.querySelector(`#${id}`);
    if (!target) {
      // Hero-first: the section is not mounted yet. Mount the rest, then scroll (no #hash is ever added).
      if (!ensureFull) return;
      e.preventDefault();
      ensureFull().then(() => { const late = root.querySelector(`#${id}`); if (late) scrollToSection(late); });
      return;
    }
    e.preventDefault();
    scrollToSection(target);
  };
  const scrollToSection = (target) => {
    // Scroll to the section's LAYOUT position (offsetTop chain ignores CSS transforms). scrollIntoView used the painted
    // box, and the ivory «كيف تعمل» section is still mid slide-in (translated ~72px) when the click happens, so it
    // over-shot by ~88px and hid its «طريقة الاستخدام» label under the fixed header. Untransformed sections land as before.
    let top = 0;
    for (let n = target; n; n = n.offsetParent) top += n.offsetTop;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  // Skip link: first Tab stop; moves focus straight to "Log in" for returning users.
  const skip = (e) => {
    e.preventDefault();
    actsRef.current?.querySelector('[data-cta="login"]')?.focus();
  };
  return (
    <>
      <a className={c("skip")} href="#khz-login" onClick={skip}>{t.skip}</a>
      <header className={c("hdr", solid && "solid")}>
        <a className={c("brand")} href="#top" onClick={goTo("top")} aria-label={t.logoAlt}>
          <BrandMark kind="icon" width={45} height={44} eager />
        </a>
        <nav aria-label={t.navLabel}>
          <a href="#how" onClick={goTo("how")}>{t.nav1}</a>
          <a href="#modes" onClick={goTo("modes")}>{t.nav2}</a>
          <a href="#faq" onClick={goTo("faq")}>{t.nav3}</a>
        </nav>
        <div className={c("acts")} ref={actsRef} id="khz-login">
          <button className={c("lang")} type="button" onClick={toggleLang} aria-label={t.langLabel} lang={t.langOther} data-testid="lang-toggle">
            <Globe /><span>{t.langBtn}</span>
          </button>
          <Cta kind="login" className={c("btn btn-ghost")}>
            <span className={c("login-long")}>{t.login}</span>
            <span className={c("login-short")}>{t.loginShort}</span>
          </Cta>
          <Cta kind="free" className={c("btn btn-primary")}>{t.start}</Cta>
        </div>
      </header>
    </>
  );
}
