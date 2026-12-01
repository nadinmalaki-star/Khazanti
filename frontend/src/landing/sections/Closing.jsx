import { c, useInViewAttr } from "../lib.js";
import { BrandMark, Cta, Screen } from "../components/common.jsx";
import { useLanding } from "../context.js";

/** 06 · How it works — the ivory sheet (approved). */
export function How() {
  const { t } = useLanding();
  const ref = useInViewAttr();
  return (
    <section className={c("sec-how")} id="how" data-section="how" aria-labelledby="khz-how-h" ref={ref}>
      <div className={c("how-inner")}>
        <div className={c("how-text")}>
          <p className={c("eyebrow")}>{t.hEy}</p>
          <h2 id="khz-how-h">{t.hH}</h2>
          <ol className={c("how-steps")}>
            {[1, 2, 3].map((n) => (
              <li key={n}><span className={c("n")}>0{n}</span><div><b>{t[`h${n}h`]}</b><span>{t[`h${n}x`]}</span></div></li>
            ))}
          </ol>
          <Cta kind="free" className={c("btn btn-dark")}>{t.start}</Cta>
        </div>
        <div className={c("how-window")}>
          <figure className={c("shot")}>
            <Screen asset="sec-new-entry" alt={t.aEntry} width={363} height={322} />
            <figcaption>{t.cEntry}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/** Order matters: privacy (3) and the iPhone reminders question (9) follow the developer verification. */
const FAQ = [1, 2, 3, 4, 9, 5, 6, 7, 8];
export function Faq() {
  const { t, callbacks } = useLanding();
  return (
    <section className={c("sec sec-faq")} id="faq" data-section="faq" aria-labelledby="khz-faq-h">
      <div className={c("faq-head reveal")}>
        <p className={c("eyebrow")}>{t.fEy}</p>
        <h2 id="khz-faq-h">{t.fH}</h2>
        <p className={c("lead small")}>{t.fL}</p>
        <button type="button" className={c("textlink")} onClick={() => callbacks.onContact?.()}>{t.fContact}</button>
      </div>
      <div className={c("faq-list")}>
        {FAQ.map((n, i) => (
          <details key={n} open={i === 0}>
            <summary>{t[`q${n}`]}</summary>
            <p>{t[`a${n}`]}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useLanding();
  return (
    <section className={c("sec-final")} id="start" data-section="start" aria-labelledby="khz-final-h">
      <div className={c("final-light")} aria-hidden="true" />
      {/* Full official logo ≥128 px (rules §4); 12 % display mask (v2.2) via CSS; file untouched */}
      <BrandMark kind="logo" className={c("final-logo reveal")} width={148} height={145} />
      <h2 id="khz-final-h" className={c("reveal")}>{t.cH}</h2>
      <p className={c("lead")}>{t.cL}</p>
      <div className={c("ctas center")}>
        <Cta kind="free" className={c("btn btn-primary")}>{t.start}</Cta>
        <Cta kind="login" className={c("textlink")}>{t.have}</Cta>
      </div>
    </section>
  );
}

export function Footer() {
  const { t, callbacks, toggleLang } = useLanding();
  return (
    <footer className={c("ftr")}>
      <div className={c("ftr-inner")}>
        <div className={c("ftr-brand")}>
          <BrandMark kind="icon" width={33} height={32} />
          <p>{t.ftNote}</p>
        </div>
        <nav className={c("ftr-links")} aria-label={t.ftNav}>
          <button type="button" onClick={() => callbacks.onPrivacy?.()}>{t.ftPrivacy}</button>
          <button type="button" onClick={() => callbacks.onContact?.()}>{t.ftContact}</button>
          <button type="button" className={c("lang lang-ft")} onClick={toggleLang} lang={t.langOther}>{t.langBtnLong}</button>
        </nav>
        <p className={c("ftr-credit")}>{t.ftCredit}</p>
      </div>
    </footer>
  );
}
