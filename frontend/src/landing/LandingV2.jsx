import { useMemo } from "react";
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

/**
 * KHZNTI Landing V2.
 * Integration contract (no auth logic inside): onLogin, onSignup, onPrivacy, onContact are provided by the host app;
 * canInstall/onInstall are optional and reserved. dir/lang live on the landing root, never on <html>.
 * motion="off" disables all animation (still captures, tests); prefers-reduced-motion is always honoured on its own.
 */
export default function LandingV2({ onLogin, onSignup, onPrivacy, onContact, canInstall = false, onInstall, defaultLang = "ar", motion = "auto" }) {
  const [lang, toggleLang] = useLang(defaultLang);
  const t = CONTENT[lang];
  const ctx = useMemo(
    () => ({ t, lang, toggleLang, callbacks: { onLogin, onSignup, onPrivacy, onContact, onInstall }, canInstall }),
    [t, lang, toggleLang, onLogin, onSignup, onPrivacy, onContact, onInstall, canInstall],
  );
  const sections = SITE.sections.filter((cfg) => isOn(cfg) && REGISTRY[cfg.id]);
  return (
    <LandingCtx.Provider value={ctx}>
      <div className={s.root} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} data-khz-landing="" data-motion={motion === "off" ? "off" : undefined}>
        <Header />
        <main>
          {sections.map((cfg) => {
            const Section = REGISTRY[cfg.id];
            return <Section key={cfg.id} />;
          })}
        </main>
        <Footer />
      </div>
    </LandingCtx.Provider>
  );
}
