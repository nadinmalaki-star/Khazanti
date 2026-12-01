import { c, useInViewAttr } from "../lib.js";
import { Screen } from "../components/common.jsx";
import { useLanding } from "../context.js";

/**
 * 04 · الديون والمستحقات — vertical timeline drawn by scrolling. Build refinement: 3 rows instead of 4
 * (collection + remainder share one row with two stacked screens), screens at 1.1× on desktop.
 * Reminder wording follows the developer verification (opt-in, depends on device settings, no guarantee).
 */
export default function Debts() {
  const { t } = useLanding();
  const ref = useInViewAttr();
  return (
    <section className={c("sec sec-timeline")} id="debts" data-section="debts" aria-labelledby="khz-debt-h" ref={ref}>
      <div className={c("sec-head center reveal")}>
        <p className={c("eyebrow")}>{t.dEy}</p>
        <h2 id="khz-debt-h">{t.dH}</h2>
        <p className={c("lead")}>{t.dL}</p>
      </div>
      <ol className={c("timeline")}>
        <li className={c("tl")}>
          <div className={c("tl-text")}><span className={c("k")}>01</span><b>{t.d1h}</b><span>{t.d1}</span></div>
          <span className={c("tl-dot")} aria-hidden="true" />
          <figure className={c("shot")}><Screen asset="sec-add-debt" alt={t.aAddDebt} width={363} height={472} /></figure>
        </li>
        <li className={c("tl")}>
          <div className={c("tl-text")}><span className={c("k")}>02</span><b>{t.d2h}</b><span>{t.d2}</span></div>
          <span className={c("tl-dot")} aria-hidden="true" />
          <figure className={c("shot")}><Screen asset="sec-debts" alt={t.aDebts} width={363} height={317} /></figure>
        </li>
        <li className={c("tl tl-pair")}>
          <div className={c("tl-text")}>
            <span className={c("k")}>03</span><b>{t.d3h}</b><span>{t.d3}</span>
            <b className={c("tl-sub")}>{t.d4h}</b><span>{t.d4}</span>
          </div>
          <span className={c("tl-dot")} aria-hidden="true" />
          <div className={c("tl-stack")}>
            <figure className={c("shot")}><Screen asset="crop-debt-settle" alt={t.aSettle} width={357} height={315} /></figure>
            <figure className={c("shot")}><Screen asset="sec-debt-partial" alt={t.aPartial} width={363} height={222} /></figure>
          </div>
        </li>
      </ol>
    </section>
  );
}
